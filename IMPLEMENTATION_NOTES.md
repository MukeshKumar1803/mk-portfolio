# Implementation notes and amendments

This repository is the **execution copy** of the planning pack in
`docs/superpowers/`. Where this file conflicts with the plan, **this file wins**.

## 1. Identity corrections (from the real resume)

| Field | Correct value |
| --- | --- |
| Email | `mukeshkumar924725@gmail.com` |
| CGPA | `8.34` |
| Location | Hyderabad, India |
| GitHub | `https://github.com/MukeshKumar1803` |
| Education | B.Tech CSE, St. Martin's Engineering College, Hyderabad, Expected 2027, Current CGPA 8.34; Intermediate (MPC), Sri Chaitanya Junior Kalasala, 2023, 93%; SSC, Shanti Vidya Niketan High School, 2021, GPA 10/10 |
| Certifications | OCI AI Foundations Associate (Oracle University, Dec 2026), Aviatrix ACE Multicloud Network Associate (Aviatrix, Inc., Jan 2026), Automation Anywhere Certified Advanced Automation Professional (Automation Anywhere, Feb 2026) |

The planning pack was written before the resume was available and contains
`mk1078773@email.com` and `CGPA 8.45`. Any such value in the plan or content spec
is superseded by this table.

The resume was replaced on 2026-12-08; the authoritative copy is
`public/resume/Mukesh-Kumar-Resume.pdf`, and public content was synced from it
(Tasks 1–6). The phone number stays PDF-only and never enters public content.

## 2. Media is not available yet

There is no Song screen recording or screenshot set in this workspace, and no demo
account credentials. Do **not** fabricate product screenshots or a tour video.

Therefore, for the first release:

- `song.mdx` uses `demo: { mode: link-only, note: ... }`.
- `song.gallery` is `[]`.
- `song.cover` is a generated typographic `cover.webp` (sharp), not a fake UI shot.
- The case-study E2E test must **not** assert a `<video>`, a poster, captions, or
  the "Screens" heading.
- `DemoPlayer.astro` and `Gallery.astro` are still implemented and tested by build
  type-checking so media can be dropped in later. Document the capture steps in
  `README.md`.

When real media is captured, switch `demo.mode` to `video`, fill `video`, `webm`,
`poster`, `captions`, and `gallery`, then restore the video/gallery assertions.

## 3. Deployment is out of scope for this session

`gh` is not installed and no Cloudflare credentials are available. Do **not** run
`gh repo create`, `wrangler pages deploy`, or any publish command. Build and test
locally only. The deployment runbook stays in the repository for later use.

Git: initialize `main`, then work on branch `feat/portfolio`. Commit after each
work package. Do not push.

## 4. Canonical URL

Keep the fallback `https://mukesh-portfolio.pages.dev` everywhere the plan uses it.
The Cloudflare project can be created later; the folder name `mk-portfolio` does not
change the URL.

## 5. First release scope

Ship Song as the featured project. A second case study (the offline RAG codebase
assistant from the resume) is added in the final work package, after the Song site is
green, to prove the multi-project content model. Do not add it earlier.

## 6. Verification gates

Every work package ends with the full gate, run fresh — no claim without a
fresh run. On Windows use `cmd /c npm ...`: PowerShell can otherwise surface
`npm.ps1` `NativeCommandError` noise for npm scripts. For Playwright use
`npx playwright test` (or `npm run test:e2e`, which builds first); do not use
`npm run test:e2e -- --grep`.

```powershell
cmd /c npm ci
cmd /c npm run check
cmd /c npm test
cmd /c npm run test:e2e
cmd /c npm run build
cmd /c npm run test:lighthouse
cmd /c npm run check:links
```

A package is not done while any of these fail, except the deliberately-red E2E tests
described by the plan's TDD sequence (the plan says which task turns them green).

Task 12 restyle gate (2026-12-06, fresh runs): `npm ci` passed (with
`EBADENGINE` warnings — Node v22.17.1 vs `sitemap@10` requiring `>=22.22.1`
and `undici@8` requiring `>=22.19.0`); `npm run check` passed (0 errors,
0 warnings, 1 hint: unused `esc` in `tools/generate-brand-assets.mjs`);
`npm test` passed (18 tests, 2 files); `npm run test:e2e` passed (82 tests,
including the axe accessibility scans); `npm run build` passed (5 pages);
`npm run check:links` passed (31 links). At that time
`npm run test:lighthouse` **failed** (exit 1) twice with the identical
result: CLS 0.1153372115581582 on `/projects/` against a `<= 0.05` assertion.
That Task 12 result is superseded: Task 13 (`1bfcacb`) added a metric-matched
`@font-face` fallback (`Instrument Sans Fallback`, `local("Segoe UI")`),
taking `/projects/` CLS 0.1153→0.0003. Fresh runs in this docs session
(2026-12-06, after a fresh `cmd /c npm run build`, exit 0):
`npx lhci autorun` exited 0 and `cmd /c npm run test:lighthouse` exited 0,
with fresh `/projects/` CLS 0.000300945176762058. On Windows,
`npm run test:lighthouse` via `npm.ps1` can show `NativeCommandError` noise
even when the native exit code is 0 — use `npx lhci autorun` or
`cmd /c npm run test:lighthouse`. CLS caveat: `local("Segoe UI")` is not
guaranteed on Linux/CI, so verify CLS in CI. The non-Lighthouse Task 12
results above are historical Task 12 runs, not re-run in this docs session.

