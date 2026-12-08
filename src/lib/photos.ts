/**
 * Your photos live in src/assets/photos/. Name a file after the slot it fills
 * (for example hero-1.jpg, feature.jpg, craft-design.jpg) and it appears
 * automatically. Until a file exists, a labelled stand-in shows instead.
 */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);

const byName = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(files)) {
  const base = path.split('/').pop()!.replace(/\.[^.]+$/, '').toLowerCase();
  byName.set(base, mod.default);
}

export function photo(name: string): ImageMetadata | undefined {
  return byName.get(name.toLowerCase());
}
