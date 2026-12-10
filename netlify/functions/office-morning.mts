/**
 * Runs every morning, about 7 am Eastern:
 * 1. Every Office session whose send day has come (2 days after the session)
 *    gets its invoice: emailed by Stripe, or, for paper clients, finalized and
 *    put on the Office page's "To print" list.
 * 2. Emails you "Today's list" (see lib/morning.mts).
 */
import { listSessions, sendSession, toRow, today } from '../lib/office.mts';
import { getReminders, listInquiries } from '../lib/store.mts';
import { buildMorning, mailReady, sendMorning } from '../lib/morning.mts';

export default async () => {
  const day = today();
  const sessions = await listSessions();
  const due = sessions.filter((inv) => inv.status === 'draft' && (inv.metadata?.send_on ?? '9999') <= day);
  const sent = [];
  for (const inv of due) {
    try {
      const done = await sendSession(inv);
      sent.push(done);
      console.log(`Sent ${done.number} (${inv.metadata?.delivery}) for the ${inv.metadata?.session_date} session`);
    } catch (err) {
      // One bad invoice shouldn't stop the rest; it's retried tomorrow
      console.error(`Could not send ${inv.id}:`, err);
    }
  }
  console.log(`${due.length} invoice(s) due on ${day}`);

  if (!mailReady()) { console.log('Morning email not set up (SMTP_USER / SMTP_PASSWORD); skipped.'); return; }
  // Read again so today's list shows the invoices just sent as sent
  const rows = (sent.length ? await listSessions() : sessions).map(toRow);
  const sentIds = new Set(sent.map((i) => i.id));
  const inquiries = await listInquiries().catch((err) => { console.error('Inquiries unavailable:', err); return []; });
  const reminders = await getReminders().catch((err) => { console.error('Reminders unavailable:', err); return []; });
  await sendMorning(buildMorning(rows, day, rows.filter((r) => sentIds.has(r.id)), inquiries, reminders));
  console.log("Today's list emailed");
};

// 12:00 UTC: 7 am Eastern in winter, 8 am in summer
export const config = { schedule: '0 12 * * *' };