Verification limits: the model cannot visually verify screenshots or
pixels. Restyle verification is CSS/DOM assertions in the Playwright suite,
axe scans, horizontal-overflow checks at 375/768/1280px, Lighthouse, and
unit tests — not visual inspection of rendered pages.

## 7. Visual direction — SUPERSEDED by the 2026-12-06 restyle (see §9)

The content formerly in this section (the cool-fog/ultramarine "operations
manual" direction, left rail, project rows, and its bans on pills, shadows,
and cards) is **superseded in full** by the reference-derived restyle.
`docs/design/DIRECTION.md` was rewritten accordingly (Task 1,
`docs: rewrite visual direction`), and §9 below records the current
amendments. Where §7's old text and §9 conflict, §9 and `DIRECTION.md` win.
Do not implement against the old palette, rail, row layout, or bans.

Retained from this section: the `frontend-design` skill copied to
`.opencode/skills/` and `docs/skills/` remains Apache-2.0 (see its
`LICENSE.txt`); the plan's interfaces (component props, schema functions,
routes, tests) still hold. Brand assets, if regenerated from
`tools/generate-brand-assets.mjs`, must follow the current rose/gray tokens
in `DIRECTION.md`, not the old ultramarine palette.

## 8. Résumé asset

The real PDF is stored at `public/resume/Mukesh-Kumar-Resume.pdf` and is linked from
the navbar/about sections, footer, and `site.resume`. Keep that path stable so the
deployment runbook and any printed links stay valid.

## 9. Restyle amendments (2026-12-06) — supersede §7 styling

Design: `docs/superpowers/specs/2026-12-06-portfolio-restyle-design.md`;
plan: `docs/superpowers/plans/2026-12-06-portfolio-restyle-plan.md`;
current visual spec: `docs/design/DIRECTION.md`. The home page now mirrors
the reference portfolio's layout and visual language in our own code:
fixed top navbar, single-page sections (`hero`, `about`, `skills`,
`experience`, `projects`, `contact`), rose accent with class-based dark
mode, rounded shadowed cards, tech pills, and inline SVG icons.

- **Provenance / no copied assets:** the reference repository tracks no
  license (all rights reserved). Take **no** verbatim code, copy, or assets
  (name, bio, résumé, avatar, logos, project images, EmailJS keys, social
  profiles) from it. Reimplement equivalent structure/tokens with our own
  data. Icons are generic inline SVG glyphs (`aria-hidden`, labels carry
  meaning); if Lucide or Simple Icons assets are ever vendored, keep their
  attribution NOTICE with them.
- **No EmailJS:** the contact form composes a `mailto:` in the visitor's
  mail app. No backend, no EmailJS keys, no fake "message sent" claim.
- **`experience` → Education & Certifications:** the nav slot and section
  keep `id="experience"` but are labelled Education & Certifications and
  contain only real education/certifications — no employment is claimed.
- **No fake media (extends §2):** hero avatar is the generated typographic
  `MK` monogram (no fabricated portrait); project covers are generated
  `cover.webp` plates, never presented as screenshots; demos stay
  `link-only` until real media exists. README "Demo media" capture steps
  are unchanged and still apply.
- **Kept:** no iframes / no embedded video players, security headers
  (`public/_headers`), SEO/JSON-LD/canonical URLs, case-study routes,
  static Cloudflare deploy, accessibility (keyboard, focus, skip link,
  `prefers-reduced-motion`), and the honesty rules (evidenced skills and
  metrics only, sentence case, real links only — `Live demo`/`Source`
  render only when a real link exists).
- **Legacy hero classes removed:** `.hero`, `.hero-display`, `.hero-name`,
  `.hero-readout`, `.hero-intro`, `.fact-table`, and `.hero-reveal` no
  longer ship (asserted in `tests/e2e/restyle-sweep.spec.ts`). `.hero-enter`
  in `Hero.astro` is the current entrance-animation class and stays.
- **Fonts (actual):** global `--font-sans` is `"Instrument Sans",
  "Instrument Sans Fallback", ui-sans-serif, system-ui, sans-serif`
  (`src/styles/global.css`); `Instrument Sans Fallback` is the
  metric-matched `@font-face` using `local("Segoe UI")` (weights 400/500/600)
  added in Task 13 (`1bfcacb`). Case studies use Instrument Serif
  (`--font-display`) for display headings with `--font-sans` body text.
  This corrects any earlier "home is system sans / no webfont" note in
  `DIRECTION.md`: the home page uses the global sans stack above. Do not
  change `--font-sans` to a system-only stack without re-verifying CLS.
  CLS caveat: `local("Segoe UI")` is not guaranteed on Linux/CI → verify
  CLS in CI.
- **Verification limits:** the model cannot visually verify screenshots or
  pixels. The restyle is verified via CSS/DOM assertions, axe, overflow
  checks at 375/768/1280px, Lighthouse, and unit/e2e tests — not by eye.
  The Task 12 Lighthouse CLS failure on `/projects/` is superseded by
  Task 13 (`1bfcacb`, CLS 0.1153→0.0003); fresh `npx lhci autorun` exit 0
  in the 2026-12-06 docs session is recorded in §6 and
  `docs/verification/REVIEW_FINDINGS.md`, subject to the `Segoe UI`/CI
  caveat above.
