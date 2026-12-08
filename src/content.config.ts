/**
 * Content types. Each folder in src/content holds one kind of entry.
 * The admin panel (Stage 8) edits these same files.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      start: z.coerce.date(),
      end: z.coerce.date().optional(),
      location: z.string(),
      organizer: z.string().optional(),
      // Leave blank and the site works it out from the dates.
      status: z.enum(['upcoming', 'current', 'past']).optional(),
      cover: image().optional(),
      coverAlt: z.string().default(''),
      summary: z.string().default(''),
      galleryUrl: z.string().url().or(z.literal('')).default(''),
      official: z.boolean().default(false),
      divisions: z.array(z.string()).default([]),
      // Web-size preview photos (about 2000px max). Full galleries live on Pixieset.
      previews: z.array(image()).default([]),
      sample: z.boolean().default(false),
    }),
});

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      collection: z.enum(['Prints', 'Digital Downloads', 'Design', 'Apparel']),
      price: z.number().nonnegative(),
      priceNote: z.string().default(''), // e.g. "from"
      image: image().optional(),
      imageAlt: z.string().default(''),
      description: z.string().default(''),
      status: z.enum(['coming-soon', 'available']).default('coming-soon'),
      buyButton: z.string().default(''), // paste the Shopify Buy Button code here later
      featured: z.boolean().default(false),
      order: z.number().default(100),
      sample: z.boolean().default(false),
    }),
});

const testimonials = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/testimonials' }),
  schema: z.object({
    quote: z.string(),
    name: z.string(),
    detail: z.string().default(''), // e.g. "Hunter rider, Ocala" or "Barn owner"
    order: z.number().default(100),
    sample: z.boolean().default(false),
  }),
});

const portfolio = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/portfolio' }),
  schema: ({ image }) =>
    z.object({
      kind: z.enum(['photography', 'videography', 'design']),
      title: z.string(),
      image: image().optional(), // photo, video poster frame, or design mockup
      alt: z.string().default(''),
      caption: z.string().default(''),
      tags: z.array(z.string()).default([]), // e.g. Shows, Portraits, Sale Horses, Barn & Brand
      // Videography: paste a YouTube or Vimeo link
      videoUrl: z.string().default(''),
      duration: z.string().default(''), // e.g. "1:42"
      // Design: the specification rows
      client: z.string().default(''),
      deliverables: z.array(z.string()).default([]),
      year: z.number().optional(),
      featured: z.boolean().default(false),
      order: z.number().default(100),
      // Only used for placeholders: the shape of the missing image (width / height)
      ratio: z.number().default(1.5),
      sample: z.boolean().default(false),
    }),
});

// Case studies at /portfolio/case-studies/<file name>: one project told
// as brief, approach and result. Real projects only; samples are marked.
const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      client: z.string(), // a description is fine, e.g. "A hunter/jumper sales barn"
      services: z.array(z.enum(['Photography', 'Videography', 'Design'])).default([]),
      cover: image().optional(),
      coverAlt: z.string().default(''),
      photo: z.string().default(''), // a site photo slot, used when there's no cover
      summary: z.string(),
      brief: z.string(),
      approach: z.string(),
      result: z.string(),
      quote: z.string().default(''),
      quoteBy: z.string().default(''),
      year: z.number().optional(),
      order: z.number().default(100),
      sample: z.boolean().default(false),
    }),
});

// Policy pages at /legal/<file name>. `draft: true` shows a review notice
// and hides the page from search engines until you've had it checked.
const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    updated: z.coerce.date(),
    order: z.number().default(100),
    draft: z.boolean().default(true),
  }),
});

export const collections = { events, products, testimonials, portfolio, cases, legal };
