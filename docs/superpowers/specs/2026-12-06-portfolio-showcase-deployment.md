# Portfolio / Demo Showcase — Cloudflare Pages Deployment Runbook

**Status:** Proposed  
**Date:** 2026-12-06  
**Target:** Static Astro site in `C:\Users\mk107\Documents\Song\showcase\`  
**Initial URL:** `https://mukesh-portfolio.pages.dev`  
**Companion documents:** [Plan](./2026-12-06-portfolio-showcase-plan.md) · [Architecture](./2026-12-06-portfolio-showcase-architecture.md) · [Content spec](./2026-12-06-portfolio-showcase-content-spec.md)

---

## 1. Prerequisites

| Requirement | Check |
| --- | --- |
| Node.js 22 LTS | `node -v` → `v22.x` |
| npm 10+ | `npm -v` |
| Git | `git --version` |
| GitHub CLI (optional but recommended) | `gh --version`; `gh auth status` |
| Cloudflare account | dash.cloudflare.com |
| Wrangler (local dev) | installed by Task 14 as a dev dependency |
| ffmpeg (media only) | `ffmpeg -version` |

Windows PowerShell is assumed. Commands that change directory use
`Set-Location`; do not chain unrelated commands.

## 2. Build settings (Cloudflare Pages)

| Setting | Value |
| --- | --- |
| Git provider | GitHub |
| Repository | `mk90909876-art/mk-portfolio` |
| Production branch | `main` |
| Framework preset | `Astro` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (the repository root **is** `showcase/`) |
| Node version | `22` via `NODE_VERSION` environment variable |

If you instead keep the repo at the Song workspace root and set the Pages root to
`showcase`, use:

| Setting | Value |
| --- | --- |
| Root directory | `showcase` |
| Build command | `npm run build` |
| Build output directory | `dist` |

The plan assumes the first layout: `showcase/` is its own git repository.

### Environment variables

| Variable | Value | When |
| --- | --- | --- |
| `NODE_VERSION` | `22` | Always |
| `PUBLIC_SITE_URL` | `https://mukesh-portfolio.pages.dev` | First deploy |
| `PUBLIC_SITE_URL` | `https://<your-custom-domain>` | After Task 16 |

`PUBLIC_SITE_URL` is consumed at build time by `astro.config.mjs` and `src/data/site.ts`.
It controls canonical URLs, Open Graph URLs, JSON-LD, and the sitemap. Changing it
requires a new deployment.

Do **not** put Supabase keys, demo passwords, or any secret in Cloudflare Pages
environment variables. The portfolio is static and has no secrets.

## 3. Pre-deploy verification

From `C:\Users\mk107\Documents\Song\showcase`:

```powershell
npm ci
npm run check
npm test
npm run build
npm run test:e2e
```

Expected:

- `astro check` → `0 errors`
- Vitest → all unit tests pass
- `astro build` → `Complete!`
- Playwright → all tests pass

Inspect the build output:

```powershell
Get-ChildItem dist -Recurse -File | Measure-Object -Property Length -Sum
Get-ChildItem dist -Filter *.html -Recurse | Select-Object FullName,Length
```

Expected routes:

```
dist/index.html
dist/projects/index.html
dist/projects/song/index.html
dist/404.html
dist/robots.txt
dist/sitemap-index.xml
dist/_astro/*        (hashed CSS, JS, fonts, images)
dist/media/song/*    (video, poster, captions)
```

Check the client JS budget:

```powershell
Get-ChildItem dist/_astro -Filter *.js | Measure-Object -Property Length -Sum
```

Expected: ≤ 30 KB gzipped equivalent. If a single JS file is unexpectedly large,
inspect it before deploying.

## 4. Create the repository

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
git init -b main
git add .
git commit -m "feat: build portfolio showcase"
```

Create the GitHub repository:

```powershell
gh repo create mk-portfolio --public --source=. --remote=origin --push
```

If `gh` is not authenticated:

```powershell
gh auth login
```

Then rerun the create command. If the repository name is taken, choose
`mukesh-portfolio` and update the Cloudflare project name accordingly.

Verify:

```powershell
git remote -v
git log --oneline -1
```

Expected: `origin https://github.com/mk90909876-art/mk-portfolio.git` and one commit.

## 5. Create the Cloudflare Pages project

