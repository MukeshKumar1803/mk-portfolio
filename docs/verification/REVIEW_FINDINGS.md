# Open review findings

Tracked so later work packages close them explicitly. Do not remove an item until the
fix is committed and verified.

## From WP1 spec-compliance review

| # | Sev | File | Finding | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | major | `README.md` | Media capture/replacement steps missing (video, webm, poster, captions, gallery, cover, link-only fallback). Required by `IMPLEMENTATION_NOTES.md` §2. | WP6 docs task | Fixed: README "Demo media" |
| 2 | major | `src/content/projects/song.mdx` | `cover` omitted although `src/assets/projects/song/cover.webp` now exists. Wire `cover: ../../assets/projects/song/cover.webp`. | WP4 case-study task | open |
| 3 | minor | `package.json` | Document why `overrides.rollup` points at `@rollup/wasm-node` (Windows WDAC blocks the native binary). | WP6 docs task | Fixed: README "Toolchain notes" |
| 4 | minor | `playwright.config.ts` | `--host 127.0.0.1` deviation is accepted; keep baseURL in sync. | accepted | ok |
| 5 | minor | `src/content/projects/song.mdx` | Placeholder body wording differs from plan; align when the full case study is written. | WP4 | open |

## From WP1 code-quality review

### Fixed

- **major** `src/content.config.ts` — `z.string().url()` accepted `javascript:`/`data:`. Added `httpUrl` (http/https only) for `links`. Added `mediaSrc` for `demo` media.
- **major** `src/content.config.ts` — `demo` was not discriminated on `mode`. Replaced with `z.discriminatedUnion('mode', ...)`; `video` requires `video`, `iframe` requires `src`. (No iframes rendered; `status` now includes `completed`.)
- **major** `tests/unit/project-utils.test.ts` — `getFeatured` featured-wins unpinned; missing `filterByTag` unknown-tag/whitespace/case, sort-stability for equal order+title, draft filtering. Tests added.
- **major** `package.json` — `overrides.rollup` undocumented. Documented in README + here (Windows WDAC blocks native Rollup; wasm `@rollup/wasm-node@4.70.0`; keep version aligned).
- **minor** `src/lib/project-utils.ts` — `getFeatured` returned an unfeatured fallback. Now returns `undefined` unless a featured project exists.
- **minor** `src/lib/project-utils.ts` — `collectTags` kept first-seen casing + locale-sensitive sort; `filterByTag` didn't trim. Normalized display casing, `en` collation, trim; stack entries trimmed. Added `getPublishedProjects`.
- **minor** `src/lib/project-utils.ts` — `ProjectDataShape` hand-duplicated schema. Replaced with minimal structural `ProjectMeta`; only required fields.
- **minor** `astro.config.mjs` / `src/data/site.ts` — empty `PUBLIC_SITE_URL` accepted; `??`. Empty/whitespace → fallback; single `PUBLIC_SITE_URL` read.
- **minor** `README.md` — placeholder title in `src/pages/index.astro`; README had no install/dev/test instructions. README rewritten. `index.astro` placeholder replaced in WP2 (pending WP2 commit; verify).
- **nit** `.gitignore` — `.wrangler/` + `.dev.vars` added.
- **nit** `src/content.config.ts` — `seo.title`/`description` unbounded; `secondaryLabel` without `secondarySource`. Bounds added; `refine` added; `coverAlt` added; `seo.image` added. Sitemap redundant 404 filter removed.

### Still open (not blocking; scheduled)

- **minor** `.nvmrc` `22` vs `engines`. Environment is Node 22.17.1; `@astrojs/sitemap` prefers `>=22.22.1` but builds. Left `.nvmrc` `22`, documented in README. (No forced `engines` to avoid breaking installs on this machine.)
- **minor** `tests/e2e/home.spec.ts` red until WP3 home page; `test:a11y`/`test:lighthouse` files arrive in WP5. Unchanged.
- **nit** `astro.config.mjs` `loadEnv` uses `NODE_ENV`, reads any prefix. Only `PUBLIC_SITE_URL` consumed; acceptable.
- **nit** site-URL fallback still duplicated across `astro.config.mjs`, `src/data/site.ts`, `src/pages/robots.txt.ts`. Single shared constant not yet extracted.

## Carried forward from WP1 re-verification (WP3)

