/**
 * "Today's list": the morning email. One short message that says what needs
 * doing today, so nothing depends on remembering to open the Office page.
 * Sent through your Zoho mailbox (see the SMTP_* settings in office.mts).
 */
import nodemailer from 'nodemailer';
import { HttpError, addDays, toRow } from './office.mts';

type Row = ReturnType<typeof toRow>;
type Line = { text: string; sub?: string };
type Part = { icon: string; title: string; lines: Line[] };

const money = (c: number) => (c / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const nice = (ymd: string) => new Date(`${ymd}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
const short = (ymd: string) => new Date(`${ymd}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const clock = (hm: string) => { if (!hm) return ''; const [h, m] = hm.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** What needs doing, most urgent first. sentNow: invoices the morning run just sent. */
type Inq = { name: string; service: string; created: string; status: string; phone: string; email: string };
type Rem = { date: string; time: string; text: string; done: boolean };

export function buildMorning(rows: Row[], today: string, sentNow: Row[] = [], inquiries: Inq[] = [], reminders: Rem[] = []) {
  const live = rows.filter((r) => r.status !== 'void' && r.status !== 'uncollectible');
  const tomorrow = addDays(today, 1);
  const parts: Part[] = [];

  // Your own reminders: today's, plus any from the last 2 weeks not ticked off
  const rems = reminders
    .filter((r) => !r.done && r.date <= today && r.date >= addDays(today, -14))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99'));
  if (rems.length) parts.push({
    icon: '📌', title: 'Reminders',
    lines: rems.map((r) => ({ text: `${r.time ? `${clock(r.time)}  ` : ''}${r.text}`, sub: r.date < today ? `from ${short(r.date)}, not done yet` : undefined })),
  });

  // Galleries and films: overdue, or due in the next 3 days
  const editing = live
    .filter((r) => r.date && r.date <= today && r.stage !== 'delivered' && r.deliverBy && r.deliverBy <= addDays(today, 3))
    .sort((a, b) => a.deliverBy.localeCompare(b.deliverBy));
  if (editing.length) parts.push({
    icon: '✂️', title: 'Galleries to deliver',
    lines: editing.map((r) => {
      const d = daysBetween(today, r.deliverBy);
      const when = d < 0 ? `${-d} day${d === -1 ? '' : 's'} overdue` : d === 0 ? 'due today' : d === 1 ? 'due tomorrow' : `due ${short(r.deliverBy)}`;
      return { text: `${r.client}: ${r.service}`, sub: `${when}${r.stage === 'editing' ? ' · editing started' : ' · not started'}` };
    }),
  });

  // Website inquiries still waiting for a reply, oldest first
  const waiting = inquiries.filter((i) => i.status === 'new').sort((a, b) => a.created.localeCompare(b.created));
  if (waiting.length) parts.push({
    icon: '📨', title: 'Inquiries to answer',
    lines: waiting.map((i) => {
      const d = daysBetween(i.created.slice(0, 10), today);
      return { text: `${i.name}${i.service ? `: ${i.service}` : ''}`, sub: `${d <= 0 ? 'came in today' : d === 1 ? 'came in yesterday' : `waiting ${d} days`}${i.phone ? ` · ${i.phone}` : i.email ? ` · ${i.email}` : ''}` };
    }),
  });

  // Sessions today and tomorrow
  for (const [day, label] of [[today, 'Sessions today'], [tomorrow, 'Sessions tomorrow']] as const) {
    const list = live.filter((r) => r.date === day).sort((a, b) => a.time.localeCompare(b.time));
    if (list.length) parts.push({
      icon: '📷', title: label,
      lines: list.map((r) => ({
        text: `${clock(r.time) ? `${clock(r.time)}  ` : ''}${r.client}: ${r.service}`,
        sub: [r.location, r.phone, r.notes].filter(Boolean).join(' · '),
      })),
    });
  }

  const toPrint = live.filter((r) => r.status === 'open' && r.delivery === 'paper' && !r.printed);
  if (toPrint.length) parts.push({
    icon: '🖨', title: 'Paper invoices to print',
    lines: toPrint.map((r) => ({ text: `${r.client}: ${money(r.due)}`, sub: `Invoice ${r.number ?? ''}` })),
  });

  // Unpaid more than 14 days after the invoice went out
  const overdue = live
    .filter((r) => r.status === 'open' && r.sendOn && daysBetween(r.sendOn, today) > 14 && !(r.delivery === 'paper' && !r.printed))
    .sort((a, b) => a.sendOn.localeCompare(b.sendOn));
  if (overdue.length) parts.push({
    icon: '💵', title: 'Waiting more than 2 weeks for payment',
    lines: overdue.map((r) => ({ text: `${r.client}: ${money(r.due)}`, sub: `invoiced ${short(r.sendOn)}${r.phone ? ` · ${r.phone}` : ''}` })),
  });

  if (sentNow.length) parts.push({
    icon: '✉️', title: 'Invoices that went out this morning',
    lines: sentNow.map((r) => ({ text: `${r.client}: ${money(r.total)}`, sub: r.delivery === 'paper' ? 'paper: on your print list' : `emailed to ${r.email}` })),
  });

  const todo = editing.length + toPrint.length + overdue.length + waiting.length + rems.length;
  const subject = parts.length
    ? `Today's list: ${[
        rems.length && `${rems.length} reminder${rems.length === 1 ? '' : 's'}`,
        waiting.length && `${waiting.length} inquir${waiting.length === 1 ? 'y' : 'ies'}`,
        editing.length && `${editing.length} to deliver`,
        live.some((r) => r.date === today) && `${live.filter((r) => r.date === today).length} session${live.filter((r) => r.date === today).length === 1 ? '' : 's'} today`,
        toPrint.length && `${toPrint.length} to print`,
        overdue.length && `${overdue.length} unpaid`,
      ].filter(Boolean).join(', ') || 'a quiet day'}`
    : "Today's list: nothing needs you today";

  const head = `${nice(today)}`;
  const office = process.env.URL ? `${process.env.URL}/office/` : 'https://ekwinemedia.com/office/';
  const text = [
    head, '',
    ...(parts.length ? parts.flatMap((p) => [`${p.icon} ${p.title.toUpperCase()}`, ...p.lines.map((l) => `  • ${l.text}${l.sub ? `\n    ${l.sub}` : ''}`), '']) : ['Nothing needs you today. Enjoy it.', '']),
    todo ? `Open the Office: ${office}` : '',
  ].join('\n');

  const html = `<!doctype html><html><body style="margin:0;background:#F2EBDD;font-family:Helvetica,Arial,sans-serif;color:#102F27">
<div style="max-width:560px;margin:0 auto;padding:28px 22px">
<p style="margin:0 0 4px;font-size:13px;color:#54675E">${esc(head)}</p>
<h1 style="margin:0 0 22px;font-family:Georgia,serif;font-style:italic;font-weight:normal;font-size:30px">Today's list</h1>
${parts.length ? parts.map((p) => `<h2 style="margin:22px 0 8px;font-size:13px;letter-spacing:.14em;text-transform:uppercase">${p.icon}&nbsp; ${esc(p.title)}</h2>
${p.lines.map((l) => `<div style="padding:10px 0;border-bottom:1px solid #d8d1c2"><div style="font-size:16px">${esc(l.text)}</div>${l.sub ? `<div style="font-size:13px;color:#54675E;margin-top:2px">${esc(l.sub)}</div>` : ''}</div>`).join('')}`).join('')
  : '<p style="font-size:17px">Nothing needs you today. Enjoy it.</p>'}
<p style="margin:28px 0 0"><a href="${office}" style="display:inline-block;background:#185844;color:#F2EBDD;padding:12px 20px;text-decoration:none;font-size:12px;letter-spacing:.2em;text-transform:uppercase">Open the Office</a></p>
</div></body></html>`;

  return { subject, text, html, empty: parts.length === 0 };
}

export function mailReady() {
  return !!(process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

export async function sendMorning(mail: { subject: string; text: string; html: string }) {
  const user = process.env.SMTP_USER, pass = process.env.SMTP_PASSWORD;
  if (!user || !pass) throw new HttpError(500, 'The morning email is not set up yet: add SMTP_USER and SMTP_PASSWORD in Netlify (see OFFICE.md).');
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.zoho.com',
    port: 465,
    secure: true,
    auth: { user, pass },
  });
  try {
    await transport.sendMail({
      from: `"EKWINE Office" <${user}>`,
      to: process.env.MORNING_EMAIL_TO || user,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
  } catch (err) {
    console.error(err);
    throw new HttpError(502, `Zoho didn't accept the email: ${(err as Error).message}. Check SMTP_USER and SMTP_PASSWORD (it must be a Zoho app password).`);
  }
}
