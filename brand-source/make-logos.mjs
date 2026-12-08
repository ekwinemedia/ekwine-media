// Run from the project folder: node brand-source/make-logos.mjs
import sharp from 'sharp';
const src = 'brand-source', out = 'public/brand';
const colors = { green: [22, 66, 43], ivory: [242, 235, 221] };
async function alphaOf(file) {
  const t = await sharp(file).ensureAlpha().trim({ threshold: 1 }).raw().toBuffer({ resolveWithObject: true });
  return t;
}
async function write(name, { data, info }, rows) {
  const { width, channels } = info;
  const y0 = rows ? rows[0] : 0, y1 = rows ? rows[1] : info.height;
  const h = y1 - y0;
  for (const [cname, [r, g, b]] of Object.entries(colors)) {
    const buf = Buffer.alloc(width * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < width; x++) {
      const s = ((y + y0) * width + x) * channels, d = (y * width + x) * 4;
      buf[d] = r; buf[d + 1] = g; buf[d + 2] = b; buf[d + 3] = data[s + 3];
    }
    await sharp(buf, { raw: { width, height: h, channels: 4 } }).trim({ threshold: 1 }).png({ compressionLevel: 9 }).toFile(`${out}/${name}-${cname}.png`);
  }
  const m = await sharp(`${out}/${name}-green.png`).metadata();
  console.log(name, m.width, m.height);
}
for (const n of ['monogram', 'stacked', 'mark', 'horizontal']) {
  const t = await alphaOf(`${src}/${n}.png`);
  await write(n, t);
  if (n === 'horizontal') {
    // find the empty band between the name and the tagline
    const { data, info } = t; const rowInk = [];
    for (let y = 0; y < info.height; y++) { let c = 0; for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * info.channels + 3] > 20) c++; rowInk.push(c); }
    let gapStart = -1;
    for (let y = Math.floor(info.height * 0.5); y < info.height; y++) { if (rowInk[y] === 0) { gapStart = y; break; } }
    console.log('gap at', gapStart, 'of', info.height);
    await write('name', t, [0, gapStart]);
  }
}
// favicons from the monogram
const fav = sharp(`${out}/monogram-green.png`);
const meta = await fav.metadata();
const side = Math.max(meta.width, meta.height);
for (const [file, size, bg] of [['favicon-32.png', 32, null], ['apple-touch-icon.png', 180, { r: 242, g: 235, b: 221, alpha: 1 }], ['icon-512.png', 512, { r: 242, g: 235, b: 221, alpha: 1 }]]) {
  const pad = bg ? Math.round(side * 0.14) : Math.round(side * 0.02);
  await sharp(`${out}/monogram-green.png`)
    .extend({ top: pad + Math.floor((side - meta.height) / 2), bottom: pad + Math.ceil((side - meta.height) / 2), left: pad + Math.floor((side - meta.width) / 2), right: pad + Math.ceil((side - meta.width) / 2), background: bg ?? { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize(size, size).flatten(bg ? { background: bg } : false).png().toFile(`public/${file}`);
}
