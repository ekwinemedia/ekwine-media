/** GET /api/office/inquiries → all inquiries; POST { id, status } marks one replied / booked / not a fit / new. */
import { HttpError, handle, json, requireSignIn, today } from '../lib/office.mts';
import { type Inquiry, listInquiries, store } from '../lib/store.mts';

export default handle(async (req) => {
  requireSignIn(req);
  if (req.method === 'GET') return json({ inquiries: await listInquiries() });
  if (req.method !== 'POST') throw new HttpError(405, 'Not allowed.');
  const { id, status } = (await req.json().catch(() => ({}))) as { id?: string; status?: Inquiry['status'] };
  if (!id || !/^[\w-]{1,40}$/.test(id)) throw new HttpError(400, 'Unknown inquiry.');
  if (!['new', 'replied', 'booked', 'declined'].includes(status ?? '')) throw new HttpError(400, 'Unknown status.');
  const s = store();
  const inq = (await s.get(`inquiry/${id}`, { type: 'json' })) as Inquiry | null;
  if (!inq) throw new HttpError(404, 'That inquiry is gone.');
  inq.status = status!;
  inq.updated = today();
  await s.setJSON(`inquiry/${id}`, inq);
  return json({ inquiry: inq });
});

export const config = { path: '/api/office/inquiries' };
