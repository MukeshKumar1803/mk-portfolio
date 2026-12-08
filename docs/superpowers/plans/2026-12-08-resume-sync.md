# Resume Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sync the portfolio's public content and downloadable resume with the
2026-12-08 resume, keeping the existing restyle, routes, and honesty constraints.

**Architecture:** Content-first edits. Data lives in `src/data/*`, section
components read it, case studies are MDX content, and Playwright/vitest pin the
public contract. No layout redesign.

**Tech Stack:** Astro 5, TypeScript, Tailwind CSS 4, MDX content collections,
Vitest, Playwright, axe, Lighthouse, linkinator.

**Spec:** `docs/superpowers/specs/2026-12-08-resume-sync-design.md`

## Global Constraints

- The supplied resume is authoritative for public content: Mukesh Kumar;
  `+91-9247259852` only in the PDF, not HTML; `mukeshkumar924725@gmail.com`;
  `https://github.com/MukeshKumar1803`; Hyderabad, India.
- Resume profile: "Computer Science undergraduate (2027) specializing in Python,
  TypeScript, and local LLM systems. Experienced in building low-latency RAG
  pipelines, vector search architectures, and full-stack web applications using
  FastAPI, React, and PostgreSQL."
- Resume skills, exactly:
  - Languages: Python, Java, C, JavaScript, TypeScript, SQL
  - Frontend: HTML, CSS, React
  - Backend: Node.js, Express.js, FastAPI, REST APIs
  - Database: MySQL, PostgreSQL (Supabase), ChromaDB
  - Tools: Git, GitHub, VS Code, Ollama
  - Concepts: OOP, Data Structures, DBMS, RAG, Vector Search
- Education: St. Martin's Engineering College, B.Tech CSE, Hyderabad, Expected
  2027, Current CGPA 8.34; Sri Chaitanya Junior Kalasala, Intermediate (MPC),
  2023, 93%; Shanti Vidya Niketan High School, SSC, 2021, GPA 10/10.
- Certifications, in resume order: Oracle Cloud Infrastructure Certified AI
  Foundations Associate (Oracle University, Dec 2026); Certified Advanced
  Automation Professional (Automation Anywhere, Feb 2026); Aviatrix Certified
  Engineer (ACE) - Multicloud Network Associate (Aviatrix, Inc., Jan 2026).
- Project links: Song frontend/backend and Codebase Assistant use the verified
  `MukeshKumar1803` repos. Codebase Assistant uses the owner-corrected
  Tree-sitter AST chunking (200–1500 char bounds, file-role headers; 36 files /
  126 chunks in 115.8s on CPU), exact line-level citations, and MD5-cached
  incremental reindexing on save, plus its `20 tok/s`, `0`, `3B/7B`,
  `AST-aware` metrics.
- Keep existing classes, IDs, section order, dark mode, reduced motion, SEO,
  security headers, no-iframe rule, and generated covers.
- No phone number, fake metrics/media, invented employer, EmailJS, or fake
  delivery claim. No visual redesign. No push/deploy.
- Windows: run npm through `cmd /c`; Playwright via `npx playwright test`.
- Commit after each task. Do not amend prior commits.

## Review Focus

- Phone number must appear only in the PDF, never in HTML.
- Long labels ("PostgreSQL (Supabase)", "jina-embeddings-v2-base-code") must
  wrap without horizontal overflow at 375 px.
- Codebase Assistant source must be present and labelled "Source", not
  "Frontend source".
- SEO title, OG title, JSON-LD `jobTitle`/`sameAs`, and footer/nav GitHub links
  must all agree with the new resume.
- No stale `mk90909876-art` in runtime data, content, or tests (historical docs
  may keep it).
- Education/certification tests must pin all three entries, not just the first.
- Case-study source links must be real and not render when absent.

---

### Task 1: Identity, resume artifact, contact links

**Files:**
- Replace: `public/resume/Mukesh-Kumar-Resume.pdf` (copy of `C:\Users\mk107\Downloads\Resume (1).pdf`)
- Modify: `src/data/site.ts`
- Modify: `tests/unit/schema.test.ts`
- Modify: `tests/e2e/contact.spec.ts`
- Modify: `tests/e2e/nav.spec.ts`
- Modify: `tests/e2e/seo.spec.ts`
- Modify: `tests/e2e/home.spec.ts`

