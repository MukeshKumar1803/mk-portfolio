# Portfolio restyle to match reference — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure `mk-portfolio` `/` into a faithful single-page scroll clone of the reference portfolio's layout + visual language, styled in our own code, with our real data, keeping case-study routes, dark mode, motion, accessibility, SEO, and honesty.

**Architecture:** Keep Astro 5 + TypeScript + Tailwind CSS 4 + content collections + no client framework. Restructure `BaseLayout` to a fixed top `Navbar` + `pt-20`; single-page home `id`s `hero/about/skills/experience/projects/contact`; rose accent + gray scale; class-based dark; small vanilla Astro scripts (`theme.ts`, `nav.ts`, `typewriter.ts`, `active-section.ts`); restyle whole site; no copied assets; no EmailJS.

**Tech Stack:** Astro 5, TypeScript, Tailwind CSS 4, self-hosted/system fonts, vanilla JS islands, `@axe-core/playwright`, Vitest, Playwright, Lighthouse CI, Cloudflare Pages. No React runtime, no react-icons, no framer-motion, no EmailJS.

**Spec:** `docs/superpowers/specs/2026-12-06-portfolio-restyle-design.md`

## Global Constraints

- **Reference = layout + visual language, NOT content.** Do not copy Shivani's name, bio, education, employers, hackathons, resume, avatar, company logos, project images, LinkedIn/LeetCode, EmailJS keys, or no-license code verbatim.
- **Own data:** `Mukesh Kumar`, `mukeshkumar924725@gmail.com`, `https://github.com/mk90909876-art`, `mukesh-portfolio`, `public/resume/Mukesh-Kumar-Resume.pdf`, St. Martin's Engineering College / expected 2027 / CGPA 8.34, certs (Oracle OCI AI Foundations Associate Dec 2026; Aviatrix ACE Multicloud Network Associate Jan 2026; Automation Anywhere Certified Advanced Automation Professional Feb 2026). Keep verified `Song` + `Codebase Assistant` facts; `320 kbps`/`5`/`3`/`100`; `20 tok/s`/`0`/`3B/7B`/`AST-aware`.
- **No fabricated media/metrics.** No real portrait/screenshots/video; hero avatar = generated typographic monogram `MK`; covers = generated `cover.webp`; `demo.mode: link-only`; no `iframe`.
- **Honesty:** sentence case; no invented employment; no accuracy/user-count/benchmark claims; mark design intent.
- **No EmailJS secrets.** Contact = mailto-compose + Email/GitHub links; no fake delivery.
- **A11y + no slop additions retained.** Keyboard, focus, `aria`, reduced-motion, no horizontal overflow, `scroll-mt`, no tracked all-caps where reference uses clean labels, sentence case, real `href`. (This plan intentionally adopts reference **cards/pills/shadows/icons**.) Keep no-iframe + security headers + SEO/JSON-LD.
- **Accent `rose-500` (`#f43f5e`); `rose-600` hover; `rose-400` dark; `rose-100`/`rose-600`.** Tailwind4 `@custom-variant dark`. `darkMode` class; persisted + system + no FOUC.
- **Order:** Navbar, Hero, About, Skills, Education & Certifications (`id=experience`), Projects, Contact, Footer. `pt-20`, `scroll-mt-20`, `overflow-x:hidden`, `scroll-behavior:smooth`, `prefers-reduced-motion`.
- Build gates: `npm run check`, `npm test`, `npm run build`, `npx playwright test`, `npm run test:a11y`, `npm run test:lighthouse`, `npm run check:links`. `npx playwright test`, not `npm run test:e2e -- --grep`; on Windows use `cmd /c` for `npm run test:lighthouse`.
- Don't copy reference repo assets; attribution NOTICE if Lucide/Simple Icons used; generic inline SVG otherwise.

## Review Focus

