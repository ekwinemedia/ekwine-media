/**
 * The sitemap search engines read (ekwinemedia.com/sitemap.xml).
 * Built automatically: new events, products, case studies and policy pages appear here
 * on the next build. Sample entries, draft policies and private pages
 * (thank-you pages, the style guide) are left out.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site, showShop } from '../config/site';

export const GET: APIRoute = async () => {
  const pages = ['/', '/portfolio', '/portfolio/photography', '/portfolio/videography', '/portfolio/design', '/events', '/booking', '/galleries', '/about'];
  if (showShop) pages.push('/shop');

  const events = (await getCollection('events', (e) => !e.data.sample)).map((e) => `/events/${e.id}`);
  const products = showShop ? (await getCollection('products', (p) => !p.data.sample)).map((p) => `/shop/${p.id}`) : [];
  const cases = (await getCollection('cases', (c) => !c.data.sample)).map((c) => `/portfolio/case-studies/${c.id}`);
  const legal = (await getCollection('legal', (l) => !l.data.draft)).map((l) => `/legal/${l.id}`);

  const urls = [...pages, ...events, ...products, ...cases, ...legal]
    .map((path) => `  <url><loc>${new URL(path === '/' ? '/' : `${path}/`, site.url).href}</loc></url>`)
    .join('\n');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
