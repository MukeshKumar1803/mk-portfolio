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
