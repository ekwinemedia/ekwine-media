# EKWINE Media website: progress

_Last updated: 2026-12-07, end of Stage 1._

## How to preview
1. Open Terminal (or VS Code's terminal) in `Documents/ekwine-media`.
2. Run `npm run dev`.
3. Open http://localhost:4321 in your browser. Stop the preview with Ctrl + C.

## Decisions so far
- **Stack:** Astro static site, Markdown content, Sveltia CMS admin (GitHub sign-in via Netlify), Netlify hosting, domain ekwinemedia.com.
- **Galleries:** Pixieset (client galleries, print and download sales).
- **Booking:** most clients book by phone, so there's a tap-to-call bar on phones. Pixieset Studio Manager is recommended for contracts, invoices, deposits and Google Calendar sync (owner to confirm).
- **Brand:** "EKWINE Media" publicly; "EK White Photo Design LLC" in the footer and legal pages.
- **Fonts:** Bodoni Moda (headings, spaced capitals), Pinyon Script (one accent word per section), Jost (body, menu, buttons). All self-hosted in `public/fonts/`.
- **Contrast:** every pairing checked. See the `/styleguide` page. Small event tags use a lighter sage (`#8AA18D`), which gives forest text 5.19:1.
- **Design records:** `PRODUCT.md` (business facts) and `.impeccable/surfaces/` (design direction). DESIGN.md gets written after the Home page.

## Done
- [x] **Stage 1, Foundation:** colors and fonts, a single settings file (`src/config/site.ts`), a sticky emerald header with a centered wordmark, Portfolio and Events dropdowns, gold Book Now, a full-screen phone menu, a phone Call / Text / Book bar, the forest footer with gold details, the gold-rule-and-diamond divider, image placeholders, a 404 page, and the style guide with its contrast report.

## Next
- [ ] **Stage 2, Home page:** hero slideshow, the three-panel intro, the events band, the shop band, About and testimonials, email sign-up. Then a finish review and DESIGN.md.
- [ ] Stage 3: Events (content, filters, event pages)
- [ ] Stage 4: Portfolio (grids, lightbox, video, design mockups)
- [ ] Stage 5: Services & Booking, Client Galleries, About
- [ ] Stage 6: Shop with the on/off switch
- [ ] Stage 7: Legal pages, SEO, accessibility and image protection
- [ ] Stage 8: Editing panel and README guides
- [ ] Stage 9: Going live (GitHub, Netlify, DNS)

## Needed from you (any time before launch)
- [ ] Service region / area served
- [ ] Phone number and email for the site
- [ ] Instagram / Facebook / YouTube / Vimeo links
- [ ] Confirm Pixieset Studio Manager for booking, contracts and invoices
- [ ] Email sign-up provider (Flodesk or MailerLite suggested)
- [ ] Logo files (a text wordmark is used until then)
- [ ] Hero photos or video, portfolio images, headshot and bio
- [ ] Testimonials and published-work credits (real ones only)
- [ ] Old Pixieset page addresses to redirect
- [ ] GitHub account (Stage 9)
