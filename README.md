# mk-portfolio

Static, recruiter-ready portfolio site. Astro 5 + TypeScript + Tailwind CSS 4,
MDX content collections, self-hosted fonts, no client-side framework, no third-party
scripts. Deploys to Cloudflare Pages as a static `dist/` bundle.

## Requirements

- Node `>=22.17.1` (see `.nvmrc`; run `nvm use`). Node `>=22.22.1` is preferred
  because `@astrojs/sitemap` → `sitemap@10` declares it, though builds still work
  on `22.17.1`.
- npm `11`.

## Develop

```powershell
npm ci
npm run dev          # http://localhost:4321
```

## Verify

```powershell
npm run check        # astro sync + astro check (0 errors/warnings)
npm test             # vitest unit tests
npm run build        # astro sync && astro check && astro build
npm run test:e2e     # build + Playwright (installs browsers separately: npx playwright install chromium)
npm run test:a11y    # Playwright + axe accessibility scan
npm run test:lighthouse
npm run check:links  # linkinator on ./dist
```

Set `PUBLIC_SITE_URL` to override the canonical origin (default
`https://mukesh-portfolio.pages.dev`). An empty value is treated as unset.

## Content

- Projects: `src/content/projects/*.mdx`, schema in `src/content.config.ts`.
  `status` is one of `live`, `in-progress`, `archived`, `completed`. `draft`
  entries are excluded from output. `links` are http(s) only. `demo.mode` is
  `video`, `screenshots`, `iframe`, or `link-only`; no page renders an iframe.
- Site data: `src/data/site.ts`. Real identity, no fabricated metrics.
- Certifications: `src/data/certifications.ts`, rendered in the home About
  section. Add only verified entries, with their exact dates.

## Add a project

1. Copy `src/content/projects/_template.mdx` to
   `src/content/projects/<slug>.mdx`.
2. Fill the frontmatter. The Zod schema in `src/content.config.ts` fails the
   build if a required field is missing or invalid. The template stays
   `draft: true`, so it is schema-checked but never counted or routed as a
   project.
3. Add images to `src/assets/projects/<slug>/` and reference them relatively
   from the MDX file (for `cover` and `gallery`).
4. Add an optional tour video and poster to `public/media/<slug>/`.
5. Set `draft: false`, run `npm run build`, and commit.

No page layout changes are needed. `/projects/<slug>/` is generated from the
collection.

## Content rules

- Use "up to" for throughput claims.
- "Offline" means the app shell for Song, not offline audio. For local-only
  tools, state the exact scope (for example, no network calls at query time).
- Do not publish demo credentials or phone numbers.
- Do not iframe the Song app; its headers block framing.
- Do not fabricate screenshots, metrics, or links. A local-only project uses
  `demo.mode: link-only` with an honest note and `links: {}`.
- Keep the planning pack in `docs/superpowers/`; `IMPLEMENTATION_NOTES.md`
  wins where it conflicts with the plan.

## CI

`.github/workflows/ci.yml` runs on pushes to `main` and `feat/portfolio` and
on pull requests, on Node 22:

```powershell
npm ci
npx playwright install --with-deps chromium
npm run check
npm test
npm run build
npx playwright test
npm run test:a11y
npm run test:lighthouse
npm run check:links
```

CI does not deploy. There is no repository creation or publish step in the
workflow.

## Brand assets

Regenerated with sharp; no network fonts:

```powershell
node tools/generate-brand-assets.mjs   # writes public/og + src/assets + public/favicon.svg
```

`sharp` is a devDependency, so no separate workspace is needed.

See `docs/design/DIRECTION.md` for the visual direction.

## Demo media

The first release ships `demo.mode: link-only` for Song because no real
screenshots or tour video are available. When capturing media:

1. Record the 50-second, no-audio tour of the **live** app; export `tour.mp4`
   (1280×720) and `tour.webm`.
2. Capture `poster.webp`, a `captions.vtt`, and real screenshots. Keep a `.vtt`
   caption track; verify captions read correctly.
3. Place files under `public/media/song/`; reference absolute `/media/...` paths.
4. Set `demo.mode: video`, fill `video`, `webm`, `poster`, `captions`; add
   `gallery` entries with real `alt` text; then restore the video/gallery E2E
   assertions. Add screenshots under `src/assets/projects/<slug>/` for `cover`.

## Toolchain notes

- `overrides.rollup` pins `npm:@rollup/wasm-node@4.70.0`. On this machine the
  Windows application-control (WDAC) policy blocks Rollup's native
  `@rollup/rollup-win32-x64-msvc.node` (`ERR_DLOPEN_FAILED`); the WebAssembly
  build works. Keep `4.70.0` aligned with Astro/Vite's Rollup `4.x`. Remove the
  override once native Rollup is permitted. Tracked in
  `docs/verification/REVIEW_FINDINGS.md`.
- `.wrangler/` and `.dev.vars` are ignored; never commit secrets.

## Deployment

Static output; see `docs/superpowers/specs/2026-12-06-portfolio-showcase-deployment.md`.
Deployment is out of scope for this session: no GitHub repository is created
and nothing is published (`gh` and Cloudflare credentials are unavailable).
`wrangler.toml`, `public/_headers`, and `public/_redirects` are already in
the repository for when the runbook is followed later: build command
`npm run build`, output `dist`, Node 22, `PUBLIC_SITE_URL` set to the
canonical production URL.
