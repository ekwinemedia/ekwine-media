# EKWINE Media website: progress

_Last updated: 2026-12-08, Stage 8 (editing panel)._

## How to preview
1. Open Terminal (or VS Code's terminal) in `Documents/ekwine-media`.
2. Run `npm run dev`.
3. Open http://localhost:4321 in your browser. Stop the preview with Ctrl + C.

## Decisions so far
- **Stack:** Astro static site, Markdown content, Sveltia CMS admin (GitHub sign-in via Netlify), Netlify hosting, domain ekwinemedia.com.
- **Galleries:** Pixieset (client galleries, print and download sales).
- **Booking:** most clients book by phone, so there's a tap-to-call bar on phones. Pixieset Studio Manager is recommended for contracts, invoices, deposits and Google Calendar sync (owner to confirm).
- **Brand:** "EKWINE Media" publicly; "EK White Photo Design LLC" in the footer and legal pages.
- **Fonts:** Spectral (headings), Karla (body, menu, buttons), Pinyon Script (one accent word per spread). All self-hosted in `public/fonts/`. Changed from Bodoni Moda + Jost at your request.
- **Look:** "The Glossy", an equestrian magazine, chosen after the first design felt too AI. The gold diamond divider and the same centered heading on every section are retired.
- **Contrast:** every pairing checked. See the `/styleguide` page. Small event tags use a lighter sage (`#8AA18D`), which gives forest text 5.19:1.
- **Design records:** `PRODUCT.md` (business facts), `DESIGN.md` (the design system: colors, type, components, rules) and `.impeccable/surfaces/` (the design direction).
- **Gold buttons:** gold fill is only for **Book Now**. Every other main button is emerald, or ivory on dark bands.
- **Event status** is worked out from each event's dates when the site is built. Netlify will rebuild the site daily (set up in Stage 9), so events move from Upcoming to Current to Past on their own.

## Done
- [x] **Stage 1, Foundation:** colors and fonts, a single settings file (`src/config/site.ts`), a sticky emerald header with a centered wordmark, Portfolio and Events dropdowns, gold Book Now, a full-screen phone menu, a phone Call / Text / Book bar, the forest footer with gold details, the gold-rule-and-diamond divider, image placeholders, a 404 page, and the style guide with its contrast report.

- [x] **Stage 2, Home page:**
  - hero slideshow (pause button, reduced-motion support) with a forest overlay
  - the "One studio, three crafts" intro
  - a full-width captioned photo plate
  - the emerald events band with show-program cards (swipeable on phones)
  - the shop band, which switches to a "Shop opening soon" sign-up when the shop is off
  - About with the testimonial slider
  - the "Get notified" email sign-up (Netlify Forms until a provider is chosen)
  - content files for events, products and testimonials, all clearly marked as samples
  - Home page text in `src/data/home.json`
  - a design review with every fix applied, and DESIGN.md
- [x] **Stage 3, Events:**
  - `/events` is a ruled show schedule grouped Current / Upcoming / Past, sorted automatically from the dates
  - search by name, plus Year and Location filters
  - each show has its own page at `/events/<file-name>`, e.g. `/events/winter-classic-2026`
  - each show page has the program-style header and one big "View & Purchase Photos" button (it opens Pixieset)
  - each show page also has: the divisions covered, a watermarked preview grid with right-click turned off (the page explains this only discourages copying), a photo-removal note for junior riders, "More shows", and search-engine event data
  - upcoming shows have a "Notify me" email form at the top of their page
  - design review: every fix applied (verdict: ship), and DESIGN.md updated
- [x] **Stage 4, Portfolio:**
  - `/portfolio` shows three full-width panels: Photography, Videography and Design
  - Photography is a balanced contact-sheet grid that keeps every photo uncropped, with filters (Shows, Barn & Brand, Portraits, Sale Horses) and a full-screen viewer (arrows, swipe, keyboard)
  - Videography has a featured player and a film-strip row of videos; paste a YouTube or Vimeo link and it plays, loading only when clicked
  - Design shows each project as a spread with Client, Deliverables and Year
  - right-click saving is turned off on photos and design images, with a note that this only discourages copying
  - each portfolio item is one file in `src/content/portfolio/` (all current ones are samples)
  - design review: every fix applied (verdict: ship), and DESIGN.md updated
- [x] **Stage 5, Services & Booking, Client Galleries, About:**
  - `/booking` leads with an inquiry form styled like a show entry blank, with every field from your brief (it emails you via Netlify Forms). "Rather talk?" sits beside it with Call, Text, email and reply time
  - once you paste your Pixieset Studio Manager form code into **Settings** in the editing panel (`inquiryEmbed`), it replaces the site form automatically; a scheduler link or embed adds a "Pick a time" section
  - services price list (placeholder "From $—" prices), the 5-step "How booking works", and "Where I'll be", built from your upcoming events
  - `/galleries`: an "Open my gallery" button, four steps for after a session, and an FAQ on downloads, gallery expiry and prints
  - `/about`: portrait, story, "How I work", areas served, testimonials
  - page text lives in `src/data/booking.json`, `galleries.json` and `about.json`
  - design review: every fix applied (verdict: ship), and DESIGN.md updated
- [x] **Home redesign, "The Glossy":**
  - a magazine masthead (very wide EKWINE, menu below); on scroll it shrinks to a slim emerald bar
  - a full-width cover photo slideshow with magazine cover lines; on phones, the photo sits on top and the lines sit below it
  - "In this issue": hover a department and its photo swaps in beside the list
  - a ribbon of your photos drifting slowly across the page (it pauses on hover or with its pause button); add or swap photos as `ribbon-1.jpg` to `ribbon-8.jpg`
  - the cover's green gradient runs across the whole photo, and the dash under each slide fills as it plays
  - Photo galleries: each show is a magazine cover you can drag or arrow through. The season line (e.g. "Winter 2026–27") comes from your next show
  - a feature spread with a gently moving photo, then the shop, a pull quote and the sign-up
  - your logo everywhere: the full logo at the top, the name in the phone header and scroll bar, the stacked logo in the footer, the horse on each show cover, and the E monogram as the browser-tab icon. Logo files and how to update them: `brand-source/README.md`
  - your own photos throughout. To change one, drop a JPG named after its slot into `src/assets/photos/` (see the README there)
  - motion is elegant and subtle, and turns off for visitors who ask their device for reduced motion
  - design review: every fix applied, and DESIGN.md rewritten for the new look
- [x] **The magazine look on every page:**
  - each page opens with one of your photos under the full green gradient (Portfolio overview opens on ivory, then a big photo for each craft)
  - each show page opens as a magazine cover of its own photo, with the gallery button on top; "More shows" uses the same covers as Home
  - the show list uses your show photos instead of grey boxes
  - Booking, Client Galleries and About have their own mix of headings, and every page ends on a photo band to book or call
  - the old diamond divider and the identical fade-in are gone from the whole site
  - the slot each page's photo comes from is in `src/assets/photos/README.md`

- [x] **Stage 6, Shop:**
  - `/shop` opens on your photo, then shows every product in one grid. Collection buttons (All, Prints, Digital Downloads, Design, Apparel) filter it, and links like `/shop#prints` open on that collection
  - each product has its own page, e.g. `/shop/fine-art-print`: a large photo, the price and description, and the Shopify buy button once you add it. Until then it says "Coming soon" with an "Email me when it's ready" form
  - "Good to know" notes on checkout, show photos and session prints, then a "Hear about new prints first" sign-up
  - **On/off switch:** **Settings → Shop** in the editing panel (`shopEnabled`). Off hides Shop from the menu, footer and Home, builds no product pages, and turns `/shop` into an "opening soon" sign-up hidden from search engines
  - shop page text lives in `src/data/shop.json`; product photos are `product-<file-name>.jpg` in `src/assets/photos/`

- [x] **Stage 7, Legal pages, search engines, accessibility, image protection:**
  - **Policy pages:** `/legal/privacy`, `/legal/terms` and `/legal/image-use`, linked from the footer. They are plain-language **templates**: fill in the parts in [square brackets] and have them checked, ideally by a lawyer. Until you set `draft: false` in each file (`src/content/legal/`), the page shows a "Template, not yet reviewed" notice and search engines skip it
  - **Search engines:** a sitemap (`/sitemap.xml`) and `robots.txt`, both built automatically. Sample events and products, draft policies, thank-you pages and the style guide are left out. Home tells Google your business name, logo and links; your phone, email and region are added once they're real
  - **Share picture:** `public/og-default.jpg`, your cover photo with the logo, shown when a page is shared. Show and product pages use their own photo. To remake it: `node brand-source/make-og.mjs`
  - **Analytics:** Google Analytics turns on when you paste a GA4 ID into **Settings → Google Analytics** in the editing panel. If you do, keep the analytics sentence in the Privacy Policy
  - **Redirects:** `public/_redirects` is ready for your old Pixieset page addresses, with examples
  - **Accessibility:** an automated WCAG 2.2 AA check of every kind of page, on computer and phone sizes. All pass. The one fix: the photo ribbon can now be reached and scrolled by keyboard
  - **Image protection:** show previews are low-resolution and watermarked, right-click and drag are off on previews and portfolio photos, and the Image Use page explains the rules. These discourage copying but can't fully prevent it

- [x] **Stage 8, Editing panel and guides:**
  - an editing panel at `/admin` (Sveltia CMS) with sections for Shows, Shop products, the three Portfolio sections, Testimonials, Policies, Page text, Site photos and Settings. Every field has a hint
  - before launch you can use it on this computer: run `npm run dev`, open http://localhost:4321/admin/index.html in Chrome or Edge, choose **Work with Local Repository** and pick the project folder. After launch you'll sign in with GitHub at ekwinemedia.com/admin
  - your contact details, links and switches moved into `src/data/settings.json`, so the panel can edit them; the big page photos are chosen in `src/data/photos.json` (**Site photos**)
  - photos uploaded in the panel go to `src/assets/uploads/`
  - **[EDITING-GUIDE.md](EDITING-GUIDE.md)**: the plain-language guide to adding shows, posting galleries, selling products and changing photos. `README.md` is the technical overview

## Next
- [ ] Stage 9: Going live (GitHub, Netlify, DNS). Prepared: **[LAUNCH.md](LAUNCH.md)** has the step-by-step for GoDaddy + Zoho; `netlify.toml` (build settings) and the daily rebuild (`.github/workflows/daily-rebuild.yml`) are in place. Domain is at GoDaddy and stays there; only the website A and `www` records change, and the Zoho email records stay as they are
- [x] **Launch checklist pass** (Dec 8):
  - **Above the fold:** desktop cover has "Book a Session"; on phones the gold Book Now in the call bar is on screen from the start (the cover's own button is hidden there because it would sit behind the bar)
  - **Sticky phone bar:** Call · Text · Book Now (already built)
  - **Breadcrumbs** on portfolio sections, case studies, shows, products and policies, with Google's BreadcrumbList data
  - **Case studies:** new section on the Portfolio page plus a page each (brief, approach, result). Two marked samples; add real ones under **Portfolio: Case studies**
  - **FAQs:** five on Services & Booking (one bracket to fill in: travel area), plus the six on Client Galleries; both marked up for Google
  - **404 page:** now lists show photos, private gallery, portfolio, booking (and shop when open)
  - **Thank-you pages:** /inquiry-sent after an inquiry, /thanks after sign-ups (already built); both record a Google Analytics event
  - **Titles and descriptions:** every page has its own; Home now has its own description
  - **Share images:** each page shares its own photo, cropped to 1200 × 630 (Home and policies use the branded image)
  - **Photo descriptions:** every meaningful photo is described; decorative copies are deliberately blank. New **Site photos → Photo descriptions**
  - **robots.txt and sitemap** (already built; case studies added to the sitemap)
  - **Privacy Policy** (already built; draft until reviewed)
  - **Google Analytics:** ready; switches on when you paste a GA4 ID in Settings (see EDITING-GUIDE.md)
  - **Speed:** Lighthouse on phone 96–100 performance, 100 accessibility, best practices and SEO on public pages. Styles are now inlined into each page, and smaller photo sizes are offered to phones
  - **Links:** no broken links (`npm run check-links`)
- [x] **Link check:** every link, image and #jump link on all 27 pages checked (`npm run check-links`). Fixed: shop collection links from product pages (now `/shop/#prints` etc., and they also work when the shop is already open); bare instagram.com / facebook.com links are hidden until real profile links are entered. Still to do by you: a real phone number (Call and Text links use the 555 placeholder), and click the Pixieset link once (it blocks automated checks)

## How to add an event by hand (the editing panel does this for you; see EDITING-GUIDE.md)
1. Copy a file in `src/content/events/` and rename it, e.g. `spring-classic-2027.md`. The file name becomes the web address.
2. Change the name, the dates (YYYY-MM-DD), the location and the gallery link (leave `galleryUrl: ''` until the gallery is live).
3. Delete the `sample: true` line. Delete the sample event files when you no longer need them.

## How to add a product by hand (the editing panel does this for you; see EDITING-GUIDE.md)
1. Copy a file in `src/content/products/` and rename it, e.g. `winter-print.md`. The file name becomes the web address (`/shop/winter-print`).
2. Change the name, collection (Prints, Digital Downloads, Design or Apparel), price, `priceNote` (e.g. `from`, or `''`) and description. Anything you write below the second `---` appears on the product page as extra details (sizes, materials, delivery).
3. Add its photo as `src/assets/photos/product-winter-print.jpg`, and describe it in `imageAlt`.
4. Delete the `sample: true` line.
5. When it's ready to sell: in Shopify, make a **Buy Button** for the product, copy its code, paste it between the quotes of `buyButton`, and change `status` to `available`.

## Needed from you (any time before launch)
- [ ] Service region / area served
- [x] Phone number: (330) 805-0049. Email: ella@ekwinemedia.com
- [ ] Instagram / Facebook / YouTube / Vimeo links
- [ ] Confirm Pixieset Studio Manager for booking, contracts and invoices
- [ ] Email sign-up provider (Flodesk or MailerLite suggested)
- [x] Logo files
- [ ] Optional: an SVG or 2000px+ version of the logo, for extra-sharp screens (the current files are 640px)
- [ ] A design sample (logo, barn branding) for the Design spot on Home
- [ ] Product photos for the barn brand kit and the cap
- [ ] Your real products and prices, and a Shopify account when you are ready to sell (Buy Button sales channel)
- [ ] A photo of you with a horse for the Home feature spread (a horse portrait stands in for now)
- [ ] Portfolio images, headshot and bio
- [ ] Testimonials and published-work credits (real ones only)
- [ ] Old Pixieset page addresses to redirect
- [ ] Your real show list (name, dates, venue, organizer, Pixieset gallery link, divisions) and cover or preview photos
- [ ] Starting prices for each service (`src/data/booking.json`)
- [ ] How quickly you reply to inquiries (**Settings** in the editing panel)
- [ ] How many days client galleries stay online (`src/data/galleries.json`)
- [ ] Your About story in your own words (`src/data/about.json`)
- [x] GitHub username: ekwinemedia (editing panel points to ekwinemedia/ekwine-media)
- [ ] Netlify account (Stage 9, see LAUNCH.md)
- [ ] Fill in and review the three policy pages, then set `draft: false` (see Stage 7)
- [ ] Optional: a Google Analytics GA4 ID (how-to in EDITING-GUIDE.md)
- [ ] Real case studies (two or three projects: brief, approach, result, ideally a client quote)
- [ ] How far you travel for sessions (first answer under "Good to know" on Services & Booking)
