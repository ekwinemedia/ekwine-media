/**
 * The Office's own storage (Netlify Blobs, store "office"), for what doesn't
 * belong in Stripe: expenses and receipts, mileage trips, client-book notes,
 * website inquiries and settings. Nothing here is on the public site.
 *
 *   settings            { travelRate, mileageRates: { "2026": 0.725 } }
 *   expenses-2026       [ Expense ]   one list per year
 *   trips-2026          [ Trip ]      drives that weren't sessions
 *   receipt/<id>        the receipt photo or PDF
 *   client/<cus_…>      { horses, barn, contact, notes }
 *   inquiry/<id>        a booking-form inquiry and its status
 *   reminders           [ Reminder ]  calendar reminders that aren't sessions
 *   contacts            [ Contact ]   barns, shows, vets, vendors… (clients live in Stripe)
 */
import { getStore } from '@netlify/blobs';
import { randomUUID } from 'node:crypto';

export const store = () => getStore({ name: 'office', consistency: 'strong' });
export const newId = () => randomUUID().slice(0, 13).replace(/-/g, '');

// ── Settings ───────────────────────────────────────────────────────────
/** IRS business standard mileage rates (dollars per mile). Add new years in the Office. */
export const IRS_RATES: Record<string, number> = { '2025': 0.70, '2026': 0.725 };

export type Settings = {
  /** What you charge clients per mile of travel, in dollars; empty means off */
  travelRate: number | null;
  /** IRS rate per year, for the mileage deduction */
  mileageRates: Record<string, number>;
};

export async function getSettings(): Promise<Settings> {
  const saved = (await store().get('settings', { type: 'json' })) as Partial<Settings> | null;
  return {
    travelRate: typeof saved?.travelRate === 'number' && saved.travelRate > 0 ? saved.travelRate : null,
    mileageRates: { ...IRS_RATES, ...(saved?.mileageRates ?? {}) },
  };
}
export const saveSettings = (s: Settings) => store().setJSON('settings', s);

// ── Expenses and trips ─────────────────────────────────────────────────
export const CATEGORIES = [
  'Camera & equipment',
  'Software & subscriptions',
  'Printing & products',
  'Show fees & entries',
  'Advertising & marketing',
  'Travel (not mileage): hotels, meals, tolls',
  'Education & workshops',
  'Office & supplies',
  'Phone & internet',
  'Insurance',
  'Other',
] as const;

export type Expense = { id: string; date: string; amount: number /* cents */; category: string; note: string; receipt?: string; receiptType?: string };
export type Trip = { id: string; date: string; miles: number; purpose: string };

export const getYearList = async <T,>(kind: 'expenses' | 'trips', year: number) =>
  ((await store().get(`${kind}-${year}`, { type: 'json' })) as T[] | null) ?? [];
export const saveYearList = <T,>(kind: 'expenses' | 'trips', year: number, list: T[]) =>
  store().setJSON(`${kind}-${year}`, list);

// ── Client book ────────────────────────────────────────────────────────
export type ClientNotes = { horses: string; barn: string; contact: string; notes: string };
export const getClientNotes = async (id: string): Promise<ClientNotes> => ({
  horses: '', barn: '', contact: '', notes: '',
  ...(((await store().get(`client/${id}`, { type: 'json' })) as Partial<ClientNotes> | null) ?? {}),
});
export const saveClientNotes = (id: string, n: ClientNotes) => store().setJSON(`client/${id}`, n);

// ── Inquiries from the booking form ────────────────────────────────────
export type Inquiry = {
  id: string; created: string; status: 'new' | 'replied' | 'booked' | 'declined'; updated: string;
  name: string; email: string; phone: string; service: string; when: string; location: string;
  horses: string; budget: string; found: string; message: string;
};

export async function listInquiries(): Promise<Inquiry[]> {
  const s = store();
  const { blobs } = await s.list({ prefix: 'inquiry/' });
  const all = await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' }) as Promise<Inquiry | null>));
  return all.filter((x): x is Inquiry => !!x).sort((a, b) => b.created.localeCompare(a.created));
}

// ── Calendar reminders (not sessions, no invoice) ─────────────────────
export type Reminder = { id: string; date: string; time: string; text: string; done: boolean };
export const getReminders = async () => ((await store().get('reminders', { type: 'json' })) as Reminder[] | null) ?? [];
export const saveReminders = (list: Reminder[]) => store().setJSON('reminders', list);

// ── Contacts that aren't clients: barns, shows, vets, vendors… ─────────
export const CONTACT_CATEGORIES = [
  'Barns & farms', 'Shows & show secretaries', 'Trainers & riders', 'Vets & farriers',
  'Print lab & vendors', 'Photographers', 'Other',
] as const;
export type Contact = {
  id: string; category: string; name: string; person: string; phone: string; email: string;
  address: string; website: string; notes: string; updated: string;
};
export const getContacts = async () => ((await store().get('contacts', { type: 'json' })) as Contact[] | null) ?? [];
export const saveContacts = (list: Contact[]) => store().setJSON('contacts', list);

/** Each client's "Barn or farm" from the client book, so a barn's page can list its clients */
export async function clientBarns(): Promise<Record<string, string>> {
  const s = store();
  const { blobs } = await s.list({ prefix: 'client/' });
  const all = await Promise.all(blobs.map(async (b) => [b.key.slice(7), ((await s.get(b.key, { type: 'json' })) as Partial<ClientNotes> | null)?.barn ?? ''] as const));
  return Object.fromEntries(all.filter(([, barn]) => barn));
}
