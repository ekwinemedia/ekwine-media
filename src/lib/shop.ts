/** Small helpers shared by the shop pages and product cards. */
import type { CollectionEntry } from 'astro:content';

export type Product = CollectionEntry<'products'>;

/** The order collections appear in on /shop. */
export const collectionOrder = ['Prints', 'Digital Downloads', 'Design', 'Apparel'] as const;

/** "prints", "digital-downloads": used for the jump links on /shop. */
export const collectionSlug = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** True once a product is marked available and has its Shopify buy button code. */
export const isLive = (p: Product) => p.data.status === 'available' && p.data.buyButton.trim() !== '';

/** "from $85", or a plain note for sample products. */
export const priceLabel = (p: Product) =>
  p.data.sample
    ? 'Sample item · price to come'
    : `${p.data.priceNote ? p.data.priceNote + ' ' : ''}$${p.data.price.toLocaleString('en-US')}`;

export const byOrder = (a: Product, b: Product) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name);
