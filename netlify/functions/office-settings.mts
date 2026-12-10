/** GET/POST /api/office/settings: travel fee per mile, and the IRS mileage rate per year. */
import { HttpError, handle, json, requireSignIn } from '../lib/office.mts';
import { CATEGORIES, getSettings, saveSettings } from '../lib/store.mts';

export default handle(async (req) => {
  requireSignIn(req);
  if (req.method === 'GET') return json({ settings: await getSettings(), categories: CATEGORIES });
  if (req.method !== 'POST') throw new HttpError(405, 'Not allowed.');
  const b = (await req.json().catch(() => ({}))) as { travelRate?: unknown; mileageRates?: Record<string, unknown> };
  const s = await getSettings();
  if (b.travelRate !== undefined) {
    const r = b.travelRate === '' || b.travelRate === null ? null : Number(b.travelRate);
    if (r !== null && (!Number.isFinite(r) || r < 0 || r > 20)) throw new HttpError(400, 'The travel fee should be a dollar amount per mile, like 0.75.');
    s.travelRate = r || null;
  }
  for (const [y, v] of Object.entries(b.mileageRates ?? {})) {
    const r = Number(v);
    if (!/^20\d\d$/.test(y) || !Number.isFinite(r) || r <= 0 || r > 5) throw new HttpError(400, `Check the mileage rate for ${y} (dollars per mile, like 0.725).`);
    s.mileageRates[y] = r;
  }
  await saveSettings(s);
  return json({ settings: s });
});

export const config = { path: '/api/office/settings' };
