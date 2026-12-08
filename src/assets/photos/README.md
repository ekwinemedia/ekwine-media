# Your photos

The easiest way to change these is **Site photos** in the editing panel (see `EDITING-GUIDE.md`), which records your choice in `src/data/photos.json`.

By hand: drop photos here, named after the spot they fill. They appear on the site automatically when that spot has no entry in `photos.json`.

| File name | Where it shows |
|---|---|
| hero-1.jpg, hero-2.jpg, hero-3.jpg | Home cover (landscape, at least 2400px wide) |
| craft-photography.jpg | "In this issue": Photography |
| craft-videography.jpg | "In this issue": Videography (a still from a film) |
| craft-design.jpg | "In this issue": Design (a logo or branding mockup) |
| craft-events.jpg | "In this issue": Show galleries |
| craft-shop.jpg | "In this issue": Shop |
| feature.jpg | Home feature: you with a horse (portrait) |
| product-<product file name>.jpg | A shop product, e.g. `product-fine-art-print.jpg` for `fine-art-print.md` (portrait, 4:5 crop) |

## Page openers (reusing the slots above)
- Portfolio · Photography: `hero-1` · Videography: `hero-2` · Design: `ribbon-3`
- Events: `craft-events` · each show page: `event-<show file name>`
- Shop: `craft-shop` (change it in `src/data/shop.json`)
- Services & Booking: `ribbon-7` · Client Galleries: `event-new-year-festival-2027`
- About portrait: `portrait` (still needed: you with a horse)
- Closing "Let's make something together" band: `ribbon-5`
- Thank-you pages and 404: `ribbon-6`, `ribbon-4`, `ribbon-2`
To use a different photo for a page, change the name in that page's file, or replace the photo file with the same name.
