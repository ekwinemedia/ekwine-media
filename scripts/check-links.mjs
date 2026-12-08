/**
 * Checks every link in the built site (run `npm run check-links`).
 * - links between pages, images and files: must exist in dist/
 * - jump links (#something): the spot must exist on that page
 * - phone, text and email links: flags the placeholder number
 * Outside links (Pixieset, social, Shopify) are listed so you can click them once.
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
if (!fs.existsSync(dist)) { console.error('Run `npm run build` first.'); process.exit(1); }

const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : files.push(p); } })(dist);
const pages = files.filter((f) => f.endsWith('.html'));
const pageOf = (f) => '/' + path.relative(dist, f).replace(/index\.html$/, '').replace(/\.html$/, '');
const fileFor = (p) => [path.join(dist, p), path.join(dist, p, 'index.html'), path.join(dist, p + '.html')].find((x) => fs.existsSync(x) && fs.statSync(x).isFile());

// Spots a #link can land on: element ids, plus the shop's collection filters
const spots = new Map();
for (const f of pages) {
  const s = fs.readFileSync(f, 'utf8');
  spots.set(f, new Set([...s.matchAll(/\sid="([^"]+)"/g), ...s.matchAll(/<button[^>]*\sdata-coll="([^"]+)"/g)].map((m) => m[1])));
}

const problems = [];
const outside = new Map();
const placeholders = new Map();
const warn = (page, msg) => problems.push(`${page}  ${msg}`);

for (const f of pages) {
  const page = pageOf(f);
  const s = fs.readFileSync(f, 'utf8');
  const refs = [...s.matchAll(/\s(?:href|src|action|poster)="([^"]*)"/g)].map((m) => m[1]);
  for (const m of s.matchAll(/\ssrcset="([^"]*)"/g)) for (const part of m[1].split(',')) refs.push(part.trim().split(/\s+/)[0]);
  for (let r of refs) {
    r = r.replace(/&amp;/g, '&');
    if (!r) { warn(page, 'empty link'); continue; }
    if (/^(tel|sms):/.test(r)) { if (/555/.test(r)) placeholders.set(r, (placeholders.get(r) ?? new Set()).add(page)); continue; }
    if (/^(mailto|data|javascript):/.test(r)) continue;
    if (/^https?:\/\//.test(r)) {
      if (r.startsWith('https://ekwinemedia.com')) continue; // the site's own address (canonical, sharing)
      if (!outside.has(r)) outside.set(r, new Set());
      outside.get(r).add(page);
      continue;
    }
    if (r.startsWith('//')) continue;
    const u = new URL(r, 'http://site' + page);
    const target = fileFor(decodeURI(u.pathname));
    if (!target) { warn(page, `missing page or file: ${r}`); continue; }
    const hash = decodeURIComponent(u.hash.slice(1));
    if (hash && target.endsWith('.html') && !spots.get(target)?.has(hash)) warn(page, `no "#${hash}" on ${u.pathname}`);
  }
}

console.log(`Checked ${pages.length} pages.\n`);
const unique = [...new Set(problems)];
if (unique.length) { console.log(`Broken links (${unique.length}):`); for (const p of unique) console.log('  ' + p); }
else console.log('No broken links.');
for (const [r, on] of placeholders) console.log(`Placeholder phone number ${r} on ${on.size} pages: add your real number in Settings.`);
console.log(`\nOutside links to click once by hand (${outside.size}):`);
for (const [u, on] of outside) console.log(`  ${u}  (on ${on.size} page${on.size > 1 ? 's' : ''})`);
process.exit(unique.length ? 1 : 0);
