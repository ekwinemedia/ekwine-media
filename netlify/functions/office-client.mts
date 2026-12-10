/**
 * GET  /api/office/clients/:id → contact details (Stripe), notes (horses, barn…), and their sessions
 * POST /api/office/clients/:id { name, email, phone, address…, horses, barn, contact, notes }
 */
import type Stripe from 'stripe';
import { HttpError, handle, json, listSessions, requireSignIn, stripe, toRow } from '../lib/office.mts';
import { getClientNotes, saveClientNotes } from '../lib/store.mts';

const t = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export default handle(async (req, { params }) => {
  requireSignIn(req);
  const id = params.id ?? '';
  if (!id.startsWith('cus_')) throw new HttpError(400, 'Unknown client.');
  const s = stripe();
  const found = await s.customers.retrieve(id);
  if ('deleted' in found && found.deleted) throw new HttpError(404, 'This client was deleted in Stripe.');
  let c = found as Stripe.Customer;

  if (req.method === 'POST') {
    const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const email = t(b.email, 200).toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'That email address looks incomplete.');
    const name = t(b.name, 120);
    if (!name) throw new HttpError(400, 'The client needs a name.');
    const line1 = t(b.address, 200);
    c = await s.customers.update(id, {
      name,
      email: email || '',
      phone: t(b.phone, 40) || '',
      address: line1 ? { line1, city: t(b.city, 100), state: t(b.state, 40), postal_code: t(b.zip, 20), country: 'US' } : '',
      metadata: { delivery: email ? (c.metadata?.delivery === 'paper' ? 'paper' : 'email') : 'paper' },
    });
    await saveClientNotes(id, { horses: t(b.horses, 1000), barn: t(b.barn, 200), contact: t(b.contact, 60), notes: t(b.notes, 3000) });
  } else if (req.method !== 'GET') throw new HttpError(405, 'Not allowed.');

  const [notes, sessions] = await Promise.all([getClientNotes(id), listSessions()]);
  const theirs = sessions.map(toRow).filter((r) => r.customerId === id);
  return json({
    client: {
      id: c.id, name: c.name ?? '', email: c.email ?? '', phone: c.phone ?? '',
      address: c.address?.line1 ?? '', city: c.address?.city ?? '', state: c.address?.state ?? '', zip: c.address?.postal_code ?? '',
      ...notes,
    },
    sessions: theirs,
    paid: theirs.filter((r) => r.status === 'paid').reduce((a, r) => a + r.total, 0),
    owed: theirs.filter((r) => r.status === 'open').reduce((a, r) => a + r.due, 0),
  });
});

export const config = { path: '/api/office/clients/:id' };
