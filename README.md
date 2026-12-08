# mk-portfolio

Static, recruiter-ready portfolio site. Astro 5 + TypeScript + Tailwind CSS 4,
MDX content collections, self-hosted fonts, no client-side framework, no third-party
scripts. Deploys to Cloudflare Pages as a static `dist/` bundle.

The home page is a single-page scroll restyled to mirror a reference portfolio's
layout and visual language in our own code and with our own data: fixed top
navbar, rose accent (`rose-500`/`rose-600`, `rose-400` in dark mode),
class-based light/dark mode, rounded shadowed cards, tech pills, and inline
SVG icons. Sections in order: Hero, About, Skills, Education &
Certifications (anchor `id="experience"` — no employment is claimed),
Projects, Contact. Case-study routes (`/projects/<slug>/`), SEO/JSON-LD,
security headers, and the no-iframe rule are retained. See
`docs/design/DIRECTION.md` (the current authoritative visual spec) and
`docs/superpowers/specs/2026-12-06-portfolio-restyle-design.md` for the
restyle design. The reference repository tracks no license (all rights
reserved): no code, copy, or assets were copied from it — only its layout
and visual language were reimplemented, with our own content. If Lucide or
Simple Icons assets are ever vendored, their attribution NOTICE must be kept
with them; the site currently uses generic inline SVG glyphs drawn in our
own code. The contact form composes a `mailto:` in the visitor's mail app —
there is no EmailJS, no backend, and no fake "message sent" claim.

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

On Windows, run npm through `cmd /c` (for example `cmd /c npm run test:lighthouse`):
PowerShell can otherwise surface `npm.ps1` `NativeCommandError` noise for npm
scripts. Run the full gate in order and report each result as observed —
do not claim a gate passes without a fresh run. For Playwright, use
`npx playwright test` (or the `test:e2e` script, which builds first); do not
use `npm run test:e2e -- --grep ...`.

```powershell
cmd /c npm ci
cmd /c npm run check        # astro sync + astro check (0 errors/warnings)
cmd /c npm test             # vitest unit tests
cmd /c npm run test:e2e     # build + Playwright (installs browsers separately: npx playwright install chromium)
cmd /c npm run build        # astro sync && astro check && astro build
cmd /c npm run test:lighthouse
cmd /c npm run check:links  # linkinator on ./dist
npm run test:a11y           # Playwright + axe accessibility scan (also part of the e2e suite)
```

Latest full-gate run for the restyle (2026-12-06, Task 12): `npm ci`,
`npm run check` (0 errors, 0 warnings, 1 hint), `npm test` (18 passed),
`npm run test:e2e` (82 passed, which includes the axe accessibility scans),
`npm run build`, and `npm run check:links` (31 links) passed. At that time
`npm run test:lighthouse` **failed** (exit 1) with cumulative layout shift
0.1153372115581582 on `/projects/` against a `<= 0.05` assertion. That Task 12
result is superseded: Task 13 (`1bfcacb`, "fix: reduce CLS on projects index")
added a metric-matched `@font-face` fallback, taking `/projects/` CLS
0.1153→0.0003. In this docs session (2026-12-06, fresh runs after a fresh
`cmd /c npm run build`, exit 0), `npx lhci autorun` exited 0 and
`cmd /c npm run test:lighthouse` exited 0; the fresh `/projects/` CLS was
0.000300945176762058. (The Task 12 non-Lighthouse results above are
historical and were not re-run in this docs session.) On Windows,
`npm run test:lighthouse` via `npm.ps1` can show `NativeCommandError`
noise even when the native exit code is 0 — prefer
`npx lhci autorun` or `cmd /c npm run test:lighthouse`. See
`docs/verification/REVIEW_FINDINGS.md`. CLS caveat: the metric-matched
fallback is `local("Segoe UI")`, which is not guaranteed on Linux/CI, so the
CLS result must be verified in CI; do not change `--font-sans` to a system
sans stack without re-verifying CLS. Actual fonts: global `--font-sans` is
Instrument Sans plus the metric-matched `Instrument Sans Fallback`
(`local("Segoe UI")`), with Instrument Serif as the case-study display serif
(see `src/styles/global.css` and `docs/design/DIRECTION.md`).

Verification limits: the model driving this work cannot visually verify
screenshots or pixels. The restyle was verified through CSS/DOM assertions
in the Playwright suite (tokens, classes, structure, dark mode, reduced
motion), axe accessibility scans, horizontal-overflow checks at
375/768/1280px, Lighthouse, and the unit tests — not by looking at rendered
pages. Treat pixel-level fidelity as unverified by eye.

Set `PUBLIC_SITE_URL` to override the canonical origin (default
`https://mk-portfolio-4ua.pages.dev`). An empty value is treated as unset.

## Content

- Projects: `src/content/projects/*.mdx`, schema in `src/content.config.ts`.
  `status` is one of `live`, `in-progress`, `archived`, `completed`. `draft`
  entries are excluded from output. `links` are http(s) only. `demo.mode` is
  `video`, `screenshots`, `iframe`, or `link-only`; no page renders an iframe.
- Site data: `src/data/site.ts`. Real identity, no fabricated metrics.
- Certifications: `src/data/certifications.ts`, rendered in the home
  Education & Certifications section (`id="experience"`) and the About
  certifications card. Add only verified entries, with their exact dates.
  The `experience` anchor is the reference's slot name; the section claims
  education and certifications only, never employment.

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
- No fake media: no fabricated portrait (the hero uses the generated `MK`
  monogram), screenshots, video, logos, or metrics. Project covers are the
  generated `cover.webp` plates, placeholders for real media — never
  presented as screenshots.
- No copied assets: the reference portfolio tracks no license (all rights
  reserved), so take no verbatim code, copy, or assets from it. Mirror its
  layout and visual language only, with our own data. Keep attribution
  NOTICE files with any vendored icon set.
- No EmailJS: the contact form composes a `mailto:` (no backend, no fake
  delivery/success claim). Social/contact links render only when they exist
  in the data (Email, GitHub); do not invent profiles, employers, or demo /
  source links.
- Honesty: evidenced skills, facts, and metrics only; sentence-case labels;
  mark planned/aspirational items as intent, not shipped fact.
- Legacy hero classes from the superseded direction (`.hero`,
  `.hero-display`, `.hero-name`, `.hero-readout`, `.hero-intro`,
  `.fact-table`, `.hero-reveal`) are removed. `.hero-enter` in
  `Hero.astro` is the current entrance-animation class, not a legacy class.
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
- Windows npm: PowerShell may report `npm.ps1` `NativeCommandError` for npm
  scripts. Run gates as `cmd /c npm <script>` (notably
  `cmd /c npm run test:lighthouse`), and use `npx playwright test` rather
  than `npm run test:e2e -- --grep`.

## Deployment

Static output; see `docs/superpowers/specs/2026-12-06-portfolio-showcase-deployment.md`.
Deployment is out of scope for this session: no GitHub repository is created
and nothing is published (`gh` and Cloudflare credentials are unavailable).
`wrangler.toml`, `public/_headers`, and `public/_redirects` are already in
the repository for when the runbook is followed later: build command
`npm run build`, output `dist`, Node 22, `PUBLIC_SITE_URL` set to the
canonical production URL.
