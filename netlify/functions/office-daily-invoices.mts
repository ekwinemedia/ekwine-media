/**
 * Runs every morning. Every Office session whose send day has come
 * (2 days after the session) gets its invoice: emailed by Stripe, or, for
 * paper clients, finalized and put on the Office page's "To print" list.
 */
import { listSessions, sendSession, today } from '../lib/office.mts';

export default async () => {
  const day = today();
  const due = (await listSessions()).filter((inv) => inv.status === 'draft' && (inv.metadata?.send_on ?? '9999') <= day);
  for (const inv of due) {
    try {
      const done = await sendSession(inv);
      console.log(`Sent ${done.number} (${inv.metadata?.delivery}) for the ${inv.metadata?.session_date} session`);
    } catch (err) {
      // One bad invoice shouldn't stop the rest; it's retried tomorrow
      console.error(`Could not send ${inv.id}:`, err);
    }
  }
  console.log(`${due.length} invoice(s) due on ${day}`);
};

// 14:00 UTC: 9 or 10 in the morning Eastern
export const config = { schedule: '0 14 * * *' };