### Option A — Git integration (recommended)

1. Open **Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Authorize GitHub if prompted and select `mk-portfolio`.
3. Project name: `mukesh-portfolio`.
4. Production branch: `main`.
5. Framework preset: `Astro`.
6. Build command: `npm run build`.
7. Build output directory: `dist`.
8. Root directory: leave blank (the repository root is the Astro project).
9. Environment variables:
   - `NODE_VERSION=22`
   - `PUBLIC_SITE_URL=https://mukesh-portfolio.pages.dev`
10. **Save and Deploy**.

The first build takes 1–3 minutes. Expected log ending:

```
✓ Built in ...
Deployment complete
```

### Option B — Direct upload (fallback)

Use this only if Git integration is unavailable:

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run build
npx wrangler pages project create mukesh-portfolio --production-branch main
npx wrangler pages deploy dist --project-name mukesh-portfolio
```

Expected: a `*.pages.dev` URL and a deployment ID. Direct uploads do not create
preview deployments from branches; Git integration is preferred.

## 6. First-deploy verification

Set a variable for convenience:

```powershell
$site = "https://mukesh-portfolio.pages.dev"
```

### 6.1 Pages return 200

```powershell
curl.exe -s -o NUL -w "%{http_code}`n" "$site/"
curl.exe -s -o NUL -w "%{http_code}`n" "$site/projects/"
curl.exe -s -o NUL -w "%{http_code}`n" "$site/projects/song/"
```

Expected: `200` three times.

### 6.2 Unknown route returns the styled 404

```powershell
curl.exe -s -o NUL -w "%{http_code}`n" "$site/this-does-not-exist/"
```

Expected: `404`. Cloudflare Pages serves `404.html` automatically for static sites.

### 6.3 Headers are applied

```powershell
curl.exe -sI "$site/" | Select-String -Pattern "content-security-policy|x-frame-options|x-content-type-options|referrer-policy|cache-control"
```

Expected (values may be formatted across lines):

```
content-security-policy: default-src 'self'; script-src 'self' 'unsafe-inline'; ...
x-frame-options: DENY
x-content-type-options: nosniff
referrer-policy: strict-origin-when-cross-origin
cache-control: public, max-age=0, must-revalidate
```

If `_headers` is missing, confirm it exists at `public/_headers` and that the file
was copied to `dist/_headers` by the build.

### 6.4 Hashed assets are immutable

Pick a CSS/JS URL from the HTML:

```powershell
$html = curl.exe -s "$site/"
$html | Select-String -Pattern '/_astro/[^"]+\.(css|js)' -AllMatches | ForEach-Object { $_.Matches.Value } | Select-Object -First 3
```

Then:

```powershell
curl.exe -sI "$site/_astro/<hashed-file>"
```

Expected:

```
cache-control: public, max-age=31536000, immutable
```

### 6.5 Redirects

```powershell
curl.exe -sI "$site/resume" | Select-String -Pattern "HTTP/|location"
curl.exe -sI "$site/song" | Select-String -Pattern "HTTP/|location"
curl.exe -sI "$site/work" | Select-String -Pattern "HTTP/|location"
```

Expected:

```
HTTP/1.1 302
location: /resume/Mukesh-Kumar-Resume.pdf

HTTP/1.1 301
location: /projects/song/

HTTP/1.1 301
location: /projects/
```

### 6.6 Sitemap and robots

```powershell
curl.exe -s "$site/robots.txt"
curl.exe -s "$site/sitemap-index.xml" | Select-Object -First 20
```

Expected: `robots.txt` contains `Sitemap: https://mukesh-portfolio.pages.dev/sitemap-index.xml`;
the sitemap references the canonical host and excludes `/404`.

### 6.7 Content is present in the HTML

```powershell
curl.exe -s "$site/projects/song/" | Select-String -Pattern "Song|320 kbps|Supabase"
```

Expected: matches. If the text is missing, the page is client-rendered or the build
output is wrong; this site must be static HTML.

## 7. Routing, headers, and caching files

These live in `showcase/public/` and are copied verbatim into `dist/`.

### `public/_redirects`

```
/song    /projects/song/                  301
/work    /projects/                       301
/resume  /resume/Mukesh-Kumar-Resume.pdf  302
```

Rules:

