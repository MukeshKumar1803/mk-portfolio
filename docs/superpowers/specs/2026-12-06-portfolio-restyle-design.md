# Visual restyle to match a reference portfolio — design

**Status:** resolved; awaiting final approval. Nothing built yet. Reference:
`https://sonwane-shivani-portfolio.vercel.app/` / `https://github.com/sonwaneshivani/sonwane-shivani-portfolio`.
We **mirror layout + visual language**, not content.

## Intent

Make `mk-portfolio` look and behave like the reference: single-page scroll,
fixed rose accent, light/dark, smooth scroll, entrance + hover motion,
rounded shadowed cards, pills, icons. Keep our own data and honesty rules.

## What we learned from the reference

- **Stack:** React 19 + CRA + Tailwind CSS 3 + `darkMode: class` + framer-motion + react-scroll + react-simple-typewriter + react-icons + `@emailjs/browser`. Single page `pt-20`, sections `id`, `scroll-mt-20`, `overflow-x: hidden`, `scroll-behavior: smooth`.
- **Tokens:** `bg-white dark:bg-gray-900`, `text-gray-900 dark:text-gray-100`, `bg-gray-50/800/950`, borders `gray-200/700`, `rounded-xl/lg/md`, `shadow-md`, `hover:shadow-xl`, `hover:scale-105`, **accent `rose-500`** (`hover:rose-600`, `rose-400` dark, `rose-100/600` pills). Fonts = system sans. `max-w-5xl/6xl/7xl`. `text-2xl md:text-4xl` etc.
- **Sections order:** Navbar (`fixed`, logo, 6 links `hero/about/skills/experience/projects/contact`, active `rose-500` + underline bar, mobile dropdown, theme toggle, `max-w-7xl`, `backdrop-blur`), Hero (`flex-col-reverse md:flex-row`, `min-h-[95vh]`, h1 `rose`, h2 `extrabold`, h3 rose typewriter, avatar `rounded-xl`, scroll-down pill `animate-bounce`), About (centered, 3 `rounded-xl shadow` cards, rose icons, italic quote, rose `View Resume`), Skills (groups `fuchsia/blue/green/purple/yellow`, `SkillCard rounded-lg shadow`, rose icons, `flex-wrap`, summary), Experience (`grid md:grid-cols-2`, `rounded-xl shadow border`, logo `rounded-full`, rose company, checks, tech pills `rounded-full`), Projects (`grid md:grid-cols-2 xl:grid-cols-3`, `rounded-lg shadow`, `h-40 rounded` image, tech pills, rose `Live Demo` + outline `GitHub`), Contact (`grid md:grid-cols-2`, rose icons, socials, `rounded-lg shadow border` form, rose submit, EmailJS), Footer (`border-t`, "Designed and Developed by", centered `(c) year`, socials).
- **Reference license:** none tracked (all rights reserved). We reimplement equivalent structure in our own code.

## Goals

- Single-page home `/` with `id="hero|about|skills|experience|projects|contact"`, `pt-20`, smooth scroll, `scroll-mt-20`.
- Same visual tokens + components; light/dark class toggle; entrance/hover motion; `prefers-reduced-motion`.
- Keep **our** content model (Astro content collections) + real data + existing case-study routes; projects section mirrors reference cards but can link into our `/projects/<slug>/`.
- Keep accessibility + no horizontal overflow + CI gates.

## Non-goals / anti-goals / constraints

