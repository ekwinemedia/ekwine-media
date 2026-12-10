/**
 * Netlify runs this on every form submission that passed its spam check.
 * Booking-form inquiries are saved for the Office's Inquiries tab.
 */
import { connectLambda } from '@netlify/blobs';
import { store } from '../lib/store.mts';

type Event = { body: string; blobs?: string; headers: Record<string, string> };

export const handler = async (event: Event) => {
  connectLambda(event as Parameters<typeof connectLambda>[0]);
  const { payload } = JSON.parse(event.body || '{}');
  if (payload?.form_name !== 'inquiry') return { statusCode: 200, body: 'ignored' };
  const d = payload.data ?? {};
  const v = (k: string, max = 300) => (typeof d[k] === 'string' ? d[k].trim().slice(0, max) : typeof d[k] === 'number' ? String(d[k]) : '');
  const id = String(payload.id ?? Date.now()).replace(/[^\w-]/g, '').slice(0, 40);
  const created = payload.created_at ? new Date(payload.created_at).toISOString() : new Date().toISOString();
  await store().setJSON(`inquiry/${id}`, {
    id, created, status: 'new', updated: created.slice(0, 10),
    name: v('name', 120), email: v('email', 200), phone: v('phone', 40), service: v('service', 120),
    when: v('event-or-date', 200), location: v('location', 200), horses: v('horses', 20), budget: v('budget', 60),
    found: v('found', 60), message: v('message', 3000),
  });
  return { statusCode: 200, body: 'saved' };
};