- Do not add `/* /index.html 200`. It hides 404s.
- Keep aliases short and stable; they are safe to link from a resume.
- If the resume filename changes, update this file and the `site.resume` constant.

### `public/_headers`

```
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests

/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/media/*
  Cache-Control: public, max-age=604800

/*.html
  Cache-Control: public, max-age=0, must-revalidate

/404.html
  X-Robots-Tag: noindex
```

Notes:

- `script-src 'unsafe-inline'` is required for the JSON-LD block and Astro's inline
  bootstrap. There are no third-party scripts, so no external origins are allowed.
- `frame-ancestors 'none'` prevents the portfolio itself from being framed.
- HSTS on `*.pages.dev` may be ignored by Cloudflare; it takes effect on the custom
  domain. Enable **Always Use HTTPS** in the Cloudflare zone as well.
- If Cloudflare Web Analytics is enabled later, add
  `https://static.cloudflareinsights.com` to `script-src` and
  `https://cloudflareinsights.com` to `connect-src`.

### `wrangler.toml`

```toml
name = "mukesh-portfolio"
pages_build_output_dir = "./dist"
compatibility_date = "2026-12-01"
```

This enables local Pages emulation:

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run build
npx wrangler pages dev dist --port 8788
```

Then verify headers locally:

```powershell
curl.exe -sI http://127.0.0.1:8788/ | Select-String -Pattern "content-security-policy|x-frame-options"
```

## 8. Custom domain

Do this only after the `*.pages.dev` deployment passes §6.

### 8.1 Add the domain in Pages

1. **Cloudflare dashboard → Workers & Pages → mukesh-portfolio → Custom domains**.
2. **Set up a custom domain**.
3. Enter the hostname:
   - subdomain: `portfolio.<your-domain>` (recommended), or
   - apex: `<your-domain>`.
4. If the domain is already on Cloudflare, Cloudflare creates the DNS record
   automatically. Otherwise, create a `CNAME` at your DNS provider pointing to
   `mukesh-portfolio.pages.dev`.
5. Wait for status **Active**. Certificate issuance is automatic.

### 8.2 SSL/TLS settings

In the Cloudflare zone:

- **SSL/TLS → Overview → Encryption mode:** Full (strict).
- **SSL/TLS → Edge Certificates → Always Use HTTPS:** On.
- **HSTS:** enable with `max-age=31536000; includeSubDomains; preload` only after
  every subdomain is HTTPS-ready.
- **Automatic HTTPS Rewrites:** On.

### 8.3 Canonical URL update

1. Pages project → Settings → Environment variables.
2. Set `PUBLIC_SITE_URL` to the exact custom domain, including `https://`, no
   trailing slash.
3. Trigger a new production deployment (push a commit or **Retry deployment**).
4. Verify:

```powershell
$custom = "https://<your-custom-domain>"
curl.exe -s "$custom/" | Select-String -Pattern 'rel="canonical"|og:url|og:image'
curl.exe -s "$custom/robots.txt"
curl.exe -s "$custom/sitemap-index.xml" | Select-Object -First 5
```

Expected: every canonical/OG/sitemap URL uses the custom domain, not
`*.pages.dev`.

### 8.4 Redirect the alternate host

Choose one canonical host and redirect the other:

- If canonical is `https://<domain>` (apex), redirect `www.<domain>` to the apex.
- If canonical is `https://portfolio.<domain>`, do not publish the apex unless it
  redirects.

Use **Cloudflare → Rules → Redirect Rules** (single redirect):

```
When hostname equals www.<domain>
Then redirect to https://<domain>/$1
Status: 301
```

Do not create an `_redirects` rule that references an absolute custom domain; the
static file is deployed identically to preview URLs.

## 9. Preview deployments

Every non-`main` branch produces a preview URL such as
`https://<branch>.mukesh-portfolio.pages.dev`.

Recommended controls:

- Do not link preview URLs from the resume or production pages.
- Add `X-Robots-Tag: noindex` to previews. Cloudflare Pages does not support
  per-environment `_headers` in the same file, so either:
  - use a separate preview branch build command that sets an env flag and a
    generated `_headers`, or
  - protect previews with **Cloudflare Access** (Zero Trust) so only you can open
    them.
- Use previews for design review and Lighthouse runs, not for public sharing.