1. **Reduced-motion + typewriter/dark/scroll animations** → must fully disable; static content; no CLS; `aria-hidden` + one static string.
2. **Dark-mode no-FOUC + persistence** → saved → system → light; `<html class="dark">` before paint; `color-scheme`; `aria-pressed`.
3. **Mobile menu keyboard + focus** → `aria-expanded`, Esc, focus return, links close; no `summary[aria-label="Open menu"]` assumption; keyboard.
4. **Missing data honesty** → no employment (`experience` = Education & Certifications); no real portrait (monogram); projects render `Live demo`/`Source` only when links exist; no fake logos/screenshots; `getFeatured` undefined handling.
5. **No-overflow + long content** at 375/768/1280 (rose pills, tech lists, long emails); `min-w-0`, `overflow-wrap`, `overflow-x`.
6. **Contact mailto-compose correctness** → builds `mailto:...?subject=&body=`; no sending; labels + validation; Email/GitHub links.
7. **Single-page `id`s + `scroll-mt` + `pt-20` + active-section** under fixed nav; section order; `hero` excluded from `more`.
8. **Existing case-study routes + SEO/JSON-LD + no-iframe + security headers** remain green after restyle; home E2E updated for new structure.

---

## File structure

**Created**
- `src/components/Navbar.astro` (or keep name `Header.astro`; one). *Choose `Header.astro`.* 
- `src/components/ThemeToggle.astro`
- `src/components/MobileMenu` (inside Header; no separate file)
- `src/components/Icon.astro` (inline SVG map)
- `src/components/sections/Hero.astro`
- `src/components/sections/About.astro`
- `src/components/sections/Skills.astro`
- `src/components/sections/Experience.astro`
- `src/components/sections/Projects.astro`
- `src/components/sections/Contact.astro`
- `src/components/Monogram.astro`
- `src/components/ProjectCard.astro` (restyled; keep `data-project-card`/`data-tags`; projects route reuses)
- `src/components/SkillCard.astro`
- `src/components/Pill.astro` (tech pill; not `.tag` slop ban; reference uses)
- `src/scripts/theme.ts`
- `src/scripts/nav.ts`
- `src/scripts/typewriter.ts`
- `src/scripts/active-section.ts`
- `src/scripts/mailto-compose.ts`
- `src/data/skills.ts`
- `src/data/certifications.ts` (exists; reuse)
- `docs/skills` attribution NOTICE if icons vendored

**Modified**
- `docs/design/DIRECTION.md` (rewrite; supersede operations-manual)
- `src/styles/global.css`
- `src/layouts/BaseLayout.astro` (fixed top header + `pt-20`, no left rail; restyle; keep SEO + head + skip-link + dark no-FOUC)
- `src/components/Header.astro` (restyle to reference Navbar; keep name)
- `src/components/Footer.astro`
- `src/components/ButtonLink.astro`, `SectionHeading.astro` (restyle rose; keep contracts)
- `src/pages/index.astro` (single-page sections)
- `src/data/site.ts` (`nav` order/labels/ids; hero data)
- `src/pages/projects/index.astro`, `src/pages/projects/[...slug].astro`, `src/pages/404.astro`, `src/pages/robots.txt.ts` (restyle; keep contracts)
- `src/components/ProjectCard.astro`, `MetricGrid.astro`, `Callout.astro`, `ArchitectureDiagram.astro`, `Gallery.astro`, `DemoPlayer.astro` (restyle; keep contracts)
- `tests/e2e/*`, `tests/unit/*` (adjust to new structure; keep honesty/SEO/no-iframe/a11y/overflow; add dark/reduced-motion/mobile; update WP5 "no menu toggle" + "no `.card`/`.tag`" assertions)
- `README.md`, `IMPLEMENTATION_NOTES.md`, `docs/verification/REVIEW_FINDINGS.md`

**Kept** schema, content, `project-utils`, `schema.ts`, `public`, `tools`, `wrangler`, `_headers`, `_redirects`, resume.

---

## Tasks

