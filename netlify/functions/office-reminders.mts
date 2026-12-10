/**
 * Calendar reminders: notes on a day that aren't sessions (no client, no invoice).
 * GET  /api/office/reminders → { reminders }
 * POST { action: 'add', date, time?, text } | { action: 'done', id, done } | { action: 'remove', id }
 */
import { HttpError, handle, isDate, json, requireSignIn } from '../lib/office.mts';
import { type Reminder, getReminders, newId, saveReminders } from '../lib/store.mts';

const MAX = 3000;
const sorted = (list: Reminder[]) => list.sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99'));

export default handle(async (req) => {
  requireSignIn(req);
  if (req.method === 'GET') return json({ reminders: sorted(await getReminders()) });
  if (req.method !== 'POST') throw new HttpError(405, 'Not allowed.');

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const list = await getReminders();

  if (b.action === 'add') {
    const text = typeof b.text === 'string' ? b.text.trim().slice(0, 300) : '';
    if (!text) throw new HttpError(400, 'Write what to remember.');
    if (!isDate(b.date)) throw new HttpError(400, 'Pick a day for the reminder.');
    const time = typeof b.time === 'string' && /^\d{2}:\d{2}$/.test(b.time) ? b.time : '';
    if (list.length >= MAX) list.sort((x, y) => x.date.localeCompare(y.date)).shift(); // drop the oldest
    const reminder: Reminder = { id: newId(), date: b.date, time, text, done: false };
    list.push(reminder);
    await saveReminders(sorted(list));
    return json({ reminder }, 201);
  }

  const i = list.findIndex((r) => r.id === b.id);
  if (i < 0) throw new HttpError(404, 'That reminder is gone.');
  if (b.action === 'done') list[i].done = b.done === true;
  else if (b.action === 'remove') list.splice(i, 1);
  else throw new HttpError(400, 'Unknown action.');
  await saveReminders(list);
  return json({ ok: true });
});

export const config = { path: '/api/office/reminders' };