**Interfaces:**
- Produces: `site.github = 'https://github.com/MukeshKumar1803'`;
  `site.role = 'Computer Science undergraduate (2027)'`;
  `site.defaultTitle = 'Mukesh Kumar — Computer Science undergraduate'`;
  `site.defaultDescription` from the resume profile.
- Produces: unchanged `site.resume = '/resume/Mukesh-Kumar-Resume.pdf'`.

- [x] **Step 1: Update the failing contracts in tests**

Change the expected GitHub URL in `tests/unit/schema.test.ts`,
`tests/e2e/contact.spec.ts`, `tests/e2e/nav.spec.ts` to
`https://github.com/MukeshKumar1803`.

Change the expected page/OG title in `tests/e2e/seo.spec.ts` and
`tests/e2e/home.spec.ts` to
`Mukesh Kumar — Computer Science undergraduate`.

Add a `home.spec.ts` assertion that the home page contains no phone number:
`await expect(page.locator('body')).not.toContainText('9247259852');`.

- [x] **Step 2: Run the tests to verify they fail**

Run:
`cmd /c "npm run build && npx playwright test tests/e2e/contact.spec.ts tests/e2e/nav.spec.ts tests/e2e/seo.spec.ts tests/e2e/home.spec.ts"`

Expected: FAIL on the old GitHub URL/title, and on the phone assertion only if
the site currently exposes it (it does not).

- [x] **Step 3: Update `src/data/site.ts`**

Set:

```ts
role: 'Computer Science undergraduate (2027)',
github: 'https://github.com/MukeshKumar1803',
defaultTitle: 'Mukesh Kumar — Computer Science undergraduate',
defaultDescription:
  'Computer Science undergraduate (2027) in Hyderabad specializing in Python, TypeScript, and local LLM systems. Building low-latency RAG pipelines, vector search, and full-stack web apps with FastAPI, React, and PostgreSQL.',
```

Do not add a phone field.

- [x] **Step 4: Replace the PDF**

Copy `C:\Users\mk107\Downloads\Resume (1).pdf` over
`public/resume/Mukesh-Kumar-Resume.pdf`. Keep the filename and path unchanged.

- [x] **Step 5: Run the focused checks**

Run:
`cmd /c "npm run check && npm test && npm run build && npx playwright test tests/e2e/contact.spec.ts tests/e2e/nav.spec.ts tests/e2e/seo.spec.ts tests/e2e/home.spec.ts"`

Expected: PASS.

- [x] **Step 6: Commit**

```bash
git add public/resume/Mukesh-Kumar-Resume.pdf src/data/site.ts tests/unit/schema.test.ts tests/e2e/contact.spec.ts tests/e2e/nav.spec.ts tests/e2e/seo.spec.ts tests/e2e/home.spec.ts
git commit -m "content: sync identity and resume artifact"
```

---

### Task 2: Hero and About narrative

**Files:**
- Modify: `src/components/sections/Hero.astro`
- Modify: `src/scripts/typewriter.ts`
- Modify: `src/components/sections/About.astro`
- Modify: `tests/e2e/hero.spec.ts`
- Modify: `tests/e2e/about.spec.ts`

**Interfaces:**
- Consumes: `site.role` from Task 1.
- Produces: `TYPEWRITER_WORDS` and Hero `data-words` =
  `['Full-stack developer', 'Python & TypeScript', 'Local LLM systems', 'RAG pipelines', 'Vector search']`.
- Produces: static sr-only sentence naming the same five phrases.
- Produces: About intro naming St. Martin's, 2027, Python, TypeScript, local LLM
  systems, Song, Codebase Assistant, FastAPI.

- [x] **Step 1: Update `hero.spec.ts`**

Set `EXPECTED_WORDS` to the five phrases above. Keep the first phrase assertion
(`Full-stack developer`) so reduced-motion tests still start static. Update the
static-text assertions to include `Python & TypeScript`, `Local LLM systems`,
`RAG pipelines`, and `Vector search`.

- [x] **Step 2: Update `about.spec.ts`**

