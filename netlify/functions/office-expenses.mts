/**
 * GET  /api/office/expenses?year=2026 → { expenses, trips, sessionTrips, rate }
 * POST { action: 'add', kind: 'expense', date, amount, category, note, receipt?: { data (base64), type } }
 * POST { action: 'add', kind: 'trip', date, miles, purpose }
 * POST { action: 'delete', kind, id, year }
 * Sessions with miles count as trips automatically (sessionTrips).
 */
import { HttpError, handle, isDate, json, requireSignIn, today } from '../lib/office.mts';
import { sessionTrips } from '../lib/trips.mts';
import { CATEGORIES, type Expense, type Trip, getSettings, getYearList, newId, saveYearList, store } from '../lib/store.mts';

const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'];

export default handle(async (req) => {
  requireSignIn(req);
  if (req.method === 'GET') {
    const year = Number(new URL(req.url).searchParams.get('year') ?? today().slice(0, 4));
    if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new HttpError(400, 'Pick a year.');
    const [expenses, trips, fromSessions, settings] = await Promise.all([
      getYearList<Expense>('expenses', year), getYearList<Trip>('trips', year), sessionTrips(year), getSettings(),
    ]);
    return json({
      year, categories: CATEGORIES,
      expenses: expenses.sort((a, b) => b.date.localeCompare(a.date)),
      trips: trips.sort((a, b) => b.date.localeCompare(a.date)),
      sessionTrips: fromSessions,
      rate: settings.mileageRates[String(year)] ?? null,
    });
  }
  if (req.method !== 'POST') throw new HttpError(405, 'Not allowed.');

  const b = (await req.json().catch(() => ({}))) as Record<string, any>;
  if (b.action === 'delete') {
    const year = Number(b.year);
    const kind = b.kind === 'trip' ? 'trips' : 'expenses';
    const list = await getYearList<Expense | Trip>(kind, year);
    const gone = list.find((x) => x.id === b.id);
    if (!gone) throw new HttpError(404, 'Already deleted.');
    await saveYearList(kind, year, list.filter((x) => x.id !== b.id));
    if (kind === 'expenses' && (gone as Expense).receipt) await store().delete(`receipt/${(gone as Expense).receipt}`);
    return json({ ok: true });
  }
  if (b.action !== 'add') throw new HttpError(400, 'Unknown action.');
  if (!isDate(b.date)) throw new HttpError(400, 'Add the date.');
  const year = Number(b.date.slice(0, 4));

  if (b.kind === 'trip') {
    const miles = Math.round(Number(b.miles) * 10) / 10;
    if (!Number.isFinite(miles) || miles <= 0 || miles > 5000) throw new HttpError(400, 'Add the miles driven.');
    const purpose = String(b.purpose ?? '').trim().slice(0, 200);
    if (!purpose) throw new HttpError(400, 'Add where you went and why (the IRS asks for the business purpose).');
    const list = await getYearList<Trip>('trips', year);
    const trip: Trip = { id: newId(), date: b.date, miles, purpose };
    await saveYearList('trips', year, [...list, trip]);
    return json({ trip }, 201);
  }

  const amount = Math.round(Number(b.amount) * 100);
  if (!Number.isFinite(amount) || amount <= 0) throw new HttpError(400, 'Add the amount.');
  const category = CATEGORIES.includes(b.category) ? b.category : 'Other';
  const expense: Expense = { id: newId(), date: b.date, amount, category, note: String(b.note ?? '').trim().slice(0, 300) };
  if (b.receipt?.data) {
    const type = String(b.receipt.type ?? '');
    if (!RECEIPT_TYPES.includes(type)) throw new HttpError(400, 'Receipts can be a photo (JPEG, PNG, HEIC) or a PDF.');
    const bytes = Buffer.from(String(b.receipt.data), 'base64');
    if (bytes.length > 4_500_000) throw new HttpError(413, 'That receipt file is too big (over 4.5 MB). Try a photo instead of a scan.');
    expense.receipt = newId();
    expense.receiptType = type;
    await store().set(`receipt/${expense.receipt}`, new Blob([bytes], { type }), { metadata: { type } });
  }
  const list = await getYearList<Expense>('expenses', year);
  await saveYearList('expenses', year, [...list, expense]);
  return json({ expense }, 201);
});

export const config = { path: '/api/office/expenses' };