## 10. Rollback

If a production deploy is bad:

1. **Cloudflare dashboard → Workers & Pages → mukesh-portfolio → Deployments**.
2. Find the last known-good production deployment.
3. Open its menu → **Rollback to this deployment**.
4. Confirm. Cloudflare serves the previous build immediately.
5. Fix forward on `main`; do not rewrite the rollback.

Direct-upload fallback:

```powershell
npx wrangler pages deployment list --project-name mukesh-portfolio
npx wrangler pages deployment rollback <deployment-id> --project-name mukesh-portfolio
```

## 11. Post-deploy checklist

- [ ] `/`, `/projects/`, `/projects/song/` return 200 over HTTPS.
- [ ] Unknown route returns 404 with the styled page.
- [ ] `curl -I` shows CSP, `X-Frame-Options: DENY`, `nosniff`, and referrer policy.
- [ ] `/_astro/*` responses are `immutable`.
- [ ] `/resume` redirects to the redacted PDF.
- [ ] `/song` and `/work` redirect with 301.
- [ ] `robots.txt` points to the canonical sitemap.
- [ ] Sitemap contains only canonical URLs.
- [ ] Canonical and OG URLs use the custom domain.
- [ ] Video plays on a real phone; captions appear.
- [ ] No horizontal scroll at 375 px.
- [ ] Lighthouse mobile ≥ 95 in all four categories.
- [ ] axe reports no serious/critical violations.
- [ ] LinkedIn Post Inspector / Facebook Sharing Debugger renders the OG card.
- [ ] The resume PDF link opens and all links inside it work.
- [ ] The live Song link opens; the cold-start note is visible.
- [ ] Google Search Console: add the domain property and submit the sitemap
      (optional but recommended).
- [ ] Cloudflare Web Analytics: only if you accept the CSP change and want
      cookieless traffic counts.

## 12. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Build fails with `astro: not found` | Dependencies not installed or wrong root | Check `package.json` scripts; set root to `showcase` if monorepo; `npm ci`. |
| Build fails on Node version | Cloudflare default Node is older | Set `NODE_VERSION=22`. |
| 404 on direct route | No static file generated, or SPA catch-all removed | Confirm `dist/projects/song/index.html` exists; do not add `/* /index.html 200`. |
| `_headers` not applied | File missing from `dist`, or wrong indentation | Confirm `dist/_headers`; Cloudflare requires two-space indentation and a blank line between rules. |
| CSP blocks JSON-LD or inline script | `script-src` lacks `'unsafe-inline'` | Add it, or replace JSON-LD with a hash-based policy. |
| Fonts 404 | Fontsource imports not bundled | Check the `@import` lines in `src/styles/global.css`; rebuild. |
| Images huge / slow | Source PNGs committed directly | Run `scripts/optimize-media.mjs`; use `astro:assets`. |
| Video does not seek | Server does not support range requests | Cloudflare Pages supports ranges; confirm the file is in `public/` and not inlined. |
| OG image stale | Social crawler cache | Re-scrape with the platform debugger; update the filename if needed. |
| Canonical still `pages.dev` | `PUBLIC_SITE_URL` not set or deployment not rebuilt | Set the env var, redeploy, re-check. |
| `/resume` 404 | File not in `public/resume/` or redirect typo | Verify `dist/resume/Mukesh-Kumar-Resume.pdf` and `dist/_redirects`. |
| Preview indexed by Google | No noindex on previews | Add Cloudflare Access or a preview-specific header strategy. |

## 13. Cost and limits

Cloudflare Pages free tier is sufficient:

- unlimited static requests and bandwidth for this site;
- 500 builds per month;
- 20,000 files per deployment (the showcase is far below this);
- automatic TLS and global CDN.

The only recurring cost is the optional custom domain registration. The Song API
remains on Render's free tier and is unaffected by this deployment.

## 14. Final handoff record

Record these after the production deploy:

| Item | Value |
| --- | --- |
| Production URL | |
| Custom domain | |
| Cloudflare project | `mukesh-portfolio` |
| GitHub repo | `https://github.com/mk90909876-art/mk-portfolio` |
| First deploy commit | |
| Lighthouse scores (mobile) | Perf / A11y / BP / SEO |
| Deployed at | |
| Rollback deployment ID | |