### Task 1: Rewrite visual direction
- **Files:** Modify `docs/design/DIRECTION.md`. 
- [ ] **Step 1:** Replace operations-manual doc with reference-derived direction (tokens rose/gray, dark class, radius/shadow, cards/pills/icons, fixed nav, single-page order, motion + reduced, system fonts for home, case-study fonts note). Keep honesty/no-fake/no-iframe/a11y. Mark old direction superseded. 
- [ ] **Step 2:** `git diff` review. No build change. **Commit `docs: rewrite visual direction`.**

### Task 2: Tailwind 4 token + dark foundation
- **Files:** `src/styles/global.css`. 
- [ ] **Step 1: Write test** (unit or e2e) asserting `html.dark` toggles tokens + no `.card` ban. Red. 
- [ ] **Step 2:** Add rose/gray tokens, `@custom-variant dark`, `.dark` vars, `color-scheme`, radius/shadow, `pt-20`, `scroll-mt-20`, `overflow-x`, `scroll-behavior` + reduced-motion reset, `backdrop-blur`, transitions, `.container-page` (`max-w-7xl`), `.card`, `.pill`, `.btn-rose`, `.btn-rose-outline`, `.sr-only`, `.skip-link`. Keep `.prose`. 
- [ ] **Step 3:** `npm run check && npm test && npm run build`. 
- [ ] **Step 4:** **Commit `feat: add rose/dark Tailwind 4 foundation`.**

### Task 3: Theme toggle + no-FOUC dark
- **Files:** `src/components/ThemeToggle.astro`, `src/scripts/theme.ts`, modify `src/layouts/BaseLayout.astro`. 
- [ ] **Step 1: Write e2e test** `tests/e2e/theme.spec.ts`: toggle flips `html.dark`, persists `localStorage`, no-FOUC (dark applied before paint), `aria-pressed`, keyboard, reduced-motion unaffected. Red. 
- [ ] **Step 2:** inline no-FOUC `<script>` reads `localStorage` + `prefers-color-scheme`; `ThemeToggle` sun/moon `aria-label`, `aria-pressed`; `theme.ts` toggles + persists; system listener. 
- [ ] **Step 3:** `npx playwright test tests/e2e/theme.spec.ts`. 
- [ ] **Step 4:** `npm run check && npm test`. 
- [ ] **Step 5:** **Commit `feat: add accessible persisted dark-mode toggle`.**

### Task 4: Restructure layout to fixed top Navbar
- **Files:** `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/scripts/nav.ts`, `src/scripts/active-section.ts`, `src/data/site.ts`. 
- [ ] **Step 1: Write e2e test** `nav.spec.ts`: fixed nav, logo, 6 links order, active `rose-500` + underline, `scroll-mt`, `pt-20`, mobile dropdown keyboard (`aria-expanded`, Esc, focus, close), `aria-current`. Red. 
- [ ] **Step 2:** Remove left rail; fixed top `Header` `bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b`, `max-w-7xl`, `py-4`, logo, links `text-sm font-medium`, active + `h-0.5 rose` bar, `ThemeToggle`, mobile dropdown; `<main class="pt-20">`. `nav.ts` mobile; `active-section.ts` scroll-spy. `site.nav` = `[{id:'hero',label:'Home'},{about...},{skills...},{id:'experience',label:'Education & Certifications'},{projects...},{contact...}]`. Footer restyle (`border-t`, "Designed and Developed by"→`Mukesh Kumar`, `© year`, socials; **no tracked all-caps; real links**). 
- [ ] **Step 3:** `npx playwright test`. 
- [ ] **Step 4:** `npm run check && npm test`. 
- [ ] **Step 5:** **Commit `feat: fixed top navbar, scroll-spy, accessible mobile menu, footer`.**

