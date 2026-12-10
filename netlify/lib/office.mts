/**
 * Shared code for the private Office page (ekwinemedia.com/office).
 *
 * Sessions are stored in Stripe as draft invoices, so client details never live
 * in this repository or on the public site. Each one carries metadata:
 *   ekwine_session = "1"
 *   session_date   = "2027-03-14"   (the day of the session)
 *   session_time   = "10:00"        (optional)
 *   service, location, notes
 *   delivery       = "email" | "paper"
 *   send_on        = "2027-03-16"   (the day the daily run finalizes it)
 *   stage          = "todo" | "editing" | "delivered"
 *   deliver_by     = "2027-03-21"   (when the gallery or film is due to the client)
 *   miles          = "42"           (round trip, for the mileage log; optional)
 *
 * Settings, in Netlify → Site configuration → Environment variables:
 *   STRIPE_SECRET_KEY   Stripe → Developers → API keys → Secret key (sk_live_… or sk_test_…)
 *   OFFICE_PASSWORD     the password for the Office page
 *   OFFICE_TIMEZONE     optional, defaults to America/New_York
 *   SMTP_USER           the Zoho address the morning email comes from and goes to
 *   SMTP_PASSWORD       a Zoho app password (not your normal password)
 *   SMTP_HOST           optional, defaults to smtp.zoho.com (smtp.zoho.eu for EU accounts)
 *   MORNING_EMAIL_TO    optional, if the morning email should go somewhere else
 */
import Stripe from 'stripe';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const TIMEZONE = process.env.OFFICE_TIMEZONE || 'America/New_York';
/** Days after the session that the invoice goes out */
export const SEND_AFTER_DAYS = 2;
/** Days after the session that the gallery or film is due, unless changed */
export const DELIVER_AFTER_DAYS = 7;
/** Days the client has to pay an emailed invoice */
export const DAYS_UNTIL_DUE = 14;
/** Printed at the bottom of paper invoices */
export const PAPER_FOOTER = 'Cash or check accepted. Thank you for your business!';

let client: Stripe | undefined;
export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new HttpError(500, 'Stripe is not connected yet: add STRIPE_SECRET_KEY in Netlify.');
  client ??= new Stripe(key);
  return client;
}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });

/** Wraps a handler: turns thrown errors into a readable JSON message. */
export const handle = (fn: (req: Request, ctx: { params: Record<string, string> }) => Promise<Response>) =>
  async (req: Request, ctx: { params: Record<string, string> }) => {
  try {
    return await fn(req, ctx);
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, err.status);
    const msg = err instanceof Stripe.errors.StripeError ? `Stripe: ${err.message}` : 'Something went wrong.';
    console.error(err);
    return json({ error: msg }, 500);
  }
};

// ── Sign-in ────────────────────────────────────────────────────────────
// A signed cookie holding its own expiry. The signing key comes from the
// password, so changing OFFICE_PASSWORD signs everyone out.
const COOKIE = 'ekwine_office';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function key(): string {
  const pw = process.env.OFFICE_PASSWORD;
  if (!pw) throw new HttpError(500, 'The Office password is not set yet: add OFFICE_PASSWORD in Netlify.');
  return `ekwine-office:${pw}`;
}
const sign = (v: string) => createHmac('sha256', key()).update(v).digest('base64url');

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function checkPassword(given: string): boolean {
  const pw = process.env.OFFICE_PASSWORD;
  if (!pw) throw new HttpError(500, 'The Office password is not set yet: add OFFICE_PASSWORD in Netlify.');
  return same(sign(given), sign(pw));
}

