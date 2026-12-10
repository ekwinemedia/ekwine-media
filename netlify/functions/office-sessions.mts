/**
 * GET  /api/office/sessions  → { sessions, clients, today }
 * POST /api/office/sessions  → adds a session: a draft Stripe invoice the
 *                              daily run sends 2 days after the session.
 */
import type Stripe from 'stripe';
import {
  DAYS_UNTIL_DUE, DELIVER_AFTER_DAYS, HttpError, MAX_ITEMS, TRAVEL, PAPER_FOOTER, SEND_AFTER_DAYS, TIMEZONE,
  addDays, addItems, handle, isDate, json, listSessions, longDate, parseItems, requireSignIn, stripe, summary, toRow, today,
} from '../lib/office.mts';
import { getSettings } from '../lib/store.mts';

const text = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export default handle(async (req) => {
  requireSignIn(req);
  const s = stripe();

  if (req.method === 'GET') {
    const [sessions, clients] = await Promise.all([listSessions(), listClients(s)]);
    return json({ sessions: sessions.map(toRow), clients, today: today(), sendAfter: SEND_AFTER_DAYS, deliverAfter: DELIVER_AFTER_DAYS, timezone: TIMEZONE });
  }
  if (req.method !== 'POST') throw new HttpError(405, 'Not allowed.');

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const miles = Math.max(0, Math.round(Number(b.miles) * 10) / 10) || 0;
  const items = parseItems(b.items);
  // Travel fee: one line, miles × your rate, when you tick "Add a travel fee"
  if (b.chargeTravel === true && miles > 0) {
    const { travelRate } = await getSettings();
    if (!travelRate) throw new HttpError(400, 'Set your travel fee per mile first (Money → Settings).');
    if (items.length >= MAX_ITEMS) throw new HttpError(400, `At most ${MAX_ITEMS} lines per session, including travel.`);
    items.push({ service: TRAVEL, qty: Math.round(miles), unit: Math.round(travelRate * 100) });
  }
  const service = summary(items);
  const date = b.date;
  if (!isDate(date)) throw new HttpError(400, 'Add the session date.');
  const time = typeof b.time === 'string' && /^\d{2}:\d{2}$/.test(b.time) ? b.time : '';

  const customer = await findOrCreateClient(s, b);
  const paper = b.delivery === 'paper' || !customer.email;
  if (b.delivery === 'email' && !customer.email) throw new HttpError(400, 'Add an email address, or choose a paper invoice.');

  const sendOn = addDays(date, SEND_AFTER_DAYS);
  const metadata = {
    ekwine_session: '1',
    session_date: date,
    session_time: time,
    service,
    location: text(b.location, 200),
    notes: text(b.notes, 450),
    delivery: paper ? 'paper' : 'email',
    send_on: sendOn,
    printed: 'no',
    miles: miles ? String(miles) : '',
    stage: 'todo',
    deliver_by: isDate(b.deliverBy) ? b.deliverBy : addDays(date, DELIVER_AFTER_DAYS),
    // Several clients at one session share a group, so the calendar shows them together
    group: typeof b.group === 'string' && /^[\w-]{1,24}$/.test(b.group) ? b.group : '',
    group_name: text(b.groupName, 100),
  };

  // Paper clients: Stripe can't email them, so the invoice is only finalized
  // (never charged or emailed) and waits on the "To print" list.
  const invoice = await s.invoices.create({
    customer: customer.id,
    auto_advance: false,
    pending_invoice_items_behavior: 'exclude',
    metadata,
    description: `Session on ${longDate(date)}${metadata.location ? `, ${metadata.location}` : ''}`,
    ...(paper
      ? { collection_method: 'charge_automatically' as const, footer: PAPER_FOOTER }
      : { collection_method: 'send_invoice' as const, days_until_due: DAYS_UNTIL_DUE }),
  });
  await addItems(customer.id, invoice.id!, items);
  const full = await s.invoices.retrieve(invoice.id!, { expand: ['customer'] });
  return json({ session: toRow(full) }, 201);
});

async function listClients(s: Stripe) {
  const out: { id: string; name: string; email: string; phone: string; paper: boolean }[] = [];
  for await (const c of s.customers.list({ limit: 100 })) {
    if (out.length >= 1000) break;
    out.push({ id: c.id, name: c.name ?? '', email: c.email ?? '', phone: c.phone ?? '', paper: c.metadata?.delivery === 'paper' });
  }
  return out.filter((c) => c.name || c.email).sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email));
}

/** An existing client (picked from the list, or the same email), or a new one. */
async function findOrCreateClient(s: Stripe, b: Record<string, unknown>): Promise<Stripe.Customer> {
  if (typeof b.clientId === 'string' && b.clientId.startsWith('cus_')) {
    const c = await s.customers.retrieve(b.clientId);
    if (!('deleted' in c && c.deleted)) return c as Stripe.Customer;
  }
  const name = text(b.name, 120);
  const email = text(b.email, 200).toLowerCase();
  const phone = text(b.phone, 40);
  if (!name) throw new HttpError(400, "Add the client's name.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'That email address looks incomplete.');

  if (email) {
    const same = await s.customers.list({ email, limit: 1 });
    if (same.data[0]) return same.data[0];
  }
  const line1 = text(b.address, 200);
  return s.customers.create({
    name,
    email: email || undefined,
    phone: phone || undefined,
    address: line1
      ? { line1, city: text(b.city, 100) || undefined, state: text(b.state, 40) || undefined, postal_code: text(b.zip, 20) || undefined, country: 'US' }
      : undefined,
    metadata: { delivery: email ? 'email' : 'paper', source: 'office' },
  });
}

export const config = { path: '/api/office/sessions' };