- **`getFeatured` contract changed** to return `undefined` unless a featured project exists. WP3 home must handle the no-featured case explicitly and avoid listing the same project in `more` (when `featured` is undefined, don't promote `ordered[0]` while still slicing `more` from index 0).
- `getFeatured` does not filter drafts; call it with published projects. (`sortProjects` doc covers this; consider `getPublishedProjects`.)
- Plan Task 6/8 class names `.card`/`.tag`/`.eyebrow` do **not** exist in the new `global.css`; style to actual tokens/classes.
- `seo.image` and `coverAlt` already in schema. `coverAlt` currently optional; WP4 should always provide it when `cover` is set.
- `tests/e2e/a11y.spec.ts` in plan references a `summary[aria-label="Open menu"]` mobile menu; the WP2 rail has no such control. WP5 must assert the actual mobile structure.

## Anti-slop audit follow-ups (apply to `src/styles/global.css` in WP5/this branch)

- `.prose h3` → Instrument Sans 600, 1.25rem, line-height 1.3 (not serif). 
- blockquote rule → `var(--line)` or 1px ink, not accent. 
- Replace hardcoded `2px` border-radius with `var(--radius-control)`. 
- `.container-page` centering vs DIRECTION "left aligned, never centered" — confirm intent.

## Restyle full gate (Task 12, 2026-12-06, fresh runs, Windows `cmd /c`)

Evidence for the restyle (`feat/portfolio` @ Task 11). On Windows npm goes
through `cmd /c`: PowerShell otherwise surfaces `npm.ps1`
`NativeCommandError` noise. Playwright was run via `npm run test:e2e`
(build + `playwright test`), not `npm run test:e2e -- --grep`.

| Command | Result |
| --- | --- |
| `cmd /c npm ci` | Passed: `added 843 packages, and audited 850 packages`. `EBADENGINE` warnings: `sitemap@10.0.0` requires Node `>=22.22.1`, `undici@8.14.1` requires `>=22.19.0`; current Node v22.17.1 / npm 11.11.0. |
| `cmd /c npm run check` | Passed: `Result (64 files): 0 errors, 0 warnings, 1 hint` (hint: unused `esc`, `tools/generate-brand-assets.mjs:35`, ts6133). |
| `cmd /c npm test` | Passed: 2 test files, 18 tests. |
| `cmd /c npm run test:e2e` | Passed: 82 tests (build included; axe a11y scans are in this suite). |
| `cmd /c npm run build` | Passed: 5 pages built. |
| `cmd /c npm run test:lighthouse` | Task 12 (historical): **failed (exit 1), twice, identical:** CLS `0.1153372115581582` on `/projects/` vs `<= 0.05` assertion. Superseded by Task 13 (`1bfcacb`): fresh `npx lhci autorun` exit 0 and fresh `cmd /c npm run test:lighthouse` exit 0 in the 2026-12-06 docs session, `/projects/` CLS `0.000300945176762058` (0.1153→0.0003). See R1 below. |
| `cmd /c npm run check:links` | Passed: `Successfully scanned 31 links`. |

| # | Sev | File | Finding | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| R1 | major | Lighthouse CI (`/projects/`) | Was: `cumulative-layout-shift` 0.1153372115581582 exceeded the configured `<= 0.05` assertion; `npm run test:lighthouse` exited 1 (Task 12, reproduced identically on a second fresh run, 2026-12-06). Fixed by Task 13 (`1bfcacb`) metric-matched `@font-face` (`Instrument Sans Fallback`, `local("Segoe UI")`): `/projects/` CLS 0.1153→0.0003. Fresh evidence in the 2026-12-06 docs session after a fresh build (exit 0): `npx lhci autorun` exit 0 and `cmd /c npm run test:lighthouse` exit 0, fresh `/projects/` CLS `0.000300945176762058`. On Windows `npm run test:lighthouse` via `npm.ps1` can show `NativeCommandError` but native exit 0. Caveat: `local("Segoe UI")` is not guaranteed on Linux/CI → verify CLS in CI before treating R1 as closed there. | Task 13 fix; CI verification pending | Fixed locally (Windows); verify in CI |

Restyle documentation notes (this task):

- Visual language is now the reference-derived rose/dark system with
  cards/pills/shadows/icons (`docs/design/DIRECTION.md`); the superseded
  operations-manual directions above (left rail, rows-not-cards, no-pill /
  no-shadow bans, `.card`/`.tag` "do not exist" notes) no longer apply.
- `experience` (`id="experience"`) is labelled Education & Certifications;
  no employment is claimed. Legacy hero classes (`.hero`, `.hero-display`,
  `.hero-name`, `.hero-readout`, `.hero-intro`, `.fact-table`,
  `.hero-reveal`) are removed; `.hero-enter` is the current entrance class.
- No fake media (generated `MK` monogram and `cover.webp` plates only,
  `link-only` demos; README media-capture steps unchanged), no EmailJS
  (`mailto:` compose, no fake delivery), no copied assets (reference tracks
  no license — all rights reserved; layout/tokens reimplemented in our own
  code; generic inline SVG icons, NOTICE required if an icon set is ever
  vendored). Kept: no-iframe, security headers, SEO/JSON-LD.
- Fonts (actual, reconciled with `DIRECTION.md`): global `--font-sans` is
  Instrument Sans + metric-matched `Instrument Sans Fallback`
  (`local("Segoe UI")`, Task 13 `1bfcacb`), with Instrument Serif
  (`--font-display`) for case-study display headings. The former
  DIRECTION "home: system sans, no webfont" note was incorrect and has
  been corrected to match `src/styles/global.css`. Do not change the
  sans stack to system-only without re-verifying CLS.
- The model cannot visually verify screenshots or pixels. Verification is
  CSS/DOM assertions, axe, horizontal-overflow checks at 375/768/1280px,
  Lighthouse, and unit/e2e tests — not visual inspection. Lighthouse:
  Task 12 CLS failure superseded by Task 13 (`1bfcacb`, 0.1153→0.0003);
  fresh `npx lhci autorun` exit 0 in the 2026-12-06 docs session (see R1).
  CLS caveat preserved: `local("Segoe UI")` is not guaranteed on
  Linux/CI → verify in CI.
