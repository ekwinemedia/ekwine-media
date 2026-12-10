/** POST /api/office/morning: email "Today's list" now (to test the setup, or to see it again). */
import { HttpError, handle, json, listSessions, requireSignIn, toRow, today } from '../lib/office.mts';
import { listInquiries } from '../lib/store.mts';
import { buildMorning, sendMorning } from '../lib/morning.mts';

export default handle(async (req) => {
  requireSignIn(req);
  if (req.method !== 'POST') throw new HttpError(405, 'Not allowed.');
  const [sessions, inquiries] = await Promise.all([listSessions(), listInquiries()]);
  const mail = buildMorning(sessions.map(toRow), today(), [], inquiries);
  await sendMorning(mail);
  return json({ ok: true, subject: mail.subject });
});

export const config = { path: '/api/office/morning' };
