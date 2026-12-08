# Editing your website

This is the everyday guide to keeping the EKWINE Media site up to date. You don't need to touch any code.

## Opening the editing panel

**Once the site is live:** go to **ekwinemedia.com/admin** and choose **Sign In with GitHub**. Edits you save go live on their own in about two minutes.

**Before launch, or to try things out on this computer:**
1. In the project folder, run `npm run dev` (see "How to preview" in `PROGRESS.md`).
2. Open **http://localhost:4321/admin/index.html** in **Chrome or Edge** (Safari can't do this part).
3. Choose **Work with Local Repository**, then pick the `ekwine-media` folder.
4. Edits save straight to the files on your computer. The preview at http://localhost:4321 updates as soon as you save.

## What's in the panel

| Section | What it's for |
|---|---|
| **Shows** | Add a horse show, paste its Pixieset gallery link, add preview photos |
| **Shop products** | Add products, set prices, paste Shopify Buy Button codes |
| **Portfolio: Photography / Videography / Design** | Your portfolio pieces |
| **Portfolio: Case studies** | Whole projects told as the brief, the approach and the result. Shown on the Portfolio page |
| **Testimonials** | Client quotes for Home and About (real ones only) |
| **Policies** | Privacy Policy, Terms of Sale, Image Use & Copyright |
| **Page text** | The words on Home, Services & Booking, Client Galleries, About and Shop |
| **Site photos** | The big photos on Home and at the top of each page, and their descriptions (**Photo descriptions**) |
| **Settings** | Phone, email, region, social links, Pixieset links, the shop on/off switch, watermark, analytics |

Every field has a short hint underneath it explaining what goes there.

## Common jobs

### Add a show
1. **Shows → New Show.**
2. Fill in the name (without the year), the first and last day, and the venue.
3. Add a cover photo and describe it in one sentence (this helps visually impaired visitors and Google).
4. Leave **Pixieset gallery link** empty until the gallery is live. Until then the show page has a "Notify me" form.
5. **Save.** The web address is made from the name and year, e.g. `/events/winter-classic-2027`. Check it once it's saved.

The site files the show under Upcoming, Current or Past by itself, based on the dates.

### Post a show gallery
Open the show, paste the Pixieset link into **Pixieset gallery link**, add a few **Preview photos** if you like (they're watermarked automatically), and save.

### Add or sell a product
1. **Shop products → New Product.** Fill in name, collection, price and photo.
2. It shows "Coming soon" with an email sign-up until you're ready.
3. To sell it: in Shopify, create a **Buy Button** for the product, copy the code, paste it into **Shopify Buy Button code**, and set **Status** to **Available**.

### Change a photo at the top of a page
**Site photos**, find the spot (each says where it shows), and upload or choose a new photo. Landscape photos at least 2400px wide look best. Then go to **Page text** to update that photo's description.

### Change your phone number, email or links
**Settings → Contact, links & switches.**

### Close or open the shop
**Settings → Shop → Shop is open.** Off hides the shop everywhere and shows an "opening soon" sign-up instead.

### Remove the sample content
Every placeholder show, product, portfolio piece and testimonial has **Sample** switched on. Delete each one once your real content is in (open it, then **Delete**).

### Add a case study
1. **Portfolio: Case studies → New Case study.**
2. Give it a short title, describe the client (a name only with their permission), and tick the services involved.
3. Add a landscape cover photo and describe it.
4. Fill in **The brief** (what they needed), **The approach** (what you did) and **The result** (what happened: real outcomes only, ideally in the client's words). Add a client quote if you have one.
5. Save. It appears under **Case studies** on the Portfolio page, with its own page. Delete the two samples once you have real ones.

### Edit the questions on Services & Booking
**Page text → Services & Booking → Good to know (questions).** Five is a good number. Google can show these under your site in search results. The first answer has a part in [square brackets] for you to fill in (how far you travel). To link to another page, write `[link text](/page)`, e.g. `[Events](/events)`.

### Turn on Google Analytics
1. At analytics.google.com, create a GA4 property for ekwinemedia.com and a **Web** data stream. Copy the **Measurement ID** (it starts with `G-`).
2. **Settings → Analytics → GA4 measurement ID**: paste it and save.
3. Sent inquiries are recorded as **generate_lead** and sign-ups as **sign_up**. In GA, mark **generate_lead** as a key event to count inquiries.
4. Keep the Google Analytics lines in the Privacy Policy (they're marked there).

### Add your social links
**Settings → Contact, links & switches → Social links.** Paste the full address of your profile, e.g. `https://instagram.com/yourname`. The icon appears in the header and footer once it's a real profile link; a bare `instagram.com` is ignored.

## Tips
- **Describe every photo.** Each photo has a description field. Write one plain sentence about what's in the photo.
- **Photo sizes:** about 2400px wide for page photos, about 2000px for previews and portfolio. Bigger files are fine; the site resizes them.
- **Mistakes can be undone.** Every save is recorded on GitHub, so any earlier version can be restored. Ask for help if you need one back.
- **Nothing on the live site changes until you press Save.**