Assert the intro contains `St. Martin's Engineering College`, `2027`, `Python`,
`TypeScript`, `local LLM systems`, `Song`, `Codebase Assistant`, and `FastAPI`.
Keep the existing `Hyderabad` and `CGPA 8.34` assertions. Assert the Building
card contains `cross-platform` (or `PWA music player`) and `offline RAG`.

- [x] **Step 3: Run the focused tests to verify they fail**

Run:
`cmd /c "npm run build && npx playwright test tests/e2e/hero.spec.ts tests/e2e/about.spec.ts"`

Expected: FAIL on the old typewriter/static/about copy.

- [x] **Step 4: Implement the copy**

In `src/scripts/typewriter.ts`, set `TYPEWRITER_WORDS` to:

```ts
export const TYPEWRITER_WORDS = [
  'Full-stack developer',
  'Python & TypeScript',
  'Local LLM systems',
  'RAG pipelines',
  'Vector search',
] as const;
```

In `Hero.astro`, use the same array for `words`. Keep `aria-label="Full-stack
developer"`. Replace the sr-only sentence with: "Full-stack developer working
with Python, TypeScript, local LLM systems, RAG pipelines, and vector search."

In `About.astro`, replace the intro paragraph with:

> I'm **Mukesh Kumar**, a Computer Science undergraduate at St. Martin's
> Engineering College in Hyderabad, expected to graduate in 2027. I specialize
> in Python, TypeScript, and local LLM systems, and I learn by building complete
> products: Song is a React/Node.js/PostgreSQL music PWA, and Codebase Assistant
> is an offline RAG pipeline built with FastAPI and local models.

Replace the Building card copy with:

> Currently building Song, a cross-platform PWA music player, and Codebase
> Assistant, an offline RAG pipeline, along with this site.

- [x] **Step 5: Run the focused checks**

Run:
`cmd /c "npm run check && npm run build && npx playwright test tests/e2e/hero.spec.ts tests/e2e/about.spec.ts"`

Expected: PASS.

- [x] **Step 6: Commit**

```bash
git add src/components/sections/Hero.astro src/scripts/typewriter.ts src/components/sections/About.astro tests/e2e/hero.spec.ts tests/e2e/about.spec.ts
git commit -m "content: sync hero and about with resume"
```

---

### Task 3: Skills inventory

**Files:**
- Modify: `src/data/skills.ts`
- Modify: `src/components/sections/Skills.astro`
- Modify: `tests/e2e/skills.spec.ts`

**Interfaces:**
- Produces: six `skillGroups` in this order:
  `Languages`, `Frontend`, `Backend`, `Database`, `Tools`, `Concepts`.
- Produces: exact names from the resume; no extra AI/ML group.

- [x] **Step 1: Update `skills.spec.ts`**

Replace `EXPECTED_GROUPS` with:

```ts
const EXPECTED_GROUPS = [
  { title: 'Languages', skills: ['Python', 'Java', 'C', 'JavaScript', 'TypeScript', 'SQL'] },
  { title: 'Frontend', skills: ['HTML', 'CSS', 'React'] },
  { title: 'Backend', skills: ['Node.js', 'Express.js', 'FastAPI', 'REST APIs'] },
  { title: 'Database', skills: ['MySQL', 'PostgreSQL (Supabase)', 'ChromaDB'] },
  { title: 'Tools', skills: ['Git', 'GitHub', 'VS Code', 'Ollama'] },
  { title: 'Concepts', skills: ['OOP', 'Data Structures', 'DBMS', 'RAG', 'Vector Search'] },
];
```

Remove `Java` from the negative "not invented" regex. Keep the no-`%`, no-media,
overflow, dark, reduced-motion, and card-shape assertions.

- [x] **Step 2: Run the test to verify it fails**

Run:
`cmd /c "npm run build && npx playwright test tests/e2e/skills.spec.ts"`

Expected: FAIL on group names/count.

- [x] **Step 3: Replace `src/data/skills.ts` content**

Keep the same types/helpers. Use these groups and icons:

