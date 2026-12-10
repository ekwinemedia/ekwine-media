# Putting the site live

Your setup: the domain **ekwinemedia.com** is at **GoDaddy**, and email (ella@ekwinemedia.com) runs through **Zoho Mail**. The site will be hosted on **Netlify**, with its files on **GitHub**.

**The one rule:** your email depends on records at GoDaddy that mention Zoho. Leave every one of those alone. You'll change only the two records that say where the *website* is.

---

## 1. Make the accounts (free)
- **GitHub:** github.com → Sign up. This stores the site's files and is how you sign in to the editing panel.
- **Netlify:** netlify.com → Sign up → **Sign up with GitHub**.

## 2. Put the site on GitHub
1. On GitHub: **New repository**, name it `ekwine-media`, set it to **Private**, and don't add a README.
2. Tell Claude your GitHub username. Claude will put it in `public/admin/config.yml` and upload the project for you. (To do it yourself, GitHub shows the "push an existing repository" commands on the new repo's page.)

## 3. Connect Netlify
1. Netlify → **Add new site → Import an existing project → GitHub** → choose `ekwine-media`.
2. The build settings fill in by themselves from `netlify.toml`. Press **Deploy**.
3. In about two minutes you'll have a working address like `something.netlify.app`. Check it.
4. **Site configuration → Change site name**: set it to `ekwinemedia`, so the address is `ekwinemedia.netlify.app`.
5. **Forms → Form notifications → Add notification → Email**: send to ella@ekwinemedia.com. Do this for each form (inquiry, show notify, product notify, sign-ups), or once for "Any form".

## 4. Point the domain at Netlify (GoDaddy)
In Netlify: **Domain management → Add a domain** → `ekwinemedia.com` → when asked, choose to **keep DNS at your current provider** (don't move nameservers to Netlify). Netlify shows the records to add. They're normally the ones below; if Netlify shows different values, use Netlify's.

In GoDaddy: **My Products → ekwinemedia.com → DNS** (Manage DNS).

**Change these two:**

| Type | Name | Change the value to |
|---|---|---|
| A | `@` | `75.2.60.5` (it probably says "Parked" now; edit it, or delete it and add a new one) |
| CNAME | `www` | `ekwinemedia.netlify.app` (it probably says `@` now) |

If there are any other **A** records for `@`, delete them. If Netlify asks for a **TXT** record to prove you own the domain, add it as a new record.

**Don't touch these (they're your Zoho email):**
- the **MX** records (`mx.zoho.com`, `mx2.zoho.com`, `mx3.zoho.com`, or `.zoho.eu`)
- **TXT** records containing `zoho` or `v=spf1` (the SPF record, e.g. `v=spf1 include:zohomail.com ~all`)
- **TXT** records named `zmail._domainkey` or similar (DKIM) and `_dmarc` (DMARC)
- `zb…` / verification records from Zoho
- anything named `_domainconnect`

Also check that GoDaddy **Forwarding** (on the same domain page) is **off**. Forwarding would override the A record.

Changes usually work within an hour, sometimes up to 48 hours. Then in Netlify, under **Domain management → HTTPS**, the secure certificate is set up by itself (you may need to press **Verify DNS configuration**). Use **ekwinemedia.com** as the primary domain; `www` will redirect to it.

**Check email still works:** send a test to ella@ekwinemedia.com from another account and reply to it.

## 5. Daily rebuild (so shows move to Current and Past on their own)
1. Netlify → **Site configuration → Build & deploy → Build hooks → Add build hook**, name it "Daily", and copy the link.
2. GitHub → the `ekwine-media` repo → **Settings → Secrets and variables → Actions → New repository secret**. Name: `NETLIFY_BUILD_HOOK`. Value: the link you copied.

The rebuild runs every morning (`.github/workflows/daily-rebuild.yml`). To test it now: GitHub → **Actions → Daily rebuild → Run workflow**.

## 6. Editing panel sign-in
1. GitHub → your picture → **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Application name: `EKWINE Media editor`
   - Homepage URL: `https://ekwinemedia.com`
   - Authorization callback URL: `https://api.netlify.com/auth/done`
2. Create it, then **Generate a new client secret**. Keep the page open.
3. Netlify → **Site configuration → Access & security → OAuth → Install provider → GitHub**, then paste the Client ID and the secret.
4. Go to **ekwinemedia.com/admin** → **Sign In with GitHub**.

## 7. Before you announce it
- [ ] Replace the sample shows, products, portfolio and testimonials (see `EDITING-GUIDE.md`)
- [ ] Phone, region and social links in **Settings**
- [ ] Fill in the three policy pages and switch off **Draft**
- [ ] Old Pixieset addresses in `public/_redirects`, so old links still work
- [ ] Submit `https://ekwinemedia.com/sitemap.xml` in Google Search Console (optional, helps Google find the site)
- [ ] Run `npm run build` then `npm run check-links` (or ask Claude), and click the outside links it lists
- [ ] Send a test inquiry from your phone and check it arrives

## 8. Sessions and invoices (the Office page)
See `OFFICE.md`: add your Stripe key and a password in Netlify, then use **ekwinemedia.com/office**.