export function sessionCookie(): string {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  return `${COOKIE}=${exp}.${sign(exp)}; Path=/api/office; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Strict`;
}
export const clearCookie = () => `${COOKIE}=; Path=/api/office; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

/** Throws 401 unless the request carries a valid sign-in cookie. Changes must be sent as JSON. */
export function requireSignIn(req: Request): void {
  const raw = (req.headers.get('cookie') ?? '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  const [exp, sig] = (raw?.slice(COOKIE.length + 1) ?? '').split('.');
  if (!exp || !sig || !same(sig, sign(exp)) || Number(exp) < Date.now() / 1000) {
    throw new HttpError(401, 'Please sign in.');
  }
  // Blocks other websites from posting forms here
  if (req.method !== 'GET' && !(req.headers.get('content-type') ?? '').includes('application/json')) {
    throw new HttpError(415, 'Send JSON.');
  }
}

// ── Dates ──────────────────────────────────────────────────────────────
/** Today's date where the business is, as YYYY-MM-DD */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(new Date());

export function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export const isDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

// ── Services on a session (one invoice line each) ─────────────────────
export type Item = { service: string; qty: number; unit: number /* cents each */ };
export const MAX_ITEMS = 10;
/** The service name used for the travel fee line */
export const TRAVEL = 'Travel';
const usd = (cents: number) => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

/** Reads and checks the services sent by the Office page. */
export function parseItems(raw: unknown): Item[] {
  if (!Array.isArray(raw)) throw new HttpError(400, 'Add at least one service.');
  const items = raw
    .map((r) => ({
      service: typeof r?.service === 'string' ? r.service.trim().slice(0, 100) : '',
      qty: Math.round(Number(r?.qty ?? 1)),
      unit: Math.round(Number(r?.price) * 100),
    }))
    .filter((i) => i.service);
  if (!items.length) throw new HttpError(400, 'Add at least one service.');
  if (items.length > MAX_ITEMS) throw new HttpError(400, `At most ${MAX_ITEMS} services per session.`);
  for (const i of items) {
    if (!Number.isInteger(i.qty) || i.qty < 1 || i.qty > 999) throw new HttpError(400, `Check the quantity for ${i.service}.`);
    if (!Number.isFinite(i.unit) || i.unit < 0) throw new HttpError(400, `Add a price for ${i.service}.`);
  }
  if (items.reduce((a, i) => a + i.qty * i.unit, 0) < 100) throw new HttpError(400, 'The total must be at least $1.');
  return items;
}

/** "Sale horse photos × 3, Sale horse video": for lists, the calendar and metadata */
export const summary = (items: Item[]) =>
  items.map((i) => (i.qty > 1 ? `${i.service} × ${i.qty}` : i.service)).join(', ').slice(0, 480);

/** Adds the services to a draft invoice. The line reads "Sale horse photos × 3 ($200.00 each)". */
export async function addItems(customer: string, invoice: string, items: Item[]) {
  for (const i of items) {
    await stripe().invoiceItems.create({
      customer,
      invoice,
      currency: 'usd',
      amount: i.qty * i.unit,
      description: i.service === TRAVEL
        ? `Travel: ${i.qty} miles at ${usd(i.unit)} a mile`
        : i.qty > 1 ? `${i.service} × ${i.qty} (${usd(i.unit)} each)` : i.service,
      metadata: { service: i.service, qty: String(i.qty), unit_cents: String(i.unit) },
    });
  }
}

export const longDate = (ymd: string) =>
  new Date(`${ymd}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

// ── Sessions (invoices tagged as Office sessions) ──────────────────────
export const isSession = (inv: Stripe.Invoice) => inv.metadata?.ekwine_session === '1';

/** Every Office session from the last ~18 months, newest session first. */
export async function listSessions(): Promise<Stripe.Invoice[]> {
  const since = Math.floor(Date.now() / 1000) - 60 * 60 * 24 * 550;
  const out: Stripe.Invoice[] = [];
  for await (const inv of stripe().invoices.list({ limit: 100, created: { gte: since }, expand: ['data.customer'] })) {
    if (isSession(inv)) out.push(inv);
  }
  return out.sort((a, b) => (b.metadata!.session_date ?? '').localeCompare(a.metadata!.session_date ?? ''));
}

/** The shape the Office page reads */
export function toRow(inv: Stripe.Invoice) {
  const c = inv.customer && typeof inv.customer === 'object' && !('deleted' in inv.customer && inv.customer.deleted)
    ? (inv.customer as Stripe.Customer) : undefined;
  const m = inv.metadata ?? {};
  const items: Item[] = (inv.lines?.data ?? []).map((l) => {
    const qty = Number(l.metadata?.qty) || 1;
    return { service: l.metadata?.service || l.description || '', qty, unit: Number(l.metadata?.unit_cents ?? Math.round(l.amount / qty)) };
  });
  return {
    id: inv.id,
    number: inv.number,
    status: inv.status, // draft | open | paid | void | uncollectible
    customerId: c?.id ?? (typeof inv.customer === 'string' ? inv.customer : ''),
    client: c?.name || inv.customer_name || '',
    email: c?.email || inv.customer_email || '',
    phone: c?.phone || '',
    service: m.service ?? '',
    items,
    location: m.location ?? '',
    group: m.group ?? '',          // sessions booked together (a farm visit or a show)
    groupName: m.group_name ?? '',
    notes: m.notes ?? '',
    date: m.session_date ?? '',
    time: m.session_time ?? '',
    sendOn: m.send_on ?? '',
    stage: (m.stage === 'editing' || m.stage === 'delivered' ? m.stage : 'todo') as 'todo' | 'editing' | 'delivered',
    miles: Number(m.miles) || 0,
    deliverBy: m.deliver_by || (m.session_date ? addDays(m.session_date, DELIVER_AFTER_DAYS) : ''),
    delivery: m.delivery === 'paper' ? 'paper' : 'email',
    printed: m.printed === 'yes',
    total: inv.total,
    due: inv.amount_remaining,
    currency: inv.currency,
    pdf: inv.invoice_pdf ?? null,
    link: inv.hosted_invoice_url ?? null,
  };
}

/**
 * Finalizes a session's invoice. Email clients get it from Stripe;
 * paper clients' invoices wait on the Office page's "To print" list.
 */
export async function sendSession(inv: Stripe.Invoice): Promise<Stripe.Invoice> {
  const s = stripe();
  let done = inv.status === 'draft' ? await s.invoices.finalizeInvoice(inv.id!, { auto_advance: false }) : inv;
  if (inv.metadata?.delivery !== 'paper' && done.status === 'open') {
    done = await s.invoices.sendInvoice(done.id!);
  }
  return done;
}