```ts
Languages: Python/terminal, Java/code, C/cpu, JavaScript/code, TypeScript/file, SQL/database
Frontend: HTML/globe, CSS/palette, React/code
Backend: Node.js/server, Express.js/layers, FastAPI/zap, REST APIs/globe
Database: MySQL/database, PostgreSQL (Supabase)/cloud, ChromaDB/box
Tools: Git/git, GitHub/git, VS Code/box, Ollama/bot
Concepts: OOP/layout, Data Structures/layers, DBMS/database, RAG/search, Vector Search/search
```

Update the file-level comment: the inventory now mirrors the current resume.

- [x] **Step 4: Update the Skills summary**

In `Skills.astro`, replace the summary with:

> Technology I use across Song and Codebase Assistant - Python, TypeScript,
> FastAPI, React, PostgreSQL, and local LLM tooling - plus the computer science
> fundamentals behind them.

- [x] **Step 5: Run the focused checks**

Run:
`cmd /c "npm run check && npm run build && npx playwright test tests/e2e/skills.spec.ts"`

Expected: PASS.

- [x] **Step 6: Commit**

```bash
git add src/data/skills.ts src/components/sections/Skills.astro tests/e2e/skills.spec.ts
git commit -m "content: sync skills with resume"
```

---

### Task 4: Education and certifications

**Files:**
- Create: `src/data/education.ts`
- Modify: `src/data/certifications.ts`
- Modify: `src/components/sections/Experience.astro`
- Modify: `src/components/sections/About.astro`
- Modify: `tests/e2e/experience.spec.ts`
- Modify: `tests/e2e/about.spec.ts`

**Interfaces:**
- Produces: `education` array with three entries (institution, credential,
  location, year, result).
- Produces: `certifications` array with `{ name, issuer, date }` in resume order.
- Experience still renders exactly two `[data-experience-card]` cards and keeps
  the `id="experience"` / `Education & Certifications` heading.

- [x] **Step 1: Update `experience.spec.ts`**

Set `EXPECTED_CERTIFICATIONS` to:

```ts
[
  { name: 'Oracle Cloud Infrastructure Certified AI Foundations Associate', issuer: 'Oracle University', date: 'Dec 2026' },
  { name: 'Certified Advanced Automation Professional', issuer: 'Automation Anywhere', date: 'Feb 2026' },
  { name: 'Aviatrix Certified Engineer (ACE) - Multicloud Network Associate', issuer: 'Aviatrix, Inc.', date: 'Jan 2026' },
]
```

Assert education contains `Sri Chaitanya Junior Kalasala`, `Intermediate (MPC)`,
`2023`, `93%`, `Shanti Vidya Niketan High School`, `SSC`, `2021`, `GPA 10/10`.
Set education pills to:
`['Python', 'Java', 'C', 'JavaScript', 'TypeScript', 'SQL']`.
Set certification pills to:
`['Oracle Cloud Infrastructure', 'Automation Anywhere', 'Aviatrix']`.
Keep two cards, six decorative checks, and no-employment/no-media assertions.

- [x] **Step 2: Update `about.spec.ts`**

Assert the Education card contains `Intermediate (MPC)`, `93%`, `SSC`, and
`GPA 10/10`. Assert the Certifications card contains `Oracle University`,
`Automation Anywhere`, and `Aviatrix, Inc.`.

- [x] **Step 3: Run the focused tests to verify they fail**

Run:
`cmd /c "npm run build && npx playwright test tests/e2e/experience.spec.ts tests/e2e/about.spec.ts"`

Expected: FAIL on the missing education entries/issuers.

- [x] **Step 4: Create `src/data/education.ts` and update certifications**

Create:

```ts
export interface EducationEntry {
  institution: string;
  credential: string;
  location?: string;
  year: string;
  result: string;
}

export const education: readonly EducationEntry[] = [
  {
    institution: "St. Martin's Engineering College",
    credential: 'B.Tech CSE',
    location: 'Hyderabad',
    year: 'Expected 2027',
    result: 'Current CGPA 8.34',
  },
  {
    institution: 'Sri Chaitanya Junior Kalasala',
    credential: 'Intermediate (MPC)',
    year: '2023',
    result: '93%',
  },
  {
    institution: 'Shanti Vidya Niketan High School',
    credential: 'SSC',
    year: '2021',
    result: 'GPA 10/10',
  },
] as const;
```

Update `src/data/certifications.ts` to the three objects above with `issuer`.

- [x] **Step 5: Render all entries**

