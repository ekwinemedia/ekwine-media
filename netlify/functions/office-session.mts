/**
 * POST /api/office/sessions/:id  { action, ...changes }
 *   change   update the services, date, place or notes (before it is sent)
 *   send     send it now instead of waiting
 *   stage    editing progress: { stage: "todo" | "editing" | "delivered" }
 *   deliverBy  change the delivery due date: { deliverBy: "2027-03-21" }
 *   printed  tick off a paper invoice as printed and handed over
 *   paid     record a cash or check payment
 *   remove   delete a session not yet sent, or void a sent invoice
 */
import {
  HttpError, SEND_AFTER_DAYS, addDays, addItems, handle, isDate, isSession, json, longDate, parseItems, requireSignIn,
  sendSession, stripe, summary, toRow, today,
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
      if (typeof b.notes === 'string') meta.notes = b.notes.trim().slice(0, 450);
      if (typeof b.location === 'string') meta.location = b.location.trim().slice(0, 200);
      if (isDate(b.date)) { meta.session_date = b.date; meta.send_on = addDays(b.date, SEND_AFTER_DAYS); }
      if (typeof b.time === 'string' && /^(\d{2}:\d{2})?$/.test(b.time)) meta.session_time = b.time;
      if (isDate(b.deliverBy)) meta.deliver_by = b.deliverBy;
      if (b.miles !== undefined) { const mi = Math.max(0, Math.round(Number(b.miles) * 10) / 10) || 0; meta.miles = mi ? String(mi) : ''; }
      if (b.items !== undefined) {
        // Replace the services: remove the old lines, add the new ones
        const items = parseItems(b.items);
        for (const line of inv.lines.data) {
          const itemId = line.parent?.invoice_item_details?.invoice_item;
          if (itemId) await s.invoiceItems.del(itemId);
        }
        const customerId = typeof inv.customer === 'string' ? inv.customer : inv.customer!.id;
        await addItems(customerId, id, items);
        meta.service = summary(items);
      }
      const date = meta.session_date ?? inv.metadata!.session_date!;
      const where = meta.location ?? inv.metadata?.location ?? '';
      await s.invoices.update(id, { metadata: meta, description: `Session on ${longDate(date)}${where ? `, ${where}` : ''}` });
      break;
    }
    case 'send':
      if (inv.status !== 'draft') throw new HttpError(409, 'This invoice has already gone out.');
      await sendSession(inv);
      break;
    case 'stage':
      if (!['todo', 'editing', 'delivered'].includes(b.stage as string)) throw new HttpError(400, 'Unknown stage.');
      await s.invoices.update(id, { metadata: { stage: b.stage as string, delivered_on: b.stage === 'delivered' ? today() : '' } });
      break;
    case 'deliverBy':
      if (!isDate(b.deliverBy)) throw new HttpError(400, 'Pick a date.');
      await s.invoices.update(id, { metadata: { deliver_by: b.deliverBy } });
      break;
    case 'printed':
      await s.invoices.update(id, { metadata: { printed: b.printed === false ? 'no' : 'yes' } });
      break;
    case 'paid': {
      // Cash or check: finalize if needed (without emailing), then record it as paid outside Stripe
      const open = inv.status === 'draft' ? await s.invoices.finalizeInvoice(id, { auto_advance: false }) : inv;
      if (open.status !== 'open') throw new HttpError(409, `This invoice is ${open.status}.`);
      // Tagged so the income summary counts it as cash or check
      await s.invoices.update(id, { metadata: { paid_by: 'cash_check' } });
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
