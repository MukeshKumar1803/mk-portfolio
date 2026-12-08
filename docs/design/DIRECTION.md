# Visual direction — reference-derived "rose"

**Status:** Current authoritative visual spec for `mk-portfolio`.
**Supersedes:** The previous "Operations manual" direction in this file is
**superseded** in full — its ultramarine palette, serif display treatment,
left desktop rail, project rows (not cards), no-shadow/no-pill rules, and
single hero-reveal motion no longer apply. Do not implement against that
direction. The retained principles from it are listed under
[Retained rules](#retained-rules); everything visual is replaced below.

**Reference:** layout and visual language only, derived from the reference
portfolio named in
`docs/superpowers/specs/2026-12-06-portfolio-restyle-design.md`
(`https://sonwane-shivani-portfolio.vercel.app/` /
`https://github.com/sonwaneshivani/sonwane-shivani-portfolio`). We mirror
structure and tokens in our own code and with our own data. We do not copy
the reference's identity, content, assets, or keys (see
[Provenance and honesty](#provenance-and-honesty)).

**Stack context:** Astro 5 + Tailwind CSS 4 + TypeScript + content
collections, no client framework. Vanilla Astro-native scripts only
(theme, nav, typewriter, active-section, mailto-compose). No React runtime,
no EmailJS.

## Brief

- **Subject:** Mukesh Kumar, full-stack developer. Real projects: `Song`
  (music PWA) and `Codebase Assistant` (local RAG pipeline), kept in the
  content model with their verified facts.
- **Audience:** a recruiter scanning the single-page home, and an engineer
  who opens a case study to check the work is real.
- **Job:** one-page scroll that looks and behaves like the reference —
  fixed top nav, rose accent, light/dark, smooth scroll, entrance and
  hover motion, rounded shadowed cards, pills, icons — with our own
  content and honesty rules intact.
- **Constraint:** static, fast, accessible, no third-party scripts, no
  iframes, SEO/JSON-LD retained, case-study routes retained.

## Token system

### Color

| Token | Value / class | Use |
| --- | --- | --- |
| Accent | `rose-500` `#f43f5e` | Primary accent: active nav, headings' accent word, icons, primary buttons, links on emphasis. |
| Accent hover | `rose-600` | Hover state for accent buttons/links. |
| Accent dark | `rose-400` | Accent text/icons in dark mode. |
| Accent soft pill | `rose-100` background with `rose-600` text | Skill/tech pills and soft accent fills. |
| Page ground | `bg-white dark:bg-gray-900` | Page background, light and dark. |
| Ink | `text-gray-900 dark:text-gray-100` | Primary text. |
| Raised surfaces | `bg-gray-50`, `dark:bg-gray-800`, `dark:bg-gray-950` | Cards, alt sections, footer/deeper surfaces. |
| Rules | `border-gray-200 dark:border-gray-700` | Card, section, and footer borders. |

- Single accent only (rose). No gradients — solid colors only.
- Muted/secondary text uses the gray scale (`gray-500`/`gray-400` as the
  muted step in light/dark respectively), never a second hue.
- Focus indicators must be visible in both modes and must not rely on
  color alone.

### Dark mode (Tailwind 4, class-based)

- Declare the class variant with Tailwind 4 `@custom-variant dark` and
  toggle a `.dark` class on `<html>`. Set `color-scheme` for the active
  scheme (`light` / `dark`) so native controls and scrollbars follow.
- Resolution order: persisted user choice (`localStorage`) → system
  preference (`prefers-color-scheme`) → light.
- No FOUC: a small inline script in `<head>` applies `.dark` (and
  `color-scheme`) before first paint, reading storage then the media
  query. The toggle (`aria-pressed`, sun/moon icon with an accessible
  label) persists the choice and follows system changes only while no
  explicit choice is stored.
- Dark tokens: `dark:bg-gray-900` page, `dark:text-gray-100` ink,
  `dark:bg-gray-800`/`dark:bg-gray-950` surfaces,
  `dark:border-gray-700` rules, `rose-400` accent.

### Radius, shadow, motion tokens

- Radius: `rounded-xl` (large cards/panels), `rounded-lg` (cards,
  buttons, inputs), `rounded-md` (small controls), `rounded-full`
  (pills, avatar/monogram chips).
- Shadow: `shadow-md` at rest, `hover:shadow-xl` on interactive cards.
- Interactive affordance: `hover:scale-105` on cards where the reference
  scales them (respect reduced motion, below).
- Transitions are short and transform/opacity-based (entrance reveal,
  hover lift/scale, active-nav underline). Nothing animates layout.

### Type

- **Global / home (actual):** `--font-sans` is `"Instrument Sans",
  "Instrument Sans Fallback", ui-sans-serif, system-ui, sans-serif`
  (`src/styles/global.css`), applied site-wide including the home page
  body. Instrument Sans is self-hosted (Fontsource 400/500/600 imports);
  this corrects the former "home: system sans, no webfont" note, which
  did not match the shipped CSS. `Instrument Sans Fallback` is a
  metric-matched `@font-face` (400/500/600) built on
  `local("Segoe UI")` with `size-adjust` and ascent/descent overrides for
  Instrument Sans, added in Task 13 (`1bfcacb`) to remove the font-swap
  CLS on `/projects/` (0.1153→0.0003); once Instrument Sans loads it is
  used exactly as before. Do not change `--font-sans` to a system-only
  stack without re-verifying CLS — the system-sans-only swap is what
  produced the original CLS failure. CLS caveat: `local("Segoe UI")` is
  not guaranteed on Linux/CI (there the fallback family has no face and
  the stack falls through to `system-ui`), so verify CLS in CI.
- **Case studies (actual):** Instrument Serif (`--font-display:
  "Instrument Serif", Georgia, serif`) for case-study display titles and
  prose `h2`s, with the global `--font-sans` stack for body text
  (`/projects/<slug>/` titles/body, `src/styles/global.css`). Whatever is kept must stay
  legible and meet contrast in both modes.
- Code: system monospace, only inside `pre`/`code`.
- Scale follows the reference's utility scale (e.g. section H2
  `text-2xl md:text-4xl`, hero display larger and extrabold) rather than a
  bespoke clamp system. Body copy stays readable, max line length only
  where prose needs it (case studies).

### Layout containers and page geometry

- Content widths: `max-w-5xl` (narrow centered sections such as About),
  `max-w-6xl`, and `max-w-7xl` (page/nav container). Pick per section to
  match the reference density; never hard-code pixel widths.
- Fixed top navigation overlays the page, so `<main>` carries `pt-20`
  and every anchored section carries `scroll-mt-20` so targets are not
  hidden under the fixed nav.
- Page-wide: `overflow-x` guard (`overflow-x: hidden` on the root) plus
  `min-w-0` / `overflow-wrap` discipline inside cards and pills, so long
  emails, URLs, and tech lists never create horizontal scrolling at
  375 / 768 / 1280px.
- Smooth scrolling: `scroll-behavior: smooth` on the root, disabled
  under `prefers-reduced-motion` (see Motion).
- Spacing: generous section padding (`py-16`–`py-24` range); centered
  section intros where the reference centers them.

## Page structure

Single-page home `/`, in this order. Anchor `id`s are the six section ids
(`hero`, `about`, `skills`, `experience`, `projects`, `contact`); Navbar
and Footer render outside `<main>` sections.

| Order | Section | `id` | Notes |
| --- | --- | --- | --- |
| 1 | Navbar | — (fixed) | See below. |
| 2 | Hero | `hero` | |
| 3 | About | `about` | |
| 4 | Skills | `skills` | |
| 5 | Education & Certifications | `experience` | Nav slot keeps `id=experience` but is labelled Education & Certifications. |
| 6 | Projects | `projects` | Links into our `/projects/<slug>/` case studies. |
| 7 | Contact | `contact` | mailto-compose; no EmailJS. |
| 8 | Footer | — | |

Restyle sweep: the same tokens apply site-wide — home, `/projects`,
case-study pages, and 404 — while case-study routes, content model, and
SEO contracts are kept.

### Navbar

- Fixed top bar: `bg-white/90 dark:bg-gray-900/90 backdrop-blur` with a
  bottom border (`border-gray-200 dark:border-gray-700`), inner container
  `max-w-7xl`.
- Content: monogram/logo wordmark, six section links in order
  (Home/`hero`, About/`about`, Skills/`skills`,
  Education & Certifications/`experience`, Projects/`projects`,
  Contact/`contact`), and the theme toggle.
- Active link: `rose-500` text plus a short underline bar (`h-0.5` rose),
  driven by scroll-spy; expose `aria-current` for the active section.
- Mobile: reference-style dropdown menu, implemented accessibly —
  button with `aria-expanded`/`aria-controls`, Esc closes, focus returns
  to the button, choosing a link closes the menu, fully keyboard
  operable. No native-`summary` assumptions.
- Nav links are real anchors to the section `id`s; with `scroll-mt-20`
  and `pt-20` they land correctly under the fixed bar at every width.

### Hero (`id="hero"`)

- Layout: `flex-col-reverse md:flex-row`, `min-h-[95vh]`-class tall hero,
  content on one side, monogram on the other, vertically centered.
- Type: H1 in the accent treatment, H2 extrabold naming the person
  (`Mukesh Kumar`), H3 rose typewriter line. Typewriter phrases must be
  evidenced roles only (e.g. full-stack developer, frontend, backend,
  AI/ML) — no invented titles or employers.
- Avatar: generated typographic monogram `MK` in a rounded (`rounded-xl`)
  tile. **No fabricated portrait/photo** — there is no real portrait.
- Scroll-down affordance: a small pill/chevron linking to `#about`
  (bounce animation, disabled under reduced motion).
- Entrance motion on load; see Motion for the reduced-motion contract.

### About (`id="about"`)

- Centered intro (`max-w-5xl`): two-tone section heading (accent word in
  `rose-500`), intro paragraph, italic quote drawn from real copy only.
- Three `rounded-xl shadow-md hover:shadow-xl hover:scale-105` cards
  with rose icons: **Education** (St. Martin's Engineering College,
  expected 2027, CGPA 8.34), **Building** (current project work —
  Song / Codebase Assistant; no employer is invented in place of a
  "current role"), and **Certifications** (real certificates only).
- Primary rose button linking to our résumé
  (`/resume/Mukesh-Kumar-Resume.pdf`).

### Skills (`id="skills"`)

- Heading plus summary line; skill groups (Languages / Frontend /
  Backend / Database / Tools / Concepts) rendered as `rounded-lg shadow`
  skill cards with rose icons and `flex-wrap` pill/card lists.
- **Evidence only:** skills come from our project stacks and About tech
  list. No items borrowed from the reference, no invented tools, and no
  proficiency percentages or rankings without a source.

### Education & Certifications (`id="experience"`)

- The reference's "Experience" slot is renamed **Education &
  Certifications**; the anchor stays `id="experience"` so nav/order
  contracts hold, but no employment is claimed anywhere in it.
- Layout: `grid md:grid-cols-2`, cards `rounded-xl shadow border`
  (`border-gray-200 dark:border-gray-700`).
- Content: real education (St. Martin's Engineering College, expected
  2027, CGPA 8.34) and real certifications (Oracle OCI AI Foundations
  Associate, Oracle University, Dec 2026; Aviatrix ACE Multicloud
  Network Associate, Aviatrix, Inc., Jan 2026; Automation Anywhere
  Certified Advanced Automation Professional, Automation Anywhere, Feb
  2026).
- No fabricated company logos, employer names, dates, or achievements.
  Where a logo/avatar tile is needed, use our generated monogram or no
  tile. Checkmarks and tech pills (`rounded-full`) may decorate real
  items only.

### Projects (`id="projects"`)

- Heading plus `grid md:grid-cols-2 xl:grid-cols-3` of project cards
  (`rounded-lg shadow-md hover:shadow-xl hover:scale-105`). With two
  current projects the grid naturally reads as two columns.
- Card anatomy: cover image area (`h-40`, `rounded`, our generated
  `cover.webp` only — see Retained rules), title, tagline, real
  metrics where the content model evidences them, tech pills
  (`rounded-full`, `rose-100`/`rose-600` or neutral gray), and actions.
- Actions are honest per project: `Live demo` / `Source` render only
  when a real link exists in the data; otherwise the action is
  `Read case study` into `/projects/<slug>/`. Never invent a demo or
  repository link.
- Keep `data-project-card` / `data-tags` filtering behavior from the
  existing projects UI; filtering must remain keyboard accessible.

### Contact (`id="contact"`)

- Layout: `grid md:grid-cols-2` — contact details one side, form card
  (`rounded-lg shadow border`) the other.
- Details: rose icons with labelled rows — real email
  (`mukeshkumar924725@gmail.com`), location (Hyderabad, India), and
  socials that exist (Email, GitHub
  `https://github.com/MukeshKumar1803`). No LinkedIn/LeetCode or other
  profiles are invented.
- Form: Name / Email / Message fields with visible labels, and a rose
  submit that **composes a `mailto:`** (`subject`/`body` built from the
  fields) and opens the user's mail client. **No EmailJS, no backend,
  no fake "message sent" success state** — copy must not claim delivery.
- Client-side validation messages are text, associated with their
  fields, and operable by keyboard.

### Footer

- Top border (`border-gray-200 dark:border-gray-700`), centered stack:
  "Designed and developed by Mukesh Kumar", `© year` line, and social
  icon links (Email, GitHub) with accessible labels.
- Real links only; no tracked all-caps microcopy.

## Motion

- **Entrance:** sections/cards reveal on entry (fade/slide, short,
  ease-out). Opacity/transform only; reserve layout space so reveals
  never cause CLS.
- **Hover:** `hover:shadow-xl` and `hover:scale-105` on cards;
  accent-shift (`rose-500` → `rose-600`) on primary actions; active-nav
  underline. Transitions on transform/opacity/color only.
- **Typewriter:** loops phrases with a `|` caret, behind an
  `aria-hidden` animated span, accompanied by one static sentence that
  carries the same meaning for assistive tech; reserve the line's
  height so text swapping causes no CLS.
- **Reduced motion** (`prefers-reduced-motion`): entrance animations,
  hover scaling, the scroll-down bounce, smooth scrolling, and the
  typewriter are all disabled. The typewriter renders its first phrase
  as static text. Content must be fully present and readable with all
  motion off — nothing is revealed-only-by-animation.

## Icons

- Inline SVG icons (`aria-hidden="true"`; the adjacent label carries the
  meaning), rose-tinted where the reference uses rose icons. Link icons
  always pair with visible or `sr-only` text labels.
- Generic glyphs drawn in our own code are preferred. If Lucide or
  Simple Icons assets are vendored, keep the attribution NOTICE with
  them; no uncredited icon sets.
- No reference-repo assets, logos, or screenshots are used, branded or
  otherwise.

## Provenance and honesty

- **Mirror layout + visual language, not content.** Do not copy the
  reference's name, bio, education, employers, hackathons, résumé PDF,
  avatar, company logos, project images, social profiles,
  EmailJS keys, or any other content.
- The reference repository tracks no license (all rights reserved):
  take **no verbatim code, copy, or assets** from it. Reimplement
  equivalent structure in our own code.
- **Own data** used instead: `Mukesh Kumar`,
  `mukeshkumar924725@gmail.com`, `https://github.com/MukeshKumar1803`,
  repo `mukesh-portfolio`, résumé
  `public/resume/Mukesh-Kumar-Resume.pdf`, St. Martin's Engineering
  College (expected 2027, CGPA 8.34), and the three certifications
  listed under Education & Certifications. Project facts/metrics stay
  as verified in the content model (`Song`: `320 kbps` / `5` / `3` /
  `100`; `Codebase Assistant`: `20 tok/s` / `0` / `3B/7B` /
  `AST-aware`) — no new metrics, accuracy, user-count, or benchmark
  claims are invented for the restyle.
- Sentence case for copy and labels; clean labels without tracked
  all-caps (there is **no `.eyebrow` all-caps requirement** — the old
  eyebrow pattern is removed, and section headings stand alone).
- Mark design intent as design intent: anything aspirational (e.g.
  planned media or metrics) is labelled as such, never presented as
  shipped fact.

## Retained rules

From the superseded direction, these rules survive unchanged:

- **No gradients.** Solid rose/gray colors only.
- **No `<video>`, no iframes.** No embedded players or third-party
  frames anywhere (including case studies); demos are `link-only`.
- **No fake media.** No fabricated portrait (hero uses the generated
  `MK` monogram), screenshots, video, or metrics. Project covers are
  the generated `cover.webp` plates; media renders only when real
  media exists in the data (`demo.mode: link-only` until then).
- **SEO** retained: per-page titles/descriptions, canonical URLs,
  JSON-LD, security headers, static Cloudflare deploy.
- **Accessibility:** keyboard operable throughout (nav, mobile menu,
  theme toggle, filters, form), visible focus, `aria` labelling,
  skip link, `prefers-reduced-motion` honored, WCAG-conscious contrast
  in both modes.
- **No horizontal overflow** at mobile/tablet/desktop widths
  (root `overflow-x` guard, `min-w-0`, wrapping pills/text).
- **Honesty** in content (above): evidenced skills only, no invented
  employment or logos, no fake links or delivery claims.

## Adopted from the reference (explicit)

Adopt the reference's cards/pills/shadows/icons system wholesale as the
visual kit — `rounded-xl/lg/md` cards with `shadow-md` →
`hover:shadow-xl` (+ `hover:scale-105`), `rounded-full` tech pills,
rose icon chips, two-tone section headings, fixed `backdrop-blur` nav,
and the gray/rose token pairing — reimplemented in Astro/Tailwind 4
with our data. This adoption overrides the superseded direction's
"rows, not cards / no pills / no shadows" stance.

## Legacy classes and verification limits

- The superseded direction's hero classes (`.hero`, `.hero-display`,
  `.hero-name`, `.hero-readout`, `.hero-intro`, `.fact-table`,
  `.hero-reveal`) are removed and must not be reintroduced.
  `.hero-enter` in `Hero.astro` is the current entrance-animation class
  (with its reduced-motion reset), not a legacy class.
