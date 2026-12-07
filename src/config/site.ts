/**
 * EKWINE MEDIA — SITE SETTINGS
 * ---------------------------------------------------------------
 * This is the ONE file that holds your business details, links,
 * embed codes and on/off switches. Change a value, save, and the
 * whole site updates.
 *
 * Anything marked TODO is a placeholder waiting for your real info.
 * Text goes between the quotes. Keep the commas at the ends of lines.
 */

export const site = {
  // ── Brand ────────────────────────────────────────────────────
  name: 'EKWINE Media',
  legalName: 'EK White Photo Design LLC',
  tagline: 'Equine photography, film & design',
  url: 'https://ekwinemedia.com',

  // ── Contact ──────────────────────────────────────────────────
  email: 'hello@ekwinemedia.com', // TODO: confirm your email address
  phone: '+15555550123', // TODO: digits only, with +1 in front (used for tap-to-call)
  phoneDisplay: '(555) 555-0123', // TODO: how the number should look on the page
  replyTime: '[time]', // TODO: how quickly you reply, e.g. 'one business day' (shown on Services & Booking)
  textEnabled: true, // true = show a "Text" button next to "Call" on phones
  region: 'Your Region', // TODO: e.g. "Ocala, Florida & the Southeast"
  serviceArea: ['Your home base', 'Travel by request'], // TODO: areas you serve

  // ── Social links (leave '' to hide one) ──────────────────────
  social: {
    instagram: 'https://instagram.com/', // TODO
    facebook: 'https://facebook.com/', // TODO
    youtube: '', // TODO (optional)
    vimeo: '', // TODO (optional)
  },

  // ── Client galleries (Pixieset) ──────────────────────────────
  galleries: {
    // Your public gallery home, e.g. https://galleries.ekwinemedia.com
    url: 'https://ekwhitephotodesignllc.mypixieset.com',
    // Where "Client Login" goes. Usually the same as above.
    loginUrl: 'https://ekwhitephotodesignllc.mypixieset.com',
  },

  // ── Image protection (public preview photos) ────────────────
  // A light text watermark over preview images, and right-click/drag turned off.
  // This only discourages copying; it can't fully prevent it.
  protection: {
    watermark: true,
    watermarkText: '© EKWINE Media',
    watermarkPortfolio: false, // true = also watermark portfolio photos
  },

  // ── Booking, contracts & invoices (Pixieset Studio Manager) ──
  booking: {
    provider: 'Pixieset Studio Manager',
    // Paste the link to your Studio Manager contact/inquiry form:
    inquiryUrl: '', // TODO
    // Paste the embed code Studio Manager gives you for the form:
    inquiryEmbed: '', // TODO
    // Optional: a session scheduler link or embed code
    schedulerUrl: '', // TODO (optional)
    schedulerEmbed: '', // TODO (optional)
  },

  // ── Email sign-up ────────────────────────────────────────────
  newsletter: {
    provider: '', // TODO: e.g. 'Flodesk' or 'MailerLite'
    embed: '', // TODO: paste the sign-up form embed code
  },

  // ── Shop (Shopify Buy Buttons) ───────────────────────────────
  shop: {
    // false = the shop, its menu item and the home page shop section are hidden
    shopEnabled: true,
    shopifyDomain: '', // TODO later: e.g. 'ekwine-media.myshopify.com'
    storefrontAccessToken: '', // TODO later: from the Buy Button channel
  },

  // ── Analytics ────────────────────────────────────────────────
  analytics: {
    ga4Id: '', // TODO (optional): e.g. 'G-XXXXXXXXXX'
  },
} as const;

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
