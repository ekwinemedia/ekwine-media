/**
 * Photo slots (hero-1, feature, ribbon-3 ...). Which file fills each slot is
 * set in src/data/photos.json, which the editing panel edits under
 * "Site photos". A slot without an entry there falls back to a file named
 * after it in src/assets/photos/ (e.g. hero-1.jpg). Until either exists, a
 * labelled stand-in shows instead.
 */
import type { ImageMetadata } from 'astro';
import chosen from '../data/photos.json';
import home from '../data/home.json';
import alts from '../data/photo-alts.json';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);

// "../assets/photos/hero-1.jpg" -> "assets/photos/hero-1.jpg"
const key = (path: string) => path.slice(path.indexOf('assets/'));
const byPath = new Map<string, ImageMetadata>();
const byName = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(files)) {
  byPath.set(key(path), mod.default);
  if (path.startsWith('../assets/photos/')) {
    byName.set(path.split('/').pop()!.replace(/\.[^.]+$/, '').toLowerCase(), mod.default);
  }
}

export function photo(name: string): ImageMetadata | undefined {
  const picked = (chosen as Record<string, string>)[name];
  if (picked) {
    const img = byPath.get(key(picked));
    if (img) return img;
  }
  return byName.get(name.toLowerCase());
}

/**
 * The description (alt text) for a photo slot, used wherever the slot
 * appears as a real picture (e.g. the big photo at the top of a page).
 * Home's cover, strip and feature photos are described in Page text → Home;
 * the rest in src/data/photo-alts.json (Site photos → Photo descriptions).
 */

const described = new Map<string, string>(Object.entries(alts as Record<string, string>));
for (const s of home.cover.slides) if (s.alt) described.set(s.name, s.alt);
for (const s of home.ribbon.photos) if (s.alt) described.set(s.name, s.alt);
if (home.feature.alt) described.set(home.feature.photo ?? 'feature', home.feature.alt);

export function photoAlt(name?: string): string {
  return (name && described.get(name)) || '';
}