- The model working on this restyle cannot visually verify screenshots or
  pixels. Fidelity is therefore verified through CSS/DOM assertions in the
  Playwright suite, axe accessibility scans, horizontal-overflow checks at
  375/768/1280px, Lighthouse, and unit tests — never by claiming a visual
  inspection that did not happen. Gate results (including failures) are
  recorded in `docs/verification/REVIEW_FINDINGS.md`. The Task 12
  Lighthouse CLS failure on `/projects/` (0.1153372115581582, exit 1) is
  superseded by Task 13 (`1bfcacb`, metric-matched `@font-face`,
  CLS 0.1153→0.0003): fresh `npx lhci autorun` exit 0 and fresh
  `cmd /c npm run test:lighthouse` exit 0 in the 2026-12-06 docs session,
  fresh `/projects/` CLS `0.000300945176762058`. On Windows,
  `npm run test:lighthouse` via `npm.ps1` can show `NativeCommandError`
  but native exit 0. CLS caveat preserved: `local("Segoe UI")` is not
  guaranteed on Linux/CI → verify CLS in CI.

## Asset implications

- Hero media is the generated typographic monogram (no photo to source).
- Project covers remain the generated `cover.webp` plates, restyled to
  the rose/gray tokens; they are placeholders for real media, never
  presented as screenshots.
- OG/social imagery, if regenerated, uses the rose/gray tokens and real
  copy.
- Screenshots and tour video remain deferred until real Song media
  exists; `link-only` demos link out rather than embedding.