In `Experience.astro`, keep the first card heading `St. Martin's Engineering
College`, degree, location/year, then add an "Earlier education" list for the
second and third entries. Keep "Key achievements" with `Current CGPA 8.34`,
`Intermediate (MPC) 93%`, `SSC GPA 10/10`. Use the six language pills.

In the certifications card, render `name`, `issuer`, and `date` for each entry.
Keep the three check icons and tech pills.

In `About.astro`, replace the Education card body with the three-entry summary
(St. Martin's + CGPA, Intermediate MPC 93%, SSC GPA 10/10) and show each
certification's issuer next to its date.

- [x] **Step 6: Run the focused checks**

Run:
`cmd /c "npm run check && npm run build && npx playwright test tests/e2e/experience.spec.ts tests/e2e/about.spec.ts"`

Expected: PASS.

- [x] **Step 7: Commit**

```bash
git add src/data/education.ts src/data/certifications.ts src/components/sections/Experience.astro src/components/sections/About.astro tests/e2e/experience.spec.ts tests/e2e/about.spec.ts
git commit -m "content: sync education and certifications with resume"
```

---

### Task 5: Song and Codebase Assistant case studies

**Files:**
- Modify: `src/content/projects/song.mdx`
- Modify: `src/content/projects/codebase-assistant.mdx`
- Modify: `src/content.config.ts`
- Modify: `src/pages/projects/[...slug].astro`
- Modify: `tests/e2e/projects.spec.ts`
- Modify: `tests/e2e/projects-restyle.spec.ts`
- Modify: `tests/e2e/case-study.spec.ts`

**Interfaces:**
- Produces: `links.sourceLabel?: string` in the project links schema.
- Produces: Song links to `MukeshKumar1803/Song-Frontend` and
  `MukeshKumar1803/Song-Backend`; Codebase Assistant links to
  `MukeshKumar1803/CodeBase-Assistant`.
- Produces: Codebase Assistant stack uses `Tree-sitter` (no `LlamaIndex`);
  source label is `Source`.
- Produces: Song source label is `Frontend source`; backend label stays
  `Backend source`.

- [x] **Step 1: Update project tests**

In `projects-restyle.spec.ts`:

- Change Song source URLs to the new handle.
- Set Codebase Assistant `source` to the verified URL and stop expecting
  `source: null`.
- Keep `CODEBASE_STACK` including `Tree-sitter`, not `LlamaIndex`.
- Add assertions that the Codebase Assistant card shows a `Source` link and no
  `Live demo` link.

In `case-study.spec.ts`, change Song URLs to the new handle and assert the
Codebase Assistant page shows a `Source` link with the verified URL and no
`Frontend source` label.

In `projects.spec.ts`, no content change is required unless a URL assertion is
added; keep the filter tests intact.

- [x] **Step 2: Run the tests to verify they fail**

Run:
`cmd /c "npm run build && npx playwright test tests/e2e/projects.spec.ts tests/e2e/projects-restyle.spec.ts tests/e2e/case-study.spec.ts"`

Expected: FAIL on old GitHub URLs, missing Codebase Assistant source, and the
`Frontend source` label.

- [x] **Step 3: Add `sourceLabel` and render it**

In `src/content.config.ts`, add `sourceLabel: z.string().optional()` to the
`links` object. In `src/pages/projects/[...slug].astro`, render
`data.links.sourceLabel ?? 'Source'` as the source action label.

In `song.mdx`, set:

```yaml
links:
  live: https://song-frontend.pages.dev/
  source: https://github.com/MukeshKumar1803/Song-Frontend
  sourceLabel: Frontend source
  secondarySource: https://github.com/MukeshKumar1803/Song-Backend
  secondaryLabel: Backend source
```

In `codebase-assistant.mdx`, set:

```yaml
links:
  source: https://github.com/MukeshKumar1803/CodeBase-Assistant
```

- [x] **Step 4: Sync Song points**

Update `summary`, `highlights`, and the body so the resume bullets appear:

- single `<audio>` + silent Web Audio `AudioContext`, Screen Wake Lock, Media
  Session;
- pre-resolve stream URLs 15 seconds before track end;
- batch-fetch queued metadata (5 initial, 3 rolling) before mobile background
  throttling;
- single-flight JWT refresh queue, offline/network isolation, BroadcastChannel
  cross-tab sync;
- Spotify-to-Saavn importer behind an Express proxy with Zod validation, tiered
  rate limiting, and batched `Promise.allSettled`;
- PostgreSQL RLS, DB-enforced storage caps, optimistic Zustand rollbacks, and a
  Service Worker separating static assets from CDN audio.

Keep all existing true metrics and generated cover. Add a short
"Failure-tolerant import" section for the importer points.

- [x] **Step 5: Sync Codebase Assistant points**

Update `summary`, `highlights`, and body to include:

- fully offline VS Code extension, no data leaves the machine;
- FastAPI backend with Tree-sitter AST chunking (200–1500 char bounds) and
  file-role headers, replacing generic splitters; 36 files / 126 chunks indexed
  in 115.8s on CPU;
- `jina-embeddings-v2-base-code` embeddings in ChromaDB;
- hybrid dense + BM25 retrieval with re-ranking;
- Qwen2.5-Coder 3B/7B via Ollama/llama.cpp at 20 tok/s on CPU;
- incremental reindexing on save, multi-turn memory, and file-path + line-number
  citations.

Keep `Tree-sitter` in `stack` (remove `LlamaIndex`) and keep the source link.
Do not invent a live demo.

- [x] **Step 6: Run the focused checks**

Run:
`cmd /c "npm run check && npm run build && npx playwright test tests/e2e/projects.spec.ts tests/e2e/projects-restyle.spec.ts tests/e2e/case-study.spec.ts"`

Expected: PASS.

- [x] **Step 7: Commit**

```bash
git add src/content/projects/song.mdx src/content/projects/codebase-assistant.mdx src/content.config.ts "src/pages/projects/[...slug].astro" tests/e2e/projects.spec.ts tests/e2e/projects-restyle.spec.ts tests/e2e/case-study.spec.ts
git commit -m "content: sync project case studies with resume"
```

---

### Task 6: Current notes and full gate

**Files:**
- Modify: `IMPLEMENTATION_NOTES.md`
- Modify: `README.md` only if a now-stale identity/resume claim remains
- Modify: `docs/design/DIRECTION.md` only for the current GitHub/skills/certs
  references (leave historical plans/specs unchanged)

- [x] **Step 1: Update current notes**

In `IMPLEMENTATION_NOTES.md`, set GitHub to
`https://github.com/MukeshKumar1803`, add all three education entries, add
issuers to certifications, and note the 2026-12-08 resume replacement. Keep the
phone out of any public-content instruction.

- [x] **Step 2: Check for stale runtime references**

Run:
`rg -n "mk90909876-art" src tests public README.md IMPLEMENTATION_NOTES.md`

Expected: no matches in `src`, `tests`, or `public`. Historical docs may still
match and are intentionally left alone.

- [x] **Step 3: Run the full gate**

Run each fresh:

```powershell
cmd /c npm ci
cmd /c npm run check
cmd /c npm test
cmd /c npm run build
cmd /c npx playwright test
cmd /c npm run test:a11y
cmd /c npm run test:lighthouse
cmd /c npm run check:links
```

Expected: all exit 0. Record counts/CLS honestly. If Lighthouse fails for a
pre-existing/CI-specific reason, report the exact failure; do not claim green.

- [x] **Step 4: Commit**

```bash
git add IMPLEMENTATION_NOTES.md README.md docs/design/DIRECTION.md
git commit -m "docs: record 2026-12-08 resume sync"
```

---

## Self-Review

- Spec coverage: identity/PDF (Task 1), hero/about (Task 2), skills (Task 3),
  education/certs (Task 4), projects (Task 5), docs/gate (Task 6).
- Every task ends with a focused test run and a commit; Task 6 runs the full gate.
- Type consistency: `sourceLabel` is added to the schema and consumed by the
  case-study page; `issuer` is added to certifications and consumed by both
  cards; `education` is a data module consumed by Experience.
- Review Focus items each have a test: phone absence (Task 1), overflow
  (existing responsive/skills tests), source label (Task 5), SEO/footer links
  (Tasks 1 and 6), stale handle grep (Task 6).
- Proportion: content edits, no redesign.

