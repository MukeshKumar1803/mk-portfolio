# Implementation notes and amendments

This repository is the **execution copy** of the planning pack in
`docs/superpowers/`. Where this file conflicts with the plan, **this file wins**.

## 1. Identity corrections (from the real resume)

| Field | Correct value |
| --- | --- |
| Email | `mukeshkumar924725@gmail.com` |
| CGPA | `8.34` |
| Location | Hyderabad, India |
| GitHub | `https://github.com/mk90909876-art` |
| Education | B.Tech CSE, St. Martin's Engineering College, expected 2027 |
| Certifications | OCI AI Foundations Associate (Dec 2026), Aviatrix ACE Multicloud Network Associate (Jan 2026), Automation Anywhere Certified Advanced Automation Professional (Feb 2026) |

The planning pack was written before the resume was available and contains
`mk1078773@email.com` and `CGPA 8.45`. Any such value in the plan or content spec
is superseded by this table.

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

Every work package ends with:

```powershell
npm run check
npm test
npm run build
npm run test:e2e
```

A package is not done while any of these fail, except the deliberately-red E2E tests
described by the plan's TDD sequence (the plan says which task turns them green).

## 7. Visual direction (supersedes plan styling)

`docs/design/DIRECTION.md` is the authoritative visual spec. It was written after
applying Anthropic's `frontend-design` skill (copied to `.opencode/skills/` and
`docs/skills/`, Apache-2.0) and it deliberately replaces the plan's palette,
typography, and card patterns, which contained named AI-slop tells.

Where they conflict:

- Palette: cool fog `#EDEFF2` + ultramarine `#1D33C4`, not cream + terracotta.
- Type: Instrument Serif + Instrument Sans, not Syne + Outfit.
- Layout: a 160px desktop navigation rail, project rows and ruled tables, not a
  centered hero with a rounded card kit.
- Bans: tracked all-caps eyebrows, pill/chip kits, middle-dot meta strings, shadows,
  gradients, glassmorphism, arrow glyphs on every link, numbered 01/02/03 markers,
  per-section fade-ups.

The plan's interfaces (component props, schema functions, routes, tests) still hold.
Restyle around them; do not silently reintroduce the old tokens.

Brand assets must be regenerated from `tools/generate-brand-assets.mjs` with the
direction's palette. The Song cover is a paper-ground plate with an ultramarine arc,
not the earlier dark card.

## 8. Résumé asset

The real PDF is stored at `public/resume/Mukesh-Kumar-Resume.pdf` and is linked from
the rail, footer, and `site.resume`. Keep that path stable so the deployment runbook
and any printed links stay valid.
