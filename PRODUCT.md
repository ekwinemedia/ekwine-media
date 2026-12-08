# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (static output), content in Markdown content collections, Sveltia CMS admin panel with GitHub sign-in via Netlify OAuth, hosted on Netlify from a GitHub repository, domain ekwinemedia.com. Proposed by Claude, approved by the owner.

## Users

- **Primary: barns, trainers and equine brands** hiring EKWINE for design and media work (logos, barn branding, show ads, brand photography/video). They evaluate portfolio quality and whether one studio can carry their identity across photo, video and design.
- **Primary: horse owners booking private sessions** (portraits, sale-horse photos/video at the barn). Most book by phone call after finding the site; many browse on phones.
- **Secondary: riders and parents at horse shows** looking for event galleries, often on a phone at the show grounds, wanting to find "their show" and buy photos quickly.

## Product Purpose

The marketing and booking home for EKWINE Media (legal entity EK White Photo Design LLC), replacing a Pixieset-hosted site. It shows the portfolio, lists show coverage and links to purchase galleries, explains services and gets visitors to call or inquire, and will host a shop. Success: more booked sessions and design clients, and show visitors reaching the right purchase gallery in a few taps.

## Positioning

One equine specialist covering photography, videography and design, so a barn or brand gets a consistent identity across all three. The owner rides and knows horses, which shows in the moments chosen, and edits in an artistic, editorial style rather than standard show-photo output.

## Operating Context

- Bookings mostly start with a **phone call**; the site must make calling/texting effortless on mobile, with an inquiry form as a secondary route.
- Client galleries, print/download sales and (proposed) Pixieset Studio Manager for contracts, invoices and deposits live on Pixieset, linked from the site (galleries.ekwinemedia.com planned).
- Shop: Shopify Buy Buttons later; until then products show Coming Soon. A `shopEnabled` switch hides the shop entirely.
- Owner is not a developer and edits content through the admin panel.

## Capabilities and Constraints

- No card data or payment handling on the site; payments live in Pixieset/Shopify.
- Video is embedded from Vimeo/YouTube, never self-hosted.
- All business details live in one settings file (`src/data/settings.json`), edited through the panel at `/admin`.
- Undecided: service region (placeholder until provided), email sign-up provider, shop collections (default: Prints, Digital Downloads, Design, Apparel), final logo (text wordmark until supplied).

## Brand Commitments

- Name: **EKWINE Media** as the public brand; "EK White Photo Design LLC" appears in the footer and legal pages.
- Character requested by owner: unique, creative, professional, upscale, timeless, very easy to navigate.
- Binding palette and fonts are specified in the owner's brief (see DESIGN.md): Ivory, Forest, Emerald, Sage, Antique Gold; Spectral for headings and display, Karla for body, menu and buttons (owner's choice, December 2026), plus one Pinyon Script accent. Since December 2026 the look is an equestrian glossy magazine (owner's choice, "The Glossy"): the gold rule-with-diamond divider and the identical centered-heading pattern on every section were rejected by the owner and must not return. Film-strip video row stays.
- References for structure only (no copying): shop-saddlethreads.com, nationalhorseman.com, theeqguide.com (menu ideas only).

## Evidence on Hand

- Owner has real client testimonials and published work (magazines/ads/campaigns), not yet supplied. Until supplied, use clearly labelled placeholders; never invent quotes, client names, publications or show credits.
- Current images live on the Pixieset site; no image files in the repo yet.

## Product Principles

1. The work leads: imagery and portfolio carry the site; interface recedes.
2. A phone call is the main conversion: make it one tap from anywhere.
3. One studio, three crafts: always present photo, video and design as one coherent offer.
4. Owner can maintain it alone: every recurring update is content, not code.
5. Honest by default: no fabricated proof; placeholders are visibly placeholders.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast on every pairing, keyboard navigation, visible focus, reduced-motion support for the slideshow. Many visitors use phones outdoors at shows, so readable sizes and generous tap targets matter. Public galleries include a photo-removal request note (junior riders).
