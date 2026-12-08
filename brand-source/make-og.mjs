// The picture shown when a page is shared (Facebook, iMessage, etc.).
// Run from the project folder: node brand-source/make-og.mjs
// Uses src/assets/photos/hero-1.jpg under the forest gradient, with the
// stacked ivory logo. Writes public/og-default.jpg (1200 x 630).
import sharp from 'sharp';
const W = 1200, H = 630;
const photo = await sharp('src/assets/photos/hero-1.jpg').resize(W, H, { fit: 'cover', position: 'attention' }).toBuffer();
const scrim = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#102F27" stop-opacity="0.9"/>
    <stop offset="0.5" stop-color="#102F27" stop-opacity="0.8"/>
    <stop offset="1" stop-color="#102F27" stop-opacity="0.6"/>
  </linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
</svg>`);
const logo = await sharp('public/brand/stacked-ivory.png').resize({ width: 640 }).toBuffer();
const meta = await sharp(logo).metadata();
await sharp(photo)
  .composite([
    { input: scrim },
    { input: logo, left: Math.round((W - meta.width) / 2), top: Math.round((H - meta.height) / 2) },
  ])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile('public/og-default.jpg');
console.log('Wrote public/og-default.jpg');
