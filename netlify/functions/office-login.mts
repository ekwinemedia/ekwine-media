/** Signs in to (POST { password }) or out of (DELETE) the Office page. */
import { checkPassword, clearCookie, handle, json, sessionCookie } from '../lib/office.mts';

export default handle(async (req) => {
  if (req.method === 'DELETE') return json({ ok: true }, 200, { 'Set-Cookie': clearCookie() });
  if (req.method !== 'POST') return json({ error: 'Not allowed.' }, 405);

  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  if (typeof password === 'string' && checkPassword(password)) {
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie() });
  }
  // A short pause makes guessing the password slow
  await new Promise((r) => setTimeout(r, 1200));
  return json({ error: 'That password is not right.' }, 401);
});

export const config = { path: '/api/office/login' };
