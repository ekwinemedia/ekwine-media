/** GET /api/office/receipts/:id → the receipt photo or PDF (signed in only). */
import { HttpError, handle, requireSignIn } from '../lib/office.mts';
import { store } from '../lib/store.mts';

export default handle(async (req, { params }) => {
  requireSignIn(req);
  const id = params.id ?? '';
  if (!/^[a-z0-9]{6,20}$/i.test(id)) throw new HttpError(404, 'No such receipt.');
  const found = await store().getWithMetadata(`receipt/${id}`, { type: 'arrayBuffer' });
  if (!found) throw new HttpError(404, 'No such receipt.');
  const type = String(found.metadata?.type ?? 'application/octet-stream');
  return new Response(found.data, {
    headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=3600', 'Content-Disposition': 'inline', 'X-Content-Type-Options': 'nosniff' },
  });
});

export const config = { path: '/api/office/receipts/:id' };
