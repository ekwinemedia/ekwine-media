/**
 * The contact list's non-client entries (clients themselves live in Stripe).
 * GET  /api/office/contacts → { contacts, categories, clientBarns }
 * POST { action: 'save', id?, category, name, person, phone, email, address, website, notes } → { contact }
 *      { action: 'remove', id }
 */
import { HttpError, handle, json, requireSignIn, today } from '../lib/office.mts';
import { CONTACT_CATEGORIES, type Contact, clientBarns, getContacts, newId, saveContacts } from '../lib/store.mts';

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const byName = (a: Contact, b: Contact) => a.name.localeCompare(b.name);

export default handle(async (req) => {
  requireSignIn(req);
  if (req.method === 'GET') {
    const [contacts, barns] = await Promise.all([getContacts(), clientBarns().catch(() => ({}))]);
    return json({ contacts: contacts.sort(byName), categories: CONTACT_CATEGORIES, clientBarns: barns });
  }
  if (req.method !== 'POST') throw new HttpError(405, 'Not allowed.');

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const list = await getContacts();

  if (b.action === 'remove') {
    const i = list.findIndex((c) => c.id === b.id);
    if (i < 0) throw new HttpError(404, 'That contact is gone.');
    list.splice(i, 1);
    await saveContacts(list);
    return json({ ok: true });
  }
  if (b.action !== 'save') throw new HttpError(400, 'Unknown action.');

  const name = text(b.name, 120);
  if (!name) throw new HttpError(400, 'Add a name.');
  const category = (CONTACT_CATEGORIES as readonly string[]).includes(b.category as string) ? (b.category as string) : 'Other';
  let website = text(b.website, 200);
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  const fields = {
    category, name,
    person: text(b.person, 120), phone: text(b.phone, 40), email: text(b.email, 200).toLowerCase(),
    address: text(b.address, 250), website, notes: text(b.notes, 2000), updated: today(),
  };
  let contact: Contact;
  const i = typeof b.id === 'string' ? list.findIndex((c) => c.id === b.id) : -1;
  if (i >= 0) contact = list[i] = { ...list[i], ...fields };
  else {
    if (list.length >= 2000) throw new HttpError(400, 'The contact list is full (2,000).');
    contact = { id: newId(), ...fields };
    list.push(contact);
  }
  await saveContacts(list);
  return json({ contact });
});

export const config = { path: '/api/office/contacts' };
