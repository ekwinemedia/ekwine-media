/**
 * GET /api/office/income?year=2027 → the year's income, for taxes.
 *
 * Counts every paid invoice in Stripe (not only Office sessions), by the day
 * it was paid, in the business's time zone:
 *   card       paid through Stripe (a card or bank payment)
 *   cash/check marked paid in the Office ("Paid: cash or check"), or paid
 *              outside Stripe with no card payment attached
 * Stripe's fees and refunds come from the Stripe balance for the same year.
 */
import type Stripe from 'stripe';
import { HttpError, TIMEZONE, handle, json, requireSignIn, stripe } from '../lib/office.mts';
import { type Expense, type Trip, getSettings, getYearList } from '../lib/store.mts';
import { sessionTrips } from '../lib/trips.mts';

const inZone = (unix: number) => {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(new Date(unix * 1000)).split('-');
  return { year: Number(y), month: Number(m), ymd: `${y}-${m}-${d}` };
};

export default handle(async (req) => {
  requireSignIn(req);
  const s = stripe();
  const thisYear = inZone(Date.now() / 1000).year;
  const year = Number(new URL(req.url).searchParams.get('year') ?? thisYear);
  if (!Number.isInteger(year) || year < 2000 || year > thisYear) throw new HttpError(400, 'Pick a year.');

  // A day either side of the year covers the time-zone difference;
  // invoices from late last year that were paid in January are included too.
  const from = Math.floor(Date.UTC(year - 1, 0, 1) / 1000);
  const to = Math.floor(Date.UTC(year + 1, 0, 2) / 1000);

  const months = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, card: 0, cash: 0 }));
  const services = new Map<string, { service: string; qty: number; amount: number }>();
  const payments: { date: string; number: string; client: string; services: string; method: 'card' | 'cash'; amount: number }[] = [];

  for await (const inv of s.invoices.list({ status: 'paid', limit: 100, created: { gte: from, lt: to }, expand: ['data.customer', 'data.payments'] })) {
    const paidAt = inv.status_transitions?.paid_at;
    if (!paidAt) continue;
    const when = inZone(paidAt);
    if (when.year !== year) continue;

    const byCard = inv.metadata?.paid_by !== 'cash_check'
      && (inv.payments?.data ?? []).some((p) => p.status === 'paid' && p.payment?.type !== 'payment_record');
    const method = byCard ? 'card' : 'cash';
    // Invoices marked paid outside Stripe report nothing as paid through Stripe, so use their total
    const amount = byCard ? inv.amount_paid : inv.total;
    if (amount <= 0) continue;
    months[when.month - 1][method] += amount;

    // Services, from the invoice's lines
    const lines = [...(inv.lines?.data ?? [])];
    if (inv.lines?.has_more) {
      lines.length = 0;
      for await (const l of s.invoices.listLineItems(inv.id!, { limit: 100 })) lines.push(l);
    }
    const names: string[] = [];
    let counted = 0;
    for (const l of lines) {
      const name = (l.metadata?.service || l.description || 'Other').trim();
      const qty = Number(l.metadata?.qty) || l.quantity || 1;
      const row = services.get(name.toLowerCase()) ?? { service: name, qty: 0, amount: 0 };
      row.qty += qty;
      row.amount += l.amount;
      services.set(name.toLowerCase(), row);
      counted += l.amount;
      names.push(qty > 1 ? `${name} × ${qty}` : name);
    }
    // Discounts, tax or partial payments: keep the service totals adding up to what was paid
    if (amount !== counted) {
      const adj = services.get('__adj') ?? { service: 'Discounts, tax and other adjustments', qty: 0, amount: 0 };
      adj.amount += amount - counted;
      services.set('__adj', adj);
    }

    const c = inv.customer && typeof inv.customer === 'object' && !('deleted' in inv.customer && inv.customer.deleted)
      ? (inv.customer as Stripe.Customer) : undefined;
    payments.push({
      date: when.ymd,
      number: inv.number ?? '',
      client: c?.name || inv.customer_name || c?.email || inv.customer_email || '',
      services: names.join(', '),
      method,
      amount,
    });
  }

  // Stripe's fees and refunds for the year, from the balance
  let fees = 0, refunds = 0, cardGross = 0;
  for await (const t of s.balanceTransactions.list({ limit: 100, created: { gte: Math.floor(Date.UTC(year - 1, 11, 30) / 1000), lt: to } })) {
    if (inZone(t.created).year !== year) continue;
    fees += t.fee;
    if (t.reporting_category === 'refund') refunds += -t.amount;
    if (t.reporting_category === 'charge') cardGross += t.amount;
  }

  const card = months.reduce((a, m) => a + m.card, 0);
  const cash = months.reduce((a, m) => a + m.cash, 0);
  payments.sort((a, b) => a.date.localeCompare(b.date));

  // Expenses and mileage, for an estimated profit
  const [expenses, trips, fromSessions, settings] = await Promise.all([
    getYearList<Expense>('expenses', year), getYearList<Trip>('trips', year), sessionTrips(year), getSettings(),
  ]);
  const byCategory = new Map<string, number>();
  for (const e of expenses) byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount);
  const spent = expenses.reduce((a, e) => a + e.amount, 0);
  const allTrips = [...fromSessions, ...trips].sort((a, b) => a.date.localeCompare(b.date));
  const miles = Math.round(allTrips.reduce((a, t) => a + t.miles, 0) * 10) / 10;
  const rate = settings.mileageRates[String(year)] ?? null;
  const mileageDeduction = rate ? Math.round(miles * rate * 100) : 0;
  return json({
    year,
    thisYear,
    timezone: TIMEZONE,
    totals: {
      total: card + cash, card, cash, fees, refunds, cardGross,
      expenses: spent, mileageDeduction,
      profit: card + cash - refunds - fees - spent - mileageDeduction,
    },
    expenses: expenses.sort((a, b) => a.date.localeCompare(b.date)),
    expenseCategories: [...byCategory.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount),
    mileage: { miles, rate, trips: allTrips },
    months,
    services: [...services.values()].filter((r) => r.amount !== 0).sort((a, b) => b.amount - a.amount),
    payments,
  });
});

export const config = { path: '/api/office/income' };
