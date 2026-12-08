# EKWINE Media website

The website for EKWINE Media (EK White Photo Design LLC): equine photography, film and design. Built with [Astro](https://astro.build) as a static site, hosted on Netlify, edited through [Sveltia CMS](https://sveltiacms.app) at `/admin`.

- **Editing the site day to day:** [EDITING-GUIDE.md](EDITING-GUIDE.md)
- **What's been built and what's left:** [PROGRESS.md](PROGRESS.md)
- **Business facts and rules:** [PRODUCT.md](PRODUCT.md)
- **Design system (colors, type, components):** [DESIGN.md](DESIGN.md)
- **Going live (GitHub, Netlify, GoDaddy DNS, keeping Zoho email):** [LAUNCH.md](LAUNCH.md)

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (once) |
| `npm run dev` | Preview at http://localhost:4321 |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Preview the built site |
| `npm run check-links` | After a build: check every link, image and #jump link; lists outside links to click by hand |

## Where things live

| Path | What |
|---|---|
| `src/content/` | Shows, products, portfolio, testimonials, policies (one Markdown file each) |
| `src/data/*.json` | Page text, site photos (`photos.json`) and settings (`settings.json`) |
| `src/config/site.ts` | Brand name, menus; reads `settings.json` |
| `src/assets/photos/` | Site photos (see the README there) |
| `src/assets/uploads/` | Photos uploaded through the editing panel |
| `public/admin/config.yml` | Editing panel setup. Field names must match `src/content.config.ts` and the JSON files |
| `public/brand/`, `brand-source/` | Logo files and the scripts that make them |
| `public/_redirects` | Redirects from the old Pixieset site |
| `netlify.toml` | Netlify build settings |
| `.github/workflows/daily-rebuild.yml` | Daily rebuild via a Netlify build hook (secret `NETLIFY_BUILD_HOOK`) |

## Editing panel sign-in (set up at launch)
The panel signs in with GitHub through Netlify:
1. Put the repository name in `backend.repo` in `public/admin/config.yml`.
2. Create a GitHub OAuth app (callback URL `https://api.netlify.com/auth/done`).
3. In Netlify: **Site configuration → Access & security → OAuth**, add a GitHub provider with that app's client ID and secret.
