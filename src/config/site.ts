/**
 * Site settings. The values you'll change (contact details, links,
 * embed codes, on/off switches) live in src/data/settings.json, which the
 * editing panel at /admin edits under "Settings". This file adds the fixed
 * brand details and the menus.
 */
import settings from '../data/settings.json';

const s = settings;

/** A social link only counts once it points at a profile (e.g.
 *  instagram.com/ekwinemedia), not the bare site, so unfinished links
 *  never show as icons. */
const isProfile = (url: string) => {
  try { return new URL(url).pathname.replace(/\/+$/, '').length > 0; } catch { return false; }
};
const social = Object.fromEntries(
  Object.entries(s.social).map(([k, url]) => [k, isProfile(url) ? url : '']),
) as typeof s.social;

export const site = {
  // ── Brand (fixed) ────────────────────────────────────────────
  name: 'EKWINE Media',
  legalName: 'EK White Photo Design LLC',
  tagline: 'Equine photography, film & design',
  url: 'https://ekwinemedia.com',

  // ── From settings.json ──────────────────────────────────────
  ...s.contact,
  social,
  galleries: s.galleries,
  protection: s.protection,
  booking: { provider: 'Pixieset Studio Manager', ...s.booking },
  newsletter: s.newsletter,
  shop: s.shop,
  analytics: s.analytics,
};

/** Main menu. "Shop" hides itself automatically when shopEnabled is false. */
export const nav = {
  left: [
    {
      label: 'Portfolio',
      href: '/portfolio',
      children: [
        { label: 'Photography', href: '/portfolio/photography' },
        { label: 'Videography', href: '/portfolio/videography' },
        { label: 'Design', href: '/portfolio/design' },
      ],
    },
    {
      label: 'Events',
      href: '/events',
      children: [
        { label: 'Upcoming', href: '/events#upcoming' },
        { label: 'Current', href: '/events#current' },
        { label: 'Past', href: '/events#past' },
      ],
    },
    { label: 'Shop', href: '/shop', shop: true },
  ],
  right: [
    { label: 'About', href: '/about' },
    { label: 'Client Login', href: site.galleries.loginUrl, external: true },
  ],
  cta: { label: 'Book Now', href: '/booking' },
};

export const footerLinks = {
  explore: [
    { label: 'Photography', href: '/portfolio/photography' },
    { label: 'Videography', href: '/portfolio/videography' },
    { label: 'Design', href: '/portfolio/design' },
    { label: 'Events', href: '/events' },
    { label: 'Shop', href: '/shop', shop: true },
    { label: 'About', href: '/about' },
  ],
  clients: [
    { label: 'Services & Booking', href: '/booking' },
    { label: 'Client Galleries', href: '/galleries' },
    { label: 'Client Login', href: site.galleries.loginUrl, external: true },
  ],
  policies: [
    { label: 'Privacy Policy', href: '/legal/privacy' },
    { label: 'Terms of Sale', href: '/legal/terms' },
    { label: 'Image Use & Copyright', href: '/legal/image-use' },
  ],
};

export const showShop = site.shop.shopEnabled;
