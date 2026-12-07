import type { CollectionEntry } from 'astro:content';

export type Ev = CollectionEntry<'events'>;
export type Status = 'upcoming' | 'current' | 'past';

const day = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

/** Status from the entry, or worked out from today's date. */
export function statusOf(e: Ev, now = new Date()): Status {
  if (e.data.status) return e.data.status;
  const today = day(now);
  const start = day(e.data.start);
  const end = day(e.data.end ?? e.data.start);
  if (today < start) return 'upcoming';
  if (today > end) return 'past';
  return 'current';
}

export const tagFor: Record<Status, string> = {
  upcoming: 'Coming Soon',
  current: 'Photos Live',
  past: 'Archived',
};

/** Past events with a live gallery still read "Photos Live". */
export function tagOf(e: Ev, now = new Date()) {
  const s = statusOf(e, now);
  if (s === 'past' && e.data.galleryUrl) return 'Photos Live';
  return tagFor[s];
}

/** Current first, then upcoming (soonest first), then past (newest first). */
export function sortForHome(list: Ev[], now = new Date()) {
  const rank: Record<Status, number> = { current: 0, upcoming: 1, past: 2 };
  return [...list].sort((a, b) => {
    const ra = rank[statusOf(a, now)];
    const rb = rank[statusOf(b, now)];
    if (ra !== rb) return ra - rb;
    const diff = a.data.start.getTime() - b.data.start.getTime();
    return ra === 2 ? -diff : diff;
  });
}

const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  d.toLocaleDateString('en-US', { timeZone: 'UTC', ...opts });

/** "March 4–8, 2027", "Feb 27 – Mar 2, 2027", or "April 3, 2027" */
export function dateRange(start: Date, end?: Date) {
  if (!end || day(end) === day(start)) return fmt(start, { month: 'long', day: 'numeric', year: 'numeric' });
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const sameMonth = sameYear && start.getUTCMonth() === end.getUTCMonth();
  if (sameMonth) return `${fmt(start, { month: 'long', day: 'numeric' })}–${fmt(end, { day: 'numeric' })}, ${end.getUTCFullYear()}`;
  if (sameYear) return `${fmt(start, { month: 'short', day: 'numeric' })} – ${fmt(end, { month: 'short', day: 'numeric' })}, ${end.getUTCFullYear()}`;
  return `${fmt(start, { month: 'short', day: 'numeric', year: 'numeric' })} – ${fmt(end, { month: 'short', day: 'numeric', year: 'numeric' })}`;
}