- **Do not copy reference identity/content**: Shivani's name, bio, education, employers, hackathons, resume PDF, avatar, company logos, project images, LinkedIn/LeetCode/EmailJS keys. Use `Mukesh Kumar`, real `mukeshkumar924725@gmail.com`, `github.com/mk90909876-art`, `mukesh-portfolio`, our resume, generated `cover.webp`, no fake media.
- **No fabricated metrics/screenshots.** Our `Song` + `Codebase Assistant` data stands.
- **Contact form:** can't reuse EmailJS secrets. Use `mailto` / a static no-backend contact (or documented form action). Don't invent successful delivery. Keep `DIRECTION` a11y. 
- Keep `no iframes`, security headers, SEO/JSON-LD, static Cloudflare deploy. Deployment out of scope.
- "Exactly like" = visual/structure fidelity; policy honesty + no fabricated data + can't copy others' protected assets override.
- Supersedes current `docs/design/DIRECTION.md`; we'll rewrite it (or add `RESTYLE.md`) to the rose accent + cards/pills/shadows + dark mode.

## Approaches considered

1. **A. Faithful single-page clone in Astro (chosen).** Keep Astro 5 + Tailwind 4 + content collections; restructure home; mirror reference tokens/sections; add dark class toggle + motion + icons + typewriter (small Astro-native JS, no React runtime); reuse our data; keep case-study routes. **Pros:** keeps our verified pipeline + SEO + honesty + tests; cheapest path to visual fidelity. **Cons:** not literally React/CRA; need re-style tests; slight divergence in motion library.
2. **B. Style-only restyle.** Keep multi-page; apply tokens. **Rejected** by user (not exactly like).
3. **C. Rebuild in React + Tailwind3 + framer-motion.** Literally clone reference stack. **Rejected:** discards our Astro content model + SEO + tests + no-fake-media discipline; big rework; we'd still can't copy her assets/keys.
4. **D. Fork reference repo + swap content.** **Rejected:** no license, can't copy assets/keys, loses our pipeline.

## Chosen approach

**A.** Astro + Tailwind4, mirror reference. 

## Resolved after builder check (recommended defaults; user confirmed the starred ones)

User-confirmed (*):
- **Experience →** "Education & Certifications" using real St. Martin's + certs; nav slot renamed. (*)
- **Skills →** project stacks + About tech list; reference grouping (Frontend/Backend/Data/AI/Tools); only evidenced items. (*)
- **Hero avatar →** generated typographic monogram; no fabricated photo. (*)
- **Contact →** mailto-compose form fields + Email / GitHub links; no EmailJS secrets; no fake delivery. (*)

Settled as minor (no change to what's built):
- Tailwind 4: `@custom-variant dark`, `.dark`, persisted + system-preference, no FOUC, `color-scheme`. 
- Rewrite `docs/design/DIRECTION.md` to rose/cards/pills/shadows + dark; supersede operations-manual.
- **Fonts:** system sans for faithfulness; keep Instrument for case studies as a reversible choice (not required for fidelity).
- Inline SVG icons (`aria-hidden`, labels carry meaning); attribution NOTICE if using Lucide/Simple Icons; generic glyphs otherwise.
- Typewriter uses only evidenced phrases; first phrase static under reduced motion; `aria-hidden` + one static sentence; reserve height (no CLS).
- Projects grid with two items → two columns; show `Live demo`/`Source` only when links exist; else `Read case study`. 
- Keep working notes/principles/metrics in our model; reference has no equivalent. Metrics render on cards/case-study pages, not lost. 
- Mobile nav: reference-style dropdown implemented accessibly (keyboard, `aria-expanded`, Esc, focus). 
- **Scope:** restyle whole site (home + `/projects`, case-study, 404) to the new tokens; single-page home + keep case-study routes.

## Left to the builder (implementation plan next)

- Exact Tailwind token mapping + component file list.
- Icon source + attribution.
- Typewriter implementation + reduced-motion.
- Dark toggle persistence + no-FOUC script.
- Mobile menu a11y.
- Contact mailto-compose construction.
- Map each section to components; keep `id`, order, `scroll-mt-20`, `pt-20`.
- Adjust tests for cards/pills/shadows while retaining a11y + no-iframe + SEO + honesty + no-fake-media.

## Next step

On approval, invoke **writing-plans** to produce a task-by-task plan. No code yet.