### Task 5: Hero section
- **Files:** `src/components/sections/Hero.astro`, `src/components/Monogram.astro`, `src/scripts/typewriter.ts`, modify `src/pages/index.astro`. 
- [ ] **Step 1: Write test** `hero.spec.ts`: `id=hero`, `min-h`, `flex-col-reverse md:flex-row`, h1 rose (not `dY...`), h2 `Mukesh Kumar`, h3 rose typewriter words (evidenced `Full-stack developer`, `Frontend`, `Backend`, `AI/ML`, `React/Node`, not invented roles), monogram `MK`, scroll-down `#about`, entrance motion + reduced-motion static, no fabricated avatar, `aria-hidden`. Red. 
- [ ] **Step 2:** implement; `typewriter.ts` (loop, `|`, reduced-motion first-static, no CLS, `aria-hidden` + static `p`). 
- [ ] **Step 3:** `npx playwright test tests/e2e/hero.spec.ts`. 
- [ ] **Step 4:** `npm run check && npm test`. 
- [ ] **Step 5:** **Commit `feat: hero with typewriter + monogram`.**

### Task 6: About section
- **Files:** `src/components/sections/About.astro`. 
- [ ] **Step 1: Write test** `about.spec.ts`: `id=about`, centered `max-w-5xl`, `About <rose>Me</rose>`, intro, cards `rounded-xl shadow-md hover:shadow-xl`, rose icons, **Education** (St. Martin's, 2027, CGPA 8.34), **Current Role**→**Building** (no employer invented; Song/Codebase), **Certifications** (real), italic quote (real), `View Resume` rose `/resume/...`. Hmm reference 3 cards; we have no employment; still 3 cards (Education / Building / Certifications). Red. 
- [ ] **Step 2:** implement. 
- [ ] **Step 3:** `npx playwright test tests/e2e/about.spec.ts`. 
- [ ] **Step 4:** `npm run check && npm test`. 
- [ ] **Step 5:** **Commit `feat: about section`.**

### Task 7: Skills section
- **Files:** `src/components/sections/Skills.astro`, `src/components/SkillCard.astro`, `src/data/skills.ts`. 
- [ ] **Step 1: Write test** `skills.spec.ts`: `id=skills`, `My <rose>Skills</rose>`, groups (Frontend/Backend/Data/AI & ML/Tools), `SkillCard rounded-lg shadow`, rose icon, flex-wrap, only evidenced items, no invented (no Spring/Java/Mongo unless ours... **NOT** reference items; use our stack), summary, reduced-motion. Red. 
- [ ] **Step 2:** implement; inline SVG icons. 
- [ ] **Step 3:** `npx playwright test tests/e2e/skills.spec.ts`. 
- [ ] **Step 4:** `npm run check && npm test`. 
- [ ] **Step 5:** **Commit `feat: skills section`.**

### Task 8: Education & Certifications (id=experience)
- **Files:** `src/components/sections/Experience.astro`. 
- [ ] **Step 1: Write test** `experience.spec.ts`: `id=experience`, `<rose>Career/Education</rose>`, renamed `Education & Certifications`, `grid md:grid-cols-2`, `rounded-xl shadow border`, **no fabricated logos/employers** (use our monogram or no logo; no `epam/isro` images), rose title, checks, tech pills, **no invented achievements/metrics**. Red. 
- [ ] **Step 2:** implement; reuse `src/data/certifications.ts` + education. 
- [ ] **Step 3:** `npx playwright test tests/e2e/experience.spec.ts`. 
- [ ] **Step 4:** `npm run check && npm test`. 
- [ ] **Step 5:** **Commit `feat: education & certifications section`.**

### Task 9: Projects section (reference cards) + restyle case studies
- **Files:** `src/components/sections/Projects.astro`, `src/components/ProjectCard.astro`, `src/components/Pill.astro`, modify `src/pages/projects/*`, `src/components/MetricGrid.astro`. 
- [ ] **Step 1: Write test** `projects-restyle.spec.ts` + keep `projects.spec.ts`: `id=projects`, `My <rose>Projects</rose>`, `grid md:grid-cols-2 xl:grid-cols-3`, `rounded-lg shadow`, `h-40 rounded` image (our `cover`, no fake), tech pills, **`Live Demo`/`GitHub`→`Source`/`Read case study`** only when links; two items→2 cols; keep `data-project-card`/`data-tags`; filtering works; case-study no-iframe + SEO + honesty. Red. 
- [ ] **Step 2:** implement; `Song` + `Codebase Assistant`; links; restyle `[...slug]`, `/projects`, `MetricGrid`, `Callout`, `ArchitectureDiagram`, `Gallery`, `DemoPlayer`. 
- [ ] **Step 3:** `npx playwright test`. 
- [ ] **Step 4:** `npm run check && npm test`. 
- [ ] **Step 5:** **Commit `feat: reference-style projects + restyled case studies`.**

### Task 10: Contact (mailto-compose, no EmailJS)
- **Files:** `src/components/sections/Contact.astro`, `src/scripts/mailto-compose.ts`. 
- [ ] **Step 1: Write test** `contact.spec.ts`: `id=contact`, `Get In <rose>Touch.</rose>`, `grid md:grid-cols-2`, rose icons, Email `mukeshkumar924725@gmail.com`, Location `Hyderabad, India`, socials (Email/GitHub; no LinkedIn/LeetCode invented), `rounded-lg shadow border`, fields Name/Email/Message + labels, no required server, submit builds `mailto` (subject/body) + opens; **no EmailJS, no fake success**; own email + GitHub links; keyboard. Red. 
- [ ] **Step 2:** implement. 
- [ ] **Step 3:** `npx playwright test tests/e2e/contact.spec.ts`. 
- [ ] **Step 4:** `npm run check && npm test`. 
- [ ] **Step 5:** **Commit `feat: contact mailto-compose`.**

### Task 11: 404 + robots + restyle sweep + hardening
- **Files:** `src/pages/404.astro`, `src/pages/robots.txt.ts`, `src/styles/global.css`, tests. 
- [ ] **Step 1:** restyle 404; keep `noindex`, links. 
- [ ] **Step 2:** `npm run check && npm test && npm run build && npx playwright test && npm run test:a11y`. 
- [ ] **Step 3:** **Commit `feat: restyle 404 + hardening`.**

### Task 12: Full gate + docs
- **Files:** `README.md`, `IMPLEMENTATION_NOTES.md`, `docs/verification/REVIEW_FINDINGS.md`, `docs/design/DIRECTION.md`. 
- [ ] **Step 1:** `npm ci`, `npm run check`, `npm test`, `npm run test:e2e`, `npm run build`, `npm run test:lighthouse`, `npm run check:links`. (Windows `cmd /c`.) 
- [ ] **Step 2:** update docs (restyle, no-fake, no-EmailJS, no copied assets, license, **model can't visually verify screenshots**; verified via CSS/DOM + axe + overflow + Lighthouse; note can't see images). 
- [ ] **Step 3:** **Commit `docs: update restyle docs`.**

---

## Self-review

- **Spec coverage:** every resolved point (single-page order/ids; rose/dark; cards/pills/shadows; icons; typewriter; monogram; dark no-FOUC; mobile a11y; reduced-motion; contact mailto; no-copy; no-fake; honesty; keep case studies + SEO + no-iframe + gates) has a task. `experience`→Education & Certifications; skills evidence; scope whole site; mobile dropdown. 
- **Step scan:** each step is one action + check; test then impl then run then commit. 
- **Type consistency:** `id`s `hero/about/skills/experience/projects/contact`; `site.nav` order matches; component names `Header/Footer/ButtonLink/SectionHeading/ProjectCard/MetricGrid/Callout/ArchitectureDiagram/Gallery/DemoPlayer` match existing; `data-project-card`/`data-tags`/`data-filter` retained; `status` `completed` etc. 
- **Review focus:** 8 items mapped to tasks (T3/T4/T5 reduced-motion+typewriter; T3 no-FOUC; T4 mobile; T6/T8 honesty; T9 no-fake+links; overflow tests T4/T9/T11; T10 mailto; T9 ids+scroll + T11 SEO/no-iframe). 
- **Proportion:** plan maps to components; not a code transcript. 
- **Notes:** no fabricated media; reference no-license; can't visually verify without screenshots; model can't see images; WP tests to update for new structure.
