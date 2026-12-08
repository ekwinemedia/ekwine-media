# Logo source files

These are your original logo files. The site uses trimmed copies in
`public/brand/` (green for light backgrounds, ivory for dark ones) and the
icons `public/favicon-32.png`, `public/apple-touch-icon.png` and `public/icon-512.png`.

| File | Used for |
|---|---|
| `horizontal.png` | Top of every page on computers (name, horse and tagline) |
| `horizontal.png`, name part only | Phone header, the slim bar when scrolling, the phone menu |
| `stacked.png` | Footer |
| `mark.png` | Small horse at the top of each show cover |
| `monogram.png` | Browser tab icon and phone home-screen icon |

## To update a logo
1. Replace the file here, keeping the same name (transparent PNG, one color).
2. In the project folder, run `node brand-source/make-logos.mjs`.

An SVG (vector) version or a larger PNG (2000px wide or more) would make the
logo sharper on high-resolution screens. The current files are 640px.

## Share picture
`public/og-default.jpg` is the picture shown when a page is shared on social media or by text. To remake it after changing `hero-1.jpg` or the logo, run `node brand-source/make-og.mjs`.
