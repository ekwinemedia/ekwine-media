/**
 * POST /api/office/sessions/:id  { action, ...changes }
 *   change   update the price, service, date or notes (before it is sent)
 *   send     send it now instead of waiting
 *   printed  tick off a paper invoice as printed and handed over
 *   paid     record a cash or check payment
 *   remove   delete a session not yet sent, or void a sent invoice
 */
import {
  HttpError, SEND_AFTER_DAYS, addDays, handle, isDate, isSession, json, requireSignIn, sendSession, stripe, toRow,
} from '../lib/office.mts';

export default handle(async (req, { params }) => {
  requireSignIn(req);
  if (req.method !== 'POST') throw new HttpError(405, 'Not allowed.');
  const s = stripe();
  const id = params.id ?? '';
  if (!id.startsWith('in_')) throw new HttpError(400, 'Unknown session.');

  const inv = await s.invoices.retrieve(id, { expand: ['customer', 'lines'] });
  if (!isSession(inv)) throw new HttpError(404, 'That is not an Office session.');
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  switch (b.action) {
    case 'change': {
      if (inv.status !== 'draft') throw new HttpError(409, 'This invoice has already gone out. Void it and add the session again to change it.');
      const meta: Record<string, string> = {};
      if (typeof b.service === 'string' && b.service.trim()) meta.service = b.service.trim().slice(0, 120);
      if (typeof b.notes === 'string') meta.notes = b.notes.trim().slice(0, 450);
      if (typeof b.location === 'string') meta.location = b.location.trim().slice(0, 200);
      if (isDate(b.date)) { meta.session_date = b.date; meta.send_on = addDays(b.date, SEND_AFTER_DAYS); }
      if (typeof b.time === 'string' && /^(\d{2}:\d{2})?$/.test(b.time)) meta.session_time = b.time;
      await s.invoices.update(id, { metadata: meta });
      if (b.price !== undefined) {
        const cents = Math.round(Number(b.price) * 100);
        if (!Number.isFinite(cents) || cents < 100) throw new HttpError(400, 'The price must be at least $1.');
        const itemId = inv.lines.data[0]?.parent?.invoice_item_details?.invoice_item;
        if (!itemId) throw new HttpError(409, 'Could not find the line to change. Edit it in Stripe instead.');
        await s.invoiceItems.update(itemId, { amount: cents });
      }
      break;
    }
    case 'send':
      if (inv.status !== 'draft') throw new HttpError(409, 'This invoice has already gone out.');
      await sendSession(inv);
      break;
    case 'printed':
      await s.invoices.update(id, { metadata: { printed: b.printed === false ? 'no' : 'yes' } });
      break;
    case 'paid': {
      // Cash or check: finalize if needed (without emailing), then record it as paid outside Stripe
      const open = inv.status === 'draft' ? await s.invoices.finalizeInvoice(id, { auto_advance: false }) : inv;
      if (open.status !== 'open') throw new HttpError(409, `This invoice is ${open.status}.`);
      await s.invoices.pay(id, { paid_out_of_band: true });
      break;
    }
    case 'remove':
      if (inv.status === 'draft') { await s.invoices.del(id); return json({ removed: true }); }
      if (inv.status === 'open') { await s.invoices.voidInvoice(id); break; }
      throw new HttpError(409, `A ${inv.status} invoice can't be removed here.`);
    default:
      throw new HttpError(400, 'Unknown action.');
  }

  const fresh = await s.invoices.retrieve(id, { expand: ['customer'] });
  return json({ session: toRow(fresh) });
});

export const config = { path: '/api/office/sessions/:id' };
