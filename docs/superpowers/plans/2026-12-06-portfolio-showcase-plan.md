# Portfolio / Demo Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a static, content-driven portfolio at `https://mukesh-portfolio.pages.dev` that presents Song as a recruiter-ready case study and makes future projects addable through one MDX file.

**Architecture:** Astro 5 static site with TypeScript and Tailwind CSS 4. Project data lives in MDX frontmatter validated by Zod; shared layouts render the home page, project index, and `/projects/<slug>/` case studies. There is no client framework, no runtime API dependency, and no iframe around Song (its production headers block framing).

**Tech Stack:** Astro 5, TypeScript, Tailwind CSS 4, MDX, `astro:assets`, Fontsource, Vitest, Playwright, axe-core, Lighthouse CI, Cloudflare Pages.

**Specs:**
- [Architecture](file:///C:/Users/mk107/.opencode/plan/portfolio-showcase/2026-12-06-portfolio-showcase-architecture.md)
- [Content specification](file:///C:/Users/mk107/.opencode/plan/portfolio-showcase/2026-12-06-portfolio-showcase-content-spec.md)
- [Deployment runbook](file:///C:/Users/mk107/.opencode/plan/portfolio-showcase/2026-12-06-portfolio-showcase-deployment.md)

## Global Constraints

- Build a **new** app in `C:\Users\mk107\Documents\Song\showcase\`. Do not modify `frontend/` or `backend/` in the Song workspace.
- Output must be fully static (`astro build` → `dist/`). No SSR adapter, no server runtime.
- No React/Vue/Svelte island in v1. The only client JavaScript is: tag filtering, gallery dialog, and copy-email.
- Song's case study must **not** use an iframe. The live site sends `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'`. Use a captioned video, annotated screenshots, and outbound links.
- Project content must be addable by creating one `.mdx` file plus images. No page-layout edits for a new project.
- All project facts must match the current workspace code. Metrics are limited to the four verified values in the content spec.
- Accessibility target: WCAG 2.2 AA, no serious/critical axe violations, keyboard-operable filter and gallery, visible focus, reduced-motion support.
- Performance targets: Lighthouse mobile ≥ 95 in Performance, Accessibility, Best Practices, and SEO; LCP ≤ 1.8 s; CLS ≤ 0.05; client JS ≤ 30 KB gzipped.
- No third-party runtime scripts, no Google Fonts, no analytics by default, no cookies.
- The public resume PDF must be a redacted copy (email + GitHub, no phone). The full resume stays in `RES/`.
- No secrets in the repository. Demo credentials, if used for capture, live in a gitignored `.env.local`.
- Node.js 22 everywhere (local, CI, Cloudflare Pages).
- All commands are PowerShell unless stated otherwise. Exact paths are relative to `showcase/` unless absolute.

## Review Focus

These are the failure modes a reviewer should check before approving the plan:

1. **Framing:** Does any task introduce an `<iframe>` pointing at `song-frontend.pages.dev`? It must not. Verify the production headers before publishing.
2. **Cold start:** Does the page depend on the Render API to render? It must not. The live link may be slow; the case study must still be complete.
3. **Auth wall:** Are public demo credentials being published? They must not be. The tour video is the no-login path.
4. **Resume PII:** Is the phone number present in the public PDF? It must not be.
5. **Content accuracy:** "320 kbps" is "up to"; "offline" means app shell; background audio is "on tested devices." Do not overclaim.
6. **Brand consistency:** Public copy says "Song," not the backend's legacy "GrooveBox" name. Do not screenshot backend README/package metadata.
7. **Routing:** No `/* /index.html 200` catch-all. Unknown routes must return a real 404.
8. **CSP:** JSON-LD and Astro's inline bootstrap need `script-src 'unsafe-inline'`; do not add third-party origins.
9. **Weight:** Video ≤ 6 MB, each screenshot ≤ 250 KB, total client JS ≤ 30 KB gzipped.
10. **Isolation:** No changes to the Song app. The showcase is a separate repository and Cloudflare Pages project.

---

## File Structure

```
showcase/
├─ astro.config.mjs                 # site URL, static output, MDX, sitemap, Tailwind
├─ package.json                     # scripts and dependencies
├─ tsconfig.json                    # strict TypeScript
├─ .nvmrc                           # 22
├─ .gitignore
├─ playwright.config.ts
├─ vitest.config.ts
├─ lighthouserc.cjs
├─ wrangler.toml                    # Pages project + local emulation
├─ public/
│  ├─ _headers                      # CSP, security, caching
│  ├─ _redirects                    # /song, /work, /resume aliases
│  ├─ favicon.svg
│  ├─ resume/
│  │  └─ Mukesh-Kumar-Resume.pdf    # redacted public copy
│  ├─ og/
│  │  ├─ default.png
│  │  └─ song.png
│  └─ media/song/
│     ├─ demo.mp4
│     ├─ demo.webm
│     ├─ demo-poster.webp
│     └─ demo.en.vtt
├─ scripts/
│  ├─ optimize-media.mjs            # screenshots → WebP sources, OG images
│  ├─ encode-demo.ps1               # raw recording → MP4/WebM/poster
│  └─ check-links.mjs               # built-site link check helper
├─ src/
│  ├─ assets/projects/song/
│  │  ├─ cover.webp
│  │  ├─ home.webp
│  │  ├─ search.webp
│  │  ├─ player.webp
│  │  └─ mobile-library.webp
│  ├─ components/
│  │  ├─ Header.astro
│  │  ├─ Footer.astro
│  │  ├─ SEO.astro
│  │  ├─ ButtonLink.astro
│  │  ├─ Tag.astro
│  │  ├─ SectionHeading.astro
│  │  ├─ ProjectCard.astro
│  │  ├─ MetricGrid.astro
│  │  ├─ DemoPlayer.astro
│  │  ├─ Gallery.astro
│  │  ├─ ArchitectureDiagram.astro
│  │  └─ Callout.astro
│  ├─ content.config.ts             # Zod schema for projects
│  ├─ content/projects/
│  │  ├─ song.mdx                   # Demo #1
│  │  └─ _template.mdx              # future project template
│  ├─ data/
│  │  ├─ site.ts                    # identity, nav, resume, default SEO
│  │  └─ principles.ts              # three "how I work" cards
│  ├─ layouts/BaseLayout.astro
│  ├─ lib/
│  │  ├─ project-utils.ts           # pure sort/filter/tag helpers
│  │  └─ schema.ts                  # JSON-LD builders + safe serializer
│  ├─ pages/
│  │  ├─ index.astro
│  │  ├─ projects/index.astro
│  │  ├─ projects/[...slug].astro
│  │  ├─ 404.astro
│  │  └─ robots.txt.ts              # generated from Astro.site
│  ├─ scripts/project-filter.ts     # tag filter + URL state
│  └─ styles/global.css             # Tailwind + tokens + components
└─ tests/
   ├─ unit/
   │  ├─ project-utils.test.ts
   │  └─ schema.test.ts
   └─ e2e/
      ├─ home.spec.ts
      ├─ projects.spec.ts
      ├─ case-study.spec.ts
      ├─ a11y.spec.ts
      └─ responsive.spec.ts
```

Each file has one responsibility. Pages compose components and content; project-specific copy never lives in a page.

---

### Task 1: Scaffold the Astro project and tooling

**Files:**
- Create: `C:\Users\mk107\Documents\Song\showcase\` (whole project)
- Create: `showcase/astro.config.mjs`
- Modify: `showcase/package.json`
- Create: `showcase/.nvmrc`
- Modify: `showcase/.gitignore`

**Interfaces:**
- Consumes: Node.js 22, npm.
- Produces: an Astro project that builds to `dist/`, with MDX, sitemap, Tailwind 4, Vitest, Playwright, axe, Lighthouse CI, and media tooling installed.

- [ ] **Step 1: Scaffold the project**

Run:

```powershell
Set-Location "C:\Users\mk107\Documents\Song"
npm create astro@latest showcase -- --template minimal --typescript strict --no-install --no-git --yes
```

Expected: `showcase/` is created with `src/pages/index.astro`, `package.json`, `tsconfig.json`, and `astro.config.mjs`.

- [ ] **Step 2: Install dependencies and integrations**

Run:

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm install
npx astro add mdx sitemap tailwind --yes
npm install tailwindcss @tailwindcss/vite @fontsource/outfit @fontsource/syne
npm install -D vitest @playwright/test @axe-core/playwright @lhci/cli sharp wrangler @astrojs/check typescript
npx playwright install chromium
```

Expected: `astro.config.mjs` now contains `mdx()`, `sitemap()`, and the Tailwind Vite plugin; `package.json` lists the new dependencies.

- [ ] **Step 3: Replace `astro.config.mjs` with the static configuration**

```js
// showcase/astro.config.mjs
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const { PUBLIC_SITE_URL } = loadEnv(
  process.env.NODE_ENV ?? 'production',
  process.cwd(),
  '',
);
const site = PUBLIC_SITE_URL ?? 'https://mukesh-portfolio.pages.dev';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.endsWith('/404/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
```

- [ ] **Step 4: Set the package scripts and Node version**

Replace the `scripts` block in `showcase/package.json` with:

```json
{
  "scripts": {
    "dev": "astro dev",
    "build": "astro sync && astro check && astro build",
    "preview": "astro preview",
    "check": "astro sync && astro check",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "npm run build && playwright test",
    "test:a11y": "npm run build && playwright test tests/e2e/a11y.spec.ts",
    "test:lighthouse": "lhci autorun",
    "check:links": "linkinator ./dist --recurse --skip \"^(mailto:|https://song-frontend\\.pages\\.dev|https://github\\.com)\""
  }
}
```

Install the link checker:

```powershell
npm install -D linkinator
```

Create `showcase/.nvmrc`:

```
22
```

Append to `showcase/.gitignore`:

```gitignore
.env
.env.local
.astro/
dist/
test-results/
playwright-report/
lighthouse/
scratch/
```

- [ ] **Step 5: Verify the scaffold builds**

Run:

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run build
```

Expected: `astro check` reports `0 errors`, and the build ends with `Complete!` or `built in ...` and exits 0.

- [ ] **Step 6: Initialize git and commit**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
git init -b main
git add .
git commit -m "chore: scaffold Astro portfolio showcase"
```

Expected: one commit on `main`.

---

### Task 2: Add the test harness and write the first failing tests

**Files:**
- Create: `showcase/vitest.config.ts`
- Create: `showcase/playwright.config.ts`
- Create: `showcase/tests/unit/project-utils.test.ts`
- Create: `showcase/tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: the scaffold from Task 1.
- Produces: `npm test` runs Vitest; `npm run test:e2e` builds and runs Playwright against `http://127.0.0.1:4321`.

- [ ] **Step 1: Write `vitest.config.ts`**

```ts
// showcase/vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
```

- [ ] **Step 2: Write `playwright.config.ts`**

```ts
// showcase/playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4321',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run preview -- --port 4321',
    url: 'http://127.0.0.1:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
```

- [ ] **Step 3: Write the failing unit tests**

```ts
// showcase/tests/unit/project-utils.test.ts
import { describe, expect, it } from 'vitest';
import {
  collectTags,
  filterByTag,
  getFeatured,
  sortProjects,
} from '../../src/lib/project-utils';

type Project = {
  id: string;
  data: {
    title: string;
    order: number;
    featured: boolean;
    draft: boolean;
    stack: string[];
  };
};

const project = (
  id: string,
  overrides: Partial<Project['data']> = {},
): Project => ({
  id,
  data: {
    title: id,
    order: 10,
    featured: false,
    draft: false,
    stack: [],
    ...overrides,
  },
});

describe('sortProjects', () => {
  it('puts featured projects first, then sorts by order and title', () => {
    const input = [
      project('b', { order: 2 }),
      project('a', { order: 2 }),
      project('z', { order: 1, featured: true }),
      project('c', { order: 1 }),
    ];

    expect(sortProjects(input).map((item) => item.id)).toEqual([
      'z',
      'c',
      'a',
      'b',
    ]);
  });

  it('does not mutate the input array', () => {
    const input = [project('b', { order: 2 }), project('a', { order: 1 })];
    const snapshot = [...input];

    sortProjects(input);

    expect(input).toEqual(snapshot);
  });
});

describe('collectTags', () => {
  it('deduplicates case-insensitively and sorts alphabetically', () => {
    const input = [
      project('a', { stack: ['React', 'Node.js'] }),
      project('b', { stack: ['react', 'Supabase'] }),
    ];

    expect(collectTags(input)).toEqual(['Node.js', 'React', 'Supabase']);
  });
});

describe('filterByTag', () => {
  it('returns all projects for "all" and an empty tag', () => {
    const input = [project('a', { stack: ['React'] })];
    expect(filterByTag(input, 'all')).toEqual(input);
    expect(filterByTag(input, '')).toEqual(input);
  });

  it('matches a tag case-insensitively', () => {
    const input = [
      project('a', { stack: ['React'] }),
      project('b', { stack: ['Node.js'] }),
    ];

    expect(filterByTag(input, 'react').map((item) => item.id)).toEqual(['a']);
  });
});

describe('getFeatured', () => {
  it('returns the first project in sorted order', () => {
    const input = [project('b', { order: 2 }), project('a', { order: 1 })];
    expect(getFeatured(input)?.id).toBe('a');
  });

  it('returns undefined for an empty list', () => {
    expect(getFeatured([])).toBeUndefined();
  });
});
```

- [ ] **Step 4: Write the failing home page test**

```ts
// showcase/tests/e2e/home.spec.ts
import { expect, test } from '@playwright/test';

test('home presents the featured Song case study', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Mukesh Kumar — Full-stack developer');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Full-stack developer',
  );
  await expect(
    page.getByRole('link', { name: /explore the song case study/i }),
  ).toHaveAttribute('href', '/projects/song/');
  await expect(
    page.getByRole('link', { name: /read the song case study/i }),
  ).toHaveAttribute('href', '/projects/song/');
  await expect(page.getByText('320 kbps').first()).toBeVisible();
  await expect(
    page.getByRole('link', { name: /email me/i }),
  ).toHaveAttribute('href', 'mailto:mukeshkumar924725@gmail.com');
});
```

- [ ] **Step 5: Run the tests to confirm RED**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm test
npm run test:e2e
```

Expected:

- Vitest fails with `Failed to resolve import "../../src/lib/project-utils"`.
- Playwright fails because the default Astro page has no portfolio hero or links.

- [ ] **Step 6: Commit the failing tests**

```powershell
git add vitest.config.ts playwright.config.ts tests
git commit -m "test: add unit and e2e harness for portfolio"
```

---

### Task 3: Define the content model, site data, and pure project helpers

**Files:**
- Create: `showcase/src/content.config.ts`
- Create: `showcase/src/data/site.ts`
- Create: `showcase/src/data/principles.ts`
- Create: `showcase/src/lib/project-utils.ts`
- Create: `showcase/src/content/projects/song.mdx`

**Interfaces:**
- Consumes: Vitest tests from Task 2.
- Produces:
  - `collections.projects` with a Zod schema.
  - `site` (`name`, `role`, `email`, `github`, `url`, `resume`, `availability`, `defaultTitle`, `defaultDescription`, `defaultOgImage`) and `nav`.
  - `principles` array of `{ number, title, body }`.
  - `sortProjects`, `collectTags`, `filterByTag`, `getFeatured` from `src/lib/project-utils.ts`.

- [ ] **Step 1: Write the content schema**

```ts
// showcase/src/content.config.ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      tagline: z.string().min(1).max(140),
      summary: z.string().min(1).max(320),
      role: z.string().min(1),
      timeframe: z.string().min(1),
      status: z.enum(['live', 'in-progress', 'archived']),
      featured: z.boolean().default(false),
      order: z.number().int().nonnegative().default(99),
      draft: z.boolean().default(false),

      stack: z.array(z.string().min(1)).min(1),

      metrics: z
        .array(
          z.object({
            value: z.string().min(1),
            label: z.string().min(1),
          }),
        )
        .max(4)
        .default([]),

      links: z
        .object({
          live: z.string().url().optional(),
          source: z.string().url().optional(),
          secondarySource: z.string().url().optional(),
          secondaryLabel: z.string().optional(),
        })
        .default({}),

      cover: image().optional(),
      gallery: z
        .array(
          z.object({
            image: image(),
            alt: z.string().min(1),
            caption: z.string().optional(),
          }),
        )
        .default([]),

      demo: z
        .object({
          mode: z
            .enum(['video', 'screenshots', 'iframe', 'link-only'])
            .default('screenshots'),
          video: z.string().optional(),
          webm: z.string().optional(),
          poster: z.string().optional(),
          captions: z.string().optional(),
          note: z.string().optional(),
        })
        .optional(),

      seo: z
        .object({
          title: z.string().min(1),
          description: z.string().min(1),
        })
        .optional(),

      problem: z.string().min(1),
      highlights: z.array(z.string().min(1)).min(1).max(6),
    }),
});

export const collections = { projects };
```

- [ ] **Step 2: Write `src/data/site.ts`**

```ts
// showcase/src/data/site.ts
const fallbackUrl = 'https://mukesh-portfolio.pages.dev';

export const site = {
  name: 'Mukesh Kumar',
  role: 'Full-stack developer',
  location: 'Hyderabad, India',
  email: 'mukeshkumar924725@gmail.com',
  github: 'https://github.com/mk90909876-art',
  url: import.meta.env.PUBLIC_SITE_URL ?? fallbackUrl,
  resume: '/resume/Mukesh-Kumar-Resume.pdf',
  availability: 'Open to 2027 software engineering internships',
  defaultTitle: 'Mukesh Kumar — Full-stack developer',
  defaultDescription:
    'Full-stack developer in Hyderabad building resilient React, Node.js, and PostgreSQL products. Case study: Song, an installable music PWA.',
  defaultOgImage: '/og/default.png',
} as const;

export const nav = [
  { label: 'Work', href: '/projects/' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
] as const;
```

- [ ] **Step 3: Write `src/data/principles.ts`**

```ts
// showcase/src/data/principles.ts
export const principles = [
  {
    number: '01',
    title: 'Ship the whole path',
    body: 'I do not stop at the component. I own the API contract, the database policy, the deploy, and the first production failure.',
  },
  {
    number: '02',
    title: 'Design for the failure mode',
    body: 'Background suspension, expired tokens, flaky third-party APIs: the interesting engineering is in what happens when the happy path breaks.',
  },
  {
    number: '03',
    title: 'Make it measurable',
    body: 'Performance budgets, accessibility checks, and real-device testing are part of the definition of done, not a cleanup phase.',
  },
] as const;
```

- [ ] **Step 4: Write the pure project helpers**

```ts
// showcase/src/lib/project-utils.ts
export interface ProjectDataShape {
  title: string;
  order: number;
  featured: boolean;
  draft: boolean;
  stack: string[];
}

export interface ProjectLike {
  id: string;
  data: ProjectDataShape;
}

export function sortProjects<T extends ProjectLike>(projects: T[]): T[] {
  return [...projects].sort((a, b) => {
    if (a.data.featured !== b.data.featured) {
      return a.data.featured ? -1 : 1;
    }
    return (
      a.data.order - b.data.order ||
      a.data.title.localeCompare(b.data.title)
    );
  });
}

export function collectTags<T extends ProjectLike>(projects: T[]): string[] {
  const tags = new Map<string, string>();
  for (const project of projects) {
    for (const tag of project.data.stack) {
      const key = tag.toLowerCase();
      if (!tags.has(key)) tags.set(key, tag);
    }
  }
  return [...tags.values()].sort((a, b) => a.localeCompare(b));
}

export function filterByTag<T extends ProjectLike>(
  projects: T[],
  tag: string,
): T[] {
  const normalized = tag.trim().toLowerCase();
  if (!normalized || normalized === 'all') return [...projects];
  return projects.filter((project) =>
    project.data.stack.some((item) => item.toLowerCase() === normalized),
  );
}

export function getFeatured<T extends ProjectLike>(
  projects: T[],
): T | undefined {
  return sortProjects(projects)[0];
}
```

- [ ] **Step 5: Create the initial Song entry (valid, real data)**

```mdx
---
title: Song
tagline: A private music player that keeps playing when the phone locks.
summary: Song is an installable, full-stack music PWA. It streams at up to 320 kbps, syncs likes and playlists through Supabase, and treats mobile background audio as a first-class engineering problem.
role: Solo developer — product, frontend, API, database, deployment
timeframe: 2025 — present
status: live
featured: true
order: 1
draft: false

stack:
  - React 19
  - Vite 7
  - Tailwind CSS 4
  - Zustand 5
  - React Router 7
  - Node.js
  - Express 4
  - Supabase
  - PostgreSQL
  - JWT
  - PWA
  - Cloudflare Pages
  - Render

metrics:
  - value: 320 kbps
    label: Maximum stream quality
  - value: "5"
    label: RLS-protected tables
  - value: "3"
    label: Rate-limit tiers
  - value: "100"
    label: Track history cap per user

links:
  live: https://song-frontend.pages.dev/
  source: https://github.com/mk90909876-art/Song-Frontend
  secondarySource: https://github.com/mk90909876-art/Song-Backend
  secondaryLabel: Backend source

demo:
  mode: video
  video: /media/song/demo.mp4
  webm: /media/song/demo.webm
  poster: /media/song/demo-poster.webp
  captions: /media/song/demo.en.vtt
  note: The live API runs on Render's free tier. After idle, the first request can take up to a minute to wake.

problem: Consumer music apps are built for ad inventory, not the listener. Song asks whether a browser player can feel native enough to install — and what it takes to keep working when the network, token, or operating system gets in the way.

highlights:
  - One audio element plus a silent Web Audio buffer keeps background playback alive without stealing Media Session.
  - A single-flight Axios refresh queue and BroadcastChannel sync prevent concurrent 401 stampedes and cross-tab token drift.
  - Optimistic Zustand mutations with a localStorage cache make likes and playlists instant while Supabase RLS remains the authorization boundary.
  - A custom service worker, manifest, iOS splash screens, and app shortcuts make the PWA installable and repeat visits fast.
  - Helmet, HSTS, a CORS allowlist, Zod validation, and three rate-limit tiers harden a free-tier Express API.
---

Song is a full-stack, installable music player. This entry is expanded into the
complete case study in Task 10.
```

- [ ] **Step 6: Run the unit tests to confirm GREEN**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm test
npm run build
```

Expected: all Vitest tests pass; `astro build` validates the Song frontmatter and builds successfully.

- [ ] **Step 7: Commit**

```powershell
git add src/content.config.ts src/data src/lib src/content/projects/song.mdx
git commit -m "feat: add project content schema and site data"
```

---

### Task 4: Build the design system, base layout, header, and footer

**Files:**
- Create: `showcase/src/styles/global.css`
- Create: `showcase/src/layouts/BaseLayout.astro`
- Create: `showcase/src/components/Header.astro`
- Create: `showcase/src/components/Footer.astro`
- Create: `showcase/src/components/ButtonLink.astro`
- Create: `showcase/src/components/Tag.astro`
- Create: `showcase/src/components/SectionHeading.astro`
- Modify: `showcase/src/pages/index.astro` (temporary shell)

**Interfaces:**
- Consumes: `site`, `nav` from `src/data/site.ts`.
- Produces:
  - CSS tokens and component classes: `.container-page`, `.eyebrow`, `.btn`, `.btn--primary`, `.btn--secondary`, `.tag`, `.card`, `.prose`, `.skip-link`, `.filter-btn`.
  - `BaseLayout` props: `title?`, `description?`, `image?`, `type?`, `noindex?`, `jsonLd?`, plus a `head` named slot.
  - `ButtonLink` props: `href`, `variant` (`primary` | `secondary`), `external?`.
  - `Tag` prop: `label`.
  - `SectionHeading` props: `eyebrow`, `title`, `description?`, `id?`.

- [ ] **Step 1: Write the global stylesheet**

```css
/* showcase/src/styles/global.css */
@import "@fontsource/outfit/latin-400.css";
@import "@fontsource/outfit/latin-500.css";
@import "@fontsource/outfit/latin-600.css";
@import "@fontsource/outfit/latin-700.css";
@import "@fontsource/syne/latin-700.css";
@import "@fontsource/syne/latin-800.css";
@import "tailwindcss";

@theme {
  --font-sans: "Outfit", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Syne", ui-sans-serif, system-ui, sans-serif;

  --color-paper: #f7f4ee;
  --color-paper-raised: #fffdf8;
  --color-ink: #141210;
  --color-muted: #655e55;
  --color-line: #ddd6ca;
  --color-accent: #d8432b;
  --color-accent-strong: #a72f1c;
  --color-accent-soft: #f6d9d2;

  --radius-card: 1.25rem;
  --shadow-card:
    0 1px 0 rgb(20 18 16 / 0.04),
    0 18px 50px -30px rgb(20 18 16 / 0.35);
}

@layer base {
  :root {
    color-scheme: light dark;
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --color-paper: #12100e;
      --color-paper-raised: #1a1714;
      --color-ink: #f4efe7;
      --color-muted: #aaa096;
      --color-line: #2e2925;
      --color-accent: #ff6a4d;
      --color-accent-strong: #ff8a73;
      --color-accent-soft: #3a1f19;
      --shadow-card:
        0 1px 0 rgb(255 255 255 / 0.04),
        0 18px 50px -30px rgb(0 0 0 / 0.8);
    }
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    @apply min-h-dvh bg-paper font-sans text-ink antialiased;
  }

  ::selection {
    background: var(--color-accent-soft);
    color: var(--color-ink);
  }

  :focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 3px;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }

    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
}

@layer components {
  .container-page {
    width: min(100% - 2rem, 72rem);
    margin-inline: auto;
  }

  .eyebrow {
    @apply text-xs font-semibold uppercase tracking-[0.18em] text-accent-strong;
  }

  .btn {
    @apply inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors;
  }

  .btn--primary {
    @apply border-ink bg-ink text-paper hover:border-accent hover:bg-accent;
  }

  .btn--secondary {
    @apply border-line bg-transparent text-ink hover:border-ink;
  }

  .tag {
    @apply inline-flex items-center rounded-full border border-line bg-paper-raised px-2.5 py-1 text-xs font-medium text-muted;
  }

  .card {
    @apply rounded-[var(--radius-card)] border border-line bg-paper-raised shadow-[var(--shadow-card)];
  }

  .filter-btn {
    @apply rounded-full border border-line px-3 py-1.5 text-sm text-muted transition-colors hover:border-ink hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper;
  }

  .prose {
    @apply max-w-[68ch] text-[1.0625rem] leading-8 text-ink;
  }

  .prose h2 {
    @apply mb-4 mt-14 font-display text-3xl font-bold tracking-tight;
  }

  .prose h3 {
    @apply mb-3 mt-10 font-display text-xl font-bold;
  }

  .prose p {
    @apply my-4 text-muted;
  }

  .prose ul {
    @apply my-4 list-disc space-y-2 pl-5 text-muted;
  }

  .prose ol {
    @apply my-4 list-decimal space-y-2 pl-5 text-muted;
  }

  .prose strong {
    @apply text-ink;
  }

  .prose a {
    @apply text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent-strong;
  }

  .prose code {
    @apply rounded bg-paper px-1.5 py-0.5 font-mono text-[0.9em] text-ink;
  }

  .prose pre {
    @apply my-6 overflow-x-auto rounded-2xl border border-line bg-[#12100e] p-5 text-sm text-[#f4efe7];
  }

  .prose pre code {
    @apply bg-transparent p-0 text-inherit;
  }

  .prose blockquote {
    @apply my-6 border-l-2 border-accent pl-5 text-lg italic text-ink;
  }

  .skip-link {
    @apply sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-paper;
  }
}
```

- [ ] **Step 2: Write the base layout (temporary inline meta; SEO component arrives in Task 5)**

```astro
---
// showcase/src/layouts/BaseLayout.astro
import '../styles/global.css';
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';
import { site } from '../data/site';

interface Props {
  title?: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  jsonLd?: Record<string, unknown>[];
}

const {
  title = site.defaultTitle,
  description = site.defaultDescription,
} = Astro.props;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <slot name="head" />
  </head>
  <body class="flex min-h-dvh flex-col">
    <a class="skip-link" href="#main">Skip to content</a>
    <Header />
    <main id="main" tabindex="-1" class="flex-1">
      <slot />
    </main>
    <Footer />
  </body>
</html>
```

- [ ] **Step 3: Write `Header.astro`**

```astro
---
// showcase/src/components/Header.astro
import { nav, site } from '../data/site';

const path = Astro.url.pathname;
const isActive = (href: string) =>
  href.startsWith('/') &&
  !href.includes('#') &&
  (href === '/' ? path === '/' : path.startsWith(href));
---
<header class="border-b border-line/80 bg-paper/90 backdrop-blur">
  <div class="container-page flex items-center justify-between gap-4 py-4">
    <a href="/" class="group flex items-center gap-3" aria-label={`${site.name} — home`}>
      <span class="grid size-10 place-items-center rounded-full border border-ink font-display text-sm font-bold">
        MK
      </span>
      <span class="hidden sm:block">
        <span class="block text-sm font-semibold">{site.name}</span>
        <span class="block text-xs text-muted">{site.role}</span>
      </span>
    </a>

    <nav class="hidden items-center gap-1 md:flex" aria-label="Primary">
      {nav.map((item) => (
        <a
          href={item.href}
          class:list={[
            'rounded-full px-3 py-2 text-sm transition-colors',
            isActive(item.href)
              ? 'bg-ink text-paper'
              : 'text-muted hover:text-ink',
          ]}
          aria-current={isActive(item.href) ? 'page' : undefined}
        >
          {item.label}
        </a>
      ))}
      <a
        href={site.resume}
        class="btn btn--secondary ml-2"
        target="_blank"
        rel="noopener noreferrer"
      >
        Résumé
      </a>
    </nav>

    <details class="relative md:hidden">
      <summary
        class="grid size-10 cursor-pointer list-none place-items-center rounded-full border border-line"
        aria-label="Open menu"
      >
        <span class="sr-only">Menu</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          class="size-5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
        >
          <path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round" />
        </svg>
      </summary>
      <nav
        class="absolute right-0 z-50 mt-3 w-56 rounded-2xl border border-line bg-paper-raised p-2 shadow-xl"
        aria-label="Mobile"
      >
        {nav.map((item) => (
          <a
            href={item.href}
            class="block rounded-xl px-3 py-2 text-sm text-muted hover:bg-paper hover:text-ink"
          >
            {item.label}
          </a>
        ))}
        <a
          href={site.resume}
          class="mt-1 block rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-paper"
          target="_blank"
          rel="noopener noreferrer"
        >
          Résumé
        </a>
      </nav>
    </details>
  </div>
</header>
```

- [ ] **Step 4: Write `Footer.astro`**

```astro
---
// showcase/src/components/Footer.astro
import { site } from '../data/site';

const year = new Date().getFullYear();
---
<footer class="border-t border-line">
  <div class="container-page flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
    <p class="text-sm text-muted">
      © {year} {site.name}. Built with Astro. Deployed on Cloudflare Pages.
    </p>
    <div class="flex gap-4 text-sm">
      <a href={`mailto:${site.email}`} class="hover:text-accent-strong">Email</a>
      <a
        href={site.github}
        target="_blank"
        rel="noopener noreferrer"
        class="hover:text-accent-strong"
      >
        GitHub
      </a>
      <a
        href={site.resume}
        target="_blank"
        rel="noopener noreferrer"
        class="hover:text-accent-strong"
      >
        Résumé
      </a>
    </div>
  </div>
</footer>
```

- [ ] **Step 5: Write `ButtonLink.astro`, `Tag.astro`, and `SectionHeading.astro`**

```astro
---
// showcase/src/components/ButtonLink.astro
interface Props {
  href: string;
  variant?: 'primary' | 'secondary';
  external?: boolean;
}

const { href, variant = 'primary', external = false } = Astro.props;
const isExternal = external || /^https?:\/\//.test(href);
---
<a
  href={href}
  class:list={['btn', variant === 'primary' ? 'btn--primary' : 'btn--secondary']}
  target={isExternal ? '_blank' : undefined}
  rel={isExternal ? 'noopener noreferrer' : undefined}
>
  <slot />
</a>
```

```astro
---
// showcase/src/components/Tag.astro
interface Props {
  label: string;
}
---
<span class="tag">{Astro.props.label}</span>
```

```astro
---
// showcase/src/components/SectionHeading.astro
interface Props {
  eyebrow: string;
  title: string;
  description?: string;
  id?: string;
}

const { eyebrow, title, description, id } = Astro.props;
---
<div class="max-w-3xl">
  <p class="eyebrow">{eyebrow}</p>
  <h2
    id={id}
    class="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl"
  >
    {title}
  </h2>
  {description && (
    <p class="mt-4 text-lg leading-8 text-muted">{description}</p>
  )}
</div>
```

- [ ] **Step 6: Replace the default home page with a temporary shell**

```astro
---
// showcase/src/pages/index.astro
import BaseLayout from '../layouts/BaseLayout.astro';
import { site } from '../data/site';
---
<BaseLayout>
  <section class="container-page py-20">
    <h1 class="font-display text-4xl font-bold">{site.name}</h1>
    <p class="mt-4 text-muted">{site.role}</p>
  </section>
</BaseLayout>
```

- [ ] **Step 7: Verify the build**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run build
```

Expected: exit 0. The temporary home page renders; fonts and CSS are bundled.

- [ ] **Step 8: Commit**

```powershell
git add src/styles src/layouts src/components src/pages/index.astro
git commit -m "feat: add design system and base layout"
```

---

### Task 5: Add SEO, JSON-LD, and social metadata

**Files:**
- Create: `showcase/src/lib/schema.ts`
- Create: `showcase/src/components/SEO.astro`
- Create: `showcase/tests/unit/schema.test.ts`
- Modify: `showcase/src/layouts/BaseLayout.astro`

**Interfaces:**
- Consumes: `site` from `src/data/site.ts`.
- Produces:
  - `serializeJsonLd(value: unknown): string`
  - `personSchema()`, `websiteSchema()`, `projectSchema(input)`
  - `SEO` props: `title`, `description`, `image?`, `type?`, `noindex?`, `jsonLd?`
  - `BaseLayout` now delegates head metadata to `SEO` and accepts a `jsonLd` array.

- [ ] **Step 1: Write the failing schema unit tests**

```ts
// showcase/tests/unit/schema.test.ts
import { describe, expect, it } from 'vitest';
import {
  personSchema,
  projectSchema,
  serializeJsonLd,
  websiteSchema,
} from '../../src/lib/schema';

describe('serializeJsonLd', () => {
  it('escapes closing script tags', () => {
    const output = serializeJsonLd({ value: '</script><script>alert(1)</script>' });

    expect(output).not.toContain('</script>');
    expect(output).toContain('\\u003c/script>');
  });
});

describe('personSchema', () => {
  it('describes the site owner', () => {
    const schema = personSchema();

    expect(schema['@type']).toBe('Person');
    expect(schema.name).toBe('Mukesh Kumar');
    expect(schema.sameAs).toContain('https://github.com/mk90909876-art');
  });
});

describe('websiteSchema', () => {
  it('describes the portfolio site', () => {
    const schema = websiteSchema();

    expect(schema['@type']).toBe('WebSite');
    expect(schema.url).toContain('mukesh-portfolio.pages.dev');
  });
});

describe('projectSchema', () => {
  it('describes a case study', () => {
    const schema = projectSchema({
      title: 'Song',
      description: 'A music PWA case study.',
      url: 'https://mukesh-portfolio.pages.dev/projects/song/',
      keywords: ['React', 'Supabase'],
    });

    expect(schema['@type']).toBe('CreativeWork');
    expect(schema.name).toBe('Song');
    expect(schema.keywords).toBe('React, Supabase');
    expect(schema.author).toMatchObject({ name: 'Mukesh Kumar' });
  });
});
```

- [ ] **Step 2: Run the test to confirm RED**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm test -- tests/unit/schema.test.ts
```

Expected: FAIL with `Failed to resolve import "../../src/lib/schema"`.

- [ ] **Step 3: Implement `src/lib/schema.ts`**

```ts
// showcase/src/lib/schema.ts
import { site } from '../data/site';

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function personSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    email: `mailto:${site.email}`,
    url: site.url,
    sameAs: [site.github],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Hyderabad',
      addressCountry: 'IN',
    },
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${site.name} — Portfolio`,
    url: site.url,
    description: site.defaultDescription,
  };
}

export function projectSchema(input: {
  title: string;
  description: string;
  url: string;
  image?: string;
  dateCreated?: string;
  keywords: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: input.title,
    description: input.description,
    url: input.url,
    ...(input.image ? { image: input.image } : {}),
    ...(input.dateCreated ? { dateCreated: input.dateCreated } : {}),
    keywords: input.keywords.join(', '),
    author: {
      '@type': 'Person',
      name: site.name,
      url: site.url,
    },
  };
}
```

- [ ] **Step 4: Write `SEO.astro`**

```astro
---
// showcase/src/components/SEO.astro
import { site } from '../data/site';
import {
  personSchema,
  serializeJsonLd,
  websiteSchema,
} from '../lib/schema';

interface Props {
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  jsonLd?: Record<string, unknown>[];
}

const {
  title,
  description,
  image = site.defaultOgImage,
  type = 'website',
  noindex = false,
  jsonLd = [],
} = Astro.props;

const canonical = new URL(Astro.url.pathname, site.url).href;
const ogImage = new URL(image, site.url).href;
const graph = [personSchema(), websiteSchema(), ...jsonLd];
---
<title>{title}</title>
<meta name="description" content={description} />
<meta name="author" content={site.name} />
<link rel="canonical" href={canonical} />
{noindex && <meta name="robots" content="noindex, nofollow" />}

<meta property="og:type" content={type} />
<meta property="og:site_name" content={site.name} />
<meta property="og:title" content={title} />
<meta property="og:description" content={description} />
<meta property="og:url" content={canonical} />
<meta property="og:image" content={ogImage} />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content={`${site.name} — ${site.role}`} />

<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content={title} />
<meta name="twitter:description" content={description} />
<meta name="twitter:image" content={ogImage} />

<script type="application/ld+json" set:html={serializeJsonLd(graph)} />
```

- [ ] **Step 5: Update `BaseLayout.astro` to use `SEO`**

Replace the `<title>` and `<meta name="description">` lines with:

```astro
---
import SEO from '../components/SEO.astro';
// ...existing imports...
---
<SEO
  title={title}
  description={description}
  image={image}
  type={type}
  noindex={noindex}
  jsonLd={jsonLd}
/>
```

The full `<head>` becomes:

```astro
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <SEO
    title={title}
    description={description}
    image={image}
    type={type}
    noindex={noindex}
    jsonLd={jsonLd}
  />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <slot name="head" />
</head>
```

- [ ] **Step 6: Run tests and build to confirm GREEN**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm test
npm run build
```

Expected: all unit tests pass; `astro check` reports 0 errors.

- [ ] **Step 7: Commit**

```powershell
git add src/lib/schema.ts src/components/SEO.astro src/layouts/BaseLayout.astro tests/unit/schema.test.ts
git commit -m "feat: add SEO and JSON-LD metadata"
```

### Task 6: Build the home page and the featured project card

**Files:**
- Create: `showcase/src/components/ProjectCard.astro`
- Create: `showcase/src/components/MetricGrid.astro`
- Modify: `showcase/src/pages/index.astro`
- Test: `showcase/tests/e2e/home.spec.ts` (written in Task 2)

**Interfaces:**
- Consumes: `ProjectCard` receives a `CollectionEntry<'projects'>`; `MetricGrid` receives `{ value, label }[]`.
- Produces: the real home page with one `h1`, the featured Song card, the three principles, about, and contact sections.

- [ ] **Step 1: Run the home test to confirm RED**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run test:e2e -- --grep "home presents"
```

Expected: FAIL because the temporary shell has no hero, featured card, or email link.

- [ ] **Step 2: Write `ProjectCard.astro`**

```astro
---
// showcase/src/components/ProjectCard.astro
import { Picture } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import Tag from './Tag.astro';

interface Props {
  project: CollectionEntry<'projects'>;
  featured?: boolean;
}

const { project, featured = false } = Astro.props;
const href = `/projects/${project.id}/`;
const { title, tagline, stack, metrics, status } = project.data;
---
<article
  class:list={['card group overflow-hidden', featured && 'md:col-span-2']}
  data-project-card
  data-tags={stack.join('|')}
>
  <a
    href={href}
    class:list={[
      'block focus-visible:outline-none',
      featured && 'md:grid md:grid-cols-[1.05fr_0.95fr]',
    ]}
    aria-label={`Read the ${title} case study`}
  >
    <div
      class:list={[
        'relative overflow-hidden border-line bg-ink/5',
        featured
          ? 'aspect-[16/10] border-b md:h-full md:border-b-0 md:border-r'
          : 'aspect-[16/9] border-b',
      ]}
    >
      {project.data.cover ? (
        <Picture
          src={project.data.cover}
          formats={['avif', 'webp']}
          widths={featured ? [640, 960, 1280] : [480, 720]}
          sizes={featured
            ? '(min-width: 768px) 50vw, 100vw'
            : '(min-width: 768px) 33vw, 100vw'}
          alt=""
          class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          loading={featured ? 'eager' : 'lazy'}
          fetchpriority={featured ? 'high' : undefined}
          decoding="async"
        />
      ) : (
        <div class="flex h-full items-end bg-[linear-gradient(135deg,var(--color-accent-soft),var(--color-paper))] p-6">
          <span class="font-display text-4xl font-bold">{title}</span>
        </div>
      )}
    </div>

    <div class="p-6 md:p-8">
      <div class="flex items-center justify-between gap-3">
        <p class="eyebrow">{status === 'live' ? 'Live' : status}</p>
        {featured && (
          <span class="text-xs text-muted">Featured case study</span>
        )}
      </div>

      <h3 class="mt-3 font-display text-2xl font-bold tracking-tight md:text-3xl">
        {title}
      </h3>
      <p class="mt-2 max-w-prose text-muted">{tagline}</p>

      <ul class="mt-4 flex flex-wrap gap-2" aria-label="Tech stack">
        {stack.slice(0, featured ? 8 : 5).map((item) => (
          <li><Tag label={item} /></li>
        ))}
      </ul>

      {metrics.length > 0 && (
        <dl class="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-5 sm:grid-cols-4">
          {metrics.map((metric) => (
            <div class="flex flex-col-reverse">
              <dt class="mt-1 text-[0.65rem] uppercase tracking-wide text-muted">
                {metric.label}
              </dt>
              <dd class="font-display text-lg font-bold">{metric.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <span class="mt-6 inline-flex items-center gap-2 text-sm font-semibold">
        Read the case study <span aria-hidden="true">→</span>
      </span>
    </div>
  </a>
</article>
```

- [ ] **Step 3: Write `MetricGrid.astro`**

```astro
---
// showcase/src/components/MetricGrid.astro
interface Props {
  metrics: { value: string; label: string }[];
  class?: string;
}

const { metrics, class: className = '' } = Astro.props;
---
<dl class:list={['grid grid-cols-2 gap-4 sm:grid-cols-4', className]}>
  {metrics.map((metric) => (
    <div class="flex flex-col-reverse border-t border-line pt-3">
      <dt class="mt-1 text-xs uppercase tracking-wide text-muted">
        {metric.label}
      </dt>
      <dd class="font-display text-2xl font-bold">{metric.value}</dd>
    </div>
  ))}
</dl>
```

- [ ] **Step 4: Replace `src/pages/index.astro` with the home page**

```astro
---
// showcase/src/pages/index.astro
import BaseLayout from '../layouts/BaseLayout.astro';
import ButtonLink from '../components/ButtonLink.astro';
import ProjectCard from '../components/ProjectCard.astro';
import SectionHeading from '../components/SectionHeading.astro';
import { getCollection } from 'astro:content';
import { getFeatured, sortProjects } from '../lib/project-utils';
import { principles } from '../data/principles';
import { site } from '../data/site';

const projects = await getCollection('projects', ({ data }) => !data.draft);
const featured = getFeatured(projects);
const ordered = sortProjects(projects);
const more = ordered.filter((project) => project.id !== featured?.id).slice(0, 2);
---
<BaseLayout title={site.defaultTitle} description={site.defaultDescription}>
  <section class="container-page grid items-start gap-12 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
    <div class="max-w-3xl">
      <p class="eyebrow">{site.role} · {site.location}</p>
      <h1 class="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
        Full-stack developer building products that hold up in the real world.
      </h1>
      <p class="mt-6 max-w-2xl text-lg leading-8 text-muted">
        I'm Mukesh Kumar. I design and ship end-to-end web apps — React
        interfaces, Node APIs, PostgreSQL policies, and the Cloudflare deployment
        that puts them online.
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/projects/song/">
          Explore the Song case study <span aria-hidden="true">→</span>
        </ButtonLink>
        <ButtonLink href={site.resume} variant="secondary" external>
          Read my résumé
        </ButtonLink>
      </div>
      <p class="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-paper-raised px-3 py-1.5 text-xs font-semibold">
        <span class="size-2 rounded-full bg-emerald-500" aria-hidden="true"></span>
        {site.availability}
      </p>
      <p class="mt-8 text-xs uppercase tracking-[0.18em] text-muted">
        React · Node.js · PostgreSQL · Cloudflare
      </p>
    </div>

    <aside class="card p-6 sm:p-8" aria-labelledby="currently-shipping">
      <p class="eyebrow">Currently shipping</p>
      <h2 id="currently-shipping" class="mt-3 font-display text-2xl font-bold">
        Song
      </h2>
      <p class="mt-2 text-sm leading-6 text-muted">
        An installable music PWA with background audio, cross-device library
        sync, and a Supabase-backed API.
      </p>
      <dl class="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-4 text-center">
        <div class="flex flex-col-reverse">
          <dt class="mt-1 text-[0.6rem] uppercase tracking-wide text-muted">Max quality</dt>
          <dd class="font-display text-base font-bold">320 kbps</dd>
        </div>
        <div class="flex flex-col-reverse">
          <dt class="mt-1 text-[0.6rem] uppercase tracking-wide text-muted">RLS tables</dt>
          <dd class="font-display text-base font-bold">5</dd>
        </div>
        <div class="flex flex-col-reverse">
          <dt class="mt-1 text-[0.6rem] uppercase tracking-wide text-muted">Rate tiers</dt>
          <dd class="font-display text-base font-bold">3</dd>
        </div>
      </dl>
      <a href="/projects/song/" class="mt-6 inline-flex text-sm font-semibold hover:text-accent-strong">
        See how it works <span aria-hidden="true">→</span>
      </a>
    </aside>
  </section>

  <section id="work" class="container-page py-16" aria-labelledby="work-title">
    <SectionHeading
      id="work-title"
      eyebrow="Selected work"
      title="A case study, not a screenshot gallery."
      description="One product, examined end to end: the problem, the architecture, the failure modes, and the tradeoffs I would revisit."
    />
    {featured ? (
      <div class="mt-10">
        <ProjectCard project={featured} featured />
      </div>
    ) : (
      <p class="mt-8 text-muted">More case studies are in progress.</p>
    )}
    {more.length > 0 && (
      <div class="mt-6 grid gap-6 md:grid-cols-2">
        {more.map((project) => <ProjectCard project={project} />)}
      </div>
    )}
  </section>

  <section class="border-y border-line bg-paper-raised/60">
    <div class="container-page py-16">
      <SectionHeading
        eyebrow="How I work"
        title="Three habits that show up in the code."
      />
      <div class="mt-10 grid gap-4 md:grid-cols-3">
        {principles.map((principle) => (
          <article class="card p-6">
            <p class="font-display text-sm font-bold text-accent-strong">
              {principle.number}
            </p>
            <h3 class="mt-3 font-display text-xl font-bold">{principle.title}</h3>
            <p class="mt-2 text-sm leading-6 text-muted">{principle.body}</p>
          </article>
        ))}
      </div>
    </div>
  </section>

  <section id="about" class="container-page py-16" aria-labelledby="about-title">
    <SectionHeading
      id="about-title"
      eyebrow="About"
      title="Full-stack by practice, curious by default."
    />
    <div class="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div class="prose">
        <p>
          I'm a Computer Science undergraduate at St. Martin's Engineering
          College in Hyderabad, expected to graduate in 2027. I learn by building
          complete products: Song started as a question about whether a browser
          music player could feel native, and became a full-stack exercise in
          auth, background audio, offline caching, and database security.
        </p>
        <p>
          I care about interfaces that stay fast under real network conditions,
          APIs that fail predictably, and deployments that are boring to operate.
          I use AI-assisted development to move quickly, but I own the
          architecture, the debugging, and the tradeoffs.
        </p>
      </div>
      <div>
        <p class="eyebrow">Education</p>
        <p class="mt-2 font-semibold">B.Tech, Computer Science &amp; Engineering</p>
        <p class="text-sm text-muted">
          St. Martin's Engineering College · Expected 2027 · CGPA 8.34
        </p>
        <p class="eyebrow mt-8">Stack</p>
        <dl class="mt-3 space-y-3 text-sm">
          <div><dt class="font-semibold">Frontend</dt><dd class="text-muted">React, Tailwind CSS, Zustand, Vite</dd></div>
          <div><dt class="font-semibold">Backend</dt><dd class="text-muted">Node.js, Express, REST, JWT</dd></div>
          <div><dt class="font-semibold">Data</dt><dd class="text-muted">PostgreSQL, Supabase, RLS, MySQL</dd></div>
          <div><dt class="font-semibold">Platform</dt><dd class="text-muted">Cloudflare Pages, Render, Git</dd></div>
        </dl>
      </div>
    </div>
  </section>

  <section id="contact" class="container-page pb-20">
    <div class="card overflow-hidden p-8 sm:p-12">
      <p class="eyebrow">Contact</p>
      <h2 class="mt-3 font-display text-3xl font-bold sm:text-4xl">
        Hiring for a 2027 internship?
      </h2>
      <p class="mt-4 max-w-2xl text-lg leading-8 text-muted">
        I'm looking for a software engineering internship where I can work across
        the stack and ship to real users. Email is the fastest way to reach me.
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <ButtonLink href={`mailto:${site.email}`}>Email me</ButtonLink>
        <ButtonLink href={site.github} variant="secondary" external>GitHub</ButtonLink>
        <ButtonLink href={site.resume} variant="secondary" external>
          Download résumé
        </ButtonLink>
      </div>
    </div>
  </section>
</BaseLayout>
```

- [ ] **Step 5: Run the home test to confirm GREEN**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run test:e2e -- --grep "home presents"
```

Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add src/components/ProjectCard.astro src/components/MetricGrid.astro src/pages/index.astro
git commit -m "feat: build portfolio home and featured project card"
```

---

### Task 7: Build the projects index with accessible tag filtering

**Files:**
- Create: `showcase/src/pages/projects/index.astro`
- Create: `showcase/src/scripts/project-filter.ts`
- Create: `showcase/tests/e2e/projects.spec.ts`
- Modify: `showcase/tests/unit/project-utils.test.ts` (add unknown-tag case)

**Interfaces:**
- Consumes: `ProjectCard`, `collectTags`, `sortProjects`.
- Produces: `/projects/` with filter buttons (`data-filter`), cards (`data-project-card`, `data-tags`), a polite count (`data-project-count`), and an empty state (`data-empty-state`).

- [ ] **Step 1: Add the unknown-tag unit test**

Append inside the `filterByTag` describe block:

```ts
it('returns an empty array when no project matches', () => {
  const input = [project('a', { stack: ['React'] })];
  expect(filterByTag(input, 'Svelte')).toEqual([]);
});
```

- [ ] **Step 2: Write the failing projects page test**

```ts
// showcase/tests/e2e/projects.spec.ts
import { expect, test } from '@playwright/test';

test('projects index lists Song and filters by stack', async ({ page }) => {
  await page.goto('/projects/');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Projects' }),
  ).toBeVisible();
  await expect(page.locator('[data-project-card]')).toHaveCount(1);
  await expect(
    page.getByRole('link', { name: /read the song case study/i }),
  ).toBeVisible();

  const react = page.getByRole('button', { name: 'React 19' });
  await react.click();

  await expect(react).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/tag=React(\+|%20)19/);
  await expect(
    page.locator('[data-project-card]:not([hidden])'),
  ).toHaveCount(1);
  await expect(page.locator('[data-project-count]')).toHaveText('1 project');
});

test('projects index preserves a shared tag URL', async ({ page }) => {
  await page.goto('/projects/?tag=Supabase');

  await expect(
    page.getByRole('button', { name: 'Supabase' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.locator('[data-project-card]:not([hidden])'),
  ).toHaveCount(1);
});
```

- [ ] **Step 3: Run the test to confirm RED**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm test
npm run test:e2e -- --grep "projects index"
```

Expected: the unit test fails with the missing empty-array assertion (the implementation already handles it, so it may pass); the Playwright tests fail because `/projects/` does not exist.

- [ ] **Step 4: Write the filter module**

```ts
// showcase/src/scripts/project-filter.ts
const root = document.querySelector<HTMLElement>('[data-project-filter]');

if (root) {
  const buttons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-filter]'),
  );
  const cards = Array.from(
    document.querySelectorAll<HTMLElement>('[data-project-card]'),
  );
  const count = document.querySelector<HTMLElement>('[data-project-count]');
  const empty = document.querySelector<HTMLElement>('[data-empty-state]');

  const apply = (tag: string) => {
    let visible = 0;

    buttons.forEach((button) => {
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.filter === tag),
      );
    });

    cards.forEach((card) => {
      const tags = (card.dataset.tags ?? '')
        .split('|')
        .map((value) => value.toLowerCase());
      const show = tag === 'all' || tags.includes(tag.toLowerCase());
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (count) {
      count.textContent = `${visible} project${visible === 1 ? '' : 's'}`;
    }
    if (empty) empty.hidden = visible !== 0;

    const url = new URL(window.location.href);
    if (tag === 'all') url.searchParams.delete('tag');
    else url.searchParams.set('tag', tag);
    window.history.replaceState({}, '', url);
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      apply(button.dataset.filter ?? 'all');
    });
  });

  const initial = new URLSearchParams(window.location.search).get('tag');
  if (
    initial &&
    buttons.some(
      (button) =>
        button.dataset.filter?.toLowerCase() === initial.toLowerCase(),
    )
  ) {
    apply(initial);
  }
}
```

- [ ] **Step 5: Write `src/pages/projects/index.astro`**

```astro
---
// showcase/src/pages/projects/index.astro
import BaseLayout from '../../layouts/BaseLayout.astro';
import ProjectCard from '../../components/ProjectCard.astro';
import { getCollection } from 'astro:content';
import { collectTags, sortProjects } from '../../lib/project-utils';
import { site } from '../../data/site';

const projects = sortProjects(
  await getCollection('projects', ({ data }) => !data.draft),
);
const tags = collectTags(projects);
const description =
  'Complete products and engineering case studies: React, Node.js, PostgreSQL, and Cloudflare.';
---
<BaseLayout title={`Projects | ${site.name}`} description={description}>
  <section class="container-page py-14">
    <p class="eyebrow">Work</p>
    <h1 class="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
      Projects
    </h1>
    <p class="mt-4 max-w-2xl text-lg leading-8 text-muted">
      Complete products, not tutorials. Each case study covers the problem, the
      architecture, the failure modes, and what I would change.
    </p>

    <div class="mt-10" data-project-filter>
      <p id="filter-label" class="eyebrow">Filter by stack</p>
      <div
        class="mt-3 flex flex-wrap gap-2"
        role="group"
        aria-labelledby="filter-label"
      >
        <button type="button" data-filter="all" aria-pressed="true" class="filter-btn">
          All
        </button>
        {tags.map((tag) => (
          <button type="button" data-filter={tag} aria-pressed="false" class="filter-btn">
            {tag}
          </button>
        ))}
      </div>
      <p class="mt-4 text-sm text-muted" aria-live="polite" data-project-count>
        {projects.length} project{projects.length === 1 ? '' : 's'}
      </p>
    </div>

    <div class="mt-8 grid gap-6 md:grid-cols-2">
      {projects.map((project) => <ProjectCard project={project} />)}
    </div>

    <p class="mt-8 text-muted" hidden data-empty-state>
      No projects use that stack yet.
    </p>
  </section>
</BaseLayout>

<script>
  import '../../scripts/project-filter';
</script>
```

- [ ] **Step 6: Run the tests to confirm GREEN**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm test
npm run test:e2e -- --grep "projects index"
```

Expected: PASS for both unit and Playwright tests.

- [ ] **Step 7: Commit**

```powershell
git add src/pages/projects/index.astro src/scripts/project-filter.ts tests/e2e/projects.spec.ts tests/unit/project-utils.test.ts
git commit -m "feat: add filterable projects index"
```

---

### Task 8: Build the case-study template and demo components

**Files:**
- Create: `showcase/src/pages/projects/[...slug].astro`
- Create: `showcase/src/components/DemoPlayer.astro`
- Create: `showcase/src/components/Gallery.astro`
- Create: `showcase/src/components/ArchitectureDiagram.astro`
- Create: `showcase/src/components/Callout.astro`
- Create: `showcase/tests/e2e/case-study.spec.ts`
- Modify: `showcase/src/content.config.ts` (add `seo.image`)

**Interfaces:**
- Consumes: `CollectionEntry<'projects'>`, `render`, `projectSchema`, `MetricGrid`, `Tag`, `ButtonLink`.
- Produces:
  - `/projects/<slug>/` static route for every non-draft project.
  - `DemoPlayer` props: `video?`, `webm?`, `poster?`, `captions?`, `note?`. The live and
    source links live once, in the case-study header, so a project with any demo mode
    still exposes them and accessible names stay unique.
  - `Gallery` props: `images` (`{ image, alt, caption? }[]`).
  - `Callout` props: `type?`, `title`.
  - `seo.image` optional string in the project schema.

- [ ] **Step 1: Add `seo.image` to the schema**

Inside the `seo` object in `src/content.config.ts`, after `description`, add:

```ts
image: z.string().optional(),
```

- [ ] **Step 2: Write the failing case-study test**

```ts
// showcase/tests/e2e/case-study.spec.ts
import { expect, test } from '@playwright/test';

test('Song case study renders header and links without framing the app', async ({
  page,
}) => {
  await page.goto('/projects/song/');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Song' }),
  ).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);

  await expect(
    page.getByRole('link', { name: /open live app/i }),
  ).toHaveAttribute('href', 'https://song-frontend.pages.dev/');
  await expect(
    page.getByRole('link', { name: /frontend source/i }),
  ).toHaveAttribute(
    'href',
    'https://github.com/mk90909876-art/Song-Frontend',
  );
  await expect(
    page.getByRole('link', { name: /backend source/i }),
  ).toHaveAttribute(
    'href',
    'https://github.com/mk90909876-art/Song-Backend',
  );

  await expect(page.getByText(/320 kbps/).first()).toBeVisible();
});

test('case-study page has a breadcrumb and a way back to all projects', async ({
  page,
}) => {
  await page.goto('/projects/song/');

  await expect(
    page.getByRole('navigation', { name: 'Breadcrumb' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /all projects/i }),
  ).toHaveAttribute('href', '/projects/');
});
```

- [ ] **Step 3: Run the test to confirm RED**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run test:e2e -- --grep "case study"
```

Expected: FAIL because `/projects/song/` has no route yet.

- [ ] **Step 4: Write `DemoPlayer.astro`**

```astro
---
// showcase/src/components/DemoPlayer.astro
interface Props {
  video?: string;
  webm?: string;
  poster?: string;
  captions?: string;
  note?: string;
}

const { video, webm, poster, captions, note } = Astro.props;
---
<figure class="card overflow-hidden">
  <div class="aspect-video bg-ink">
    {video ? (
      <video
        class="h-full w-full"
        controls
        preload="none"
        poster={poster}
        width="1280"
        height="720"
        playsinline
        aria-label="Song product tour"
      >
        {webm && <source src={webm} type="video/webm" />}
        <source src={video} type="video/mp4" />
        {captions && (
          <track
            kind="captions"
            src={captions}
            srclang="en"
            label="English"
            default
          />
        )}
        Your browser does not support the video element.
        <a href={video}>Download the tour</a>.
      </video>
    ) : (
      <img
        src={poster ?? '/og/song.png'}
        alt="Song product tour poster"
        class="h-full w-full object-cover"
        width="1280"
        height="720"
      />
    )}
  </div>

  <figcaption class="space-y-4 p-5">
    <p class="text-sm text-muted">
      A 50-second tour. No audio; captions explain each step.
    </p>
    {note && (
      <p class="rounded-xl border border-line bg-paper p-3 text-sm text-muted">
        <strong class="text-ink">Heads-up:</strong> {note}
      </p>
    )}
  </figcaption>
</figure>
```

- [ ] **Step 5: Write `Gallery.astro`**

```astro
---
// showcase/src/components/Gallery.astro
import { getImage, Picture } from 'astro:assets';

interface GalleryImage {
  image: ImageMetadata;
  alt: string;
  caption?: string;
}

interface Props {
  images: GalleryImage[];
}

const { images } = Astro.props;

const items = await Promise.all(
  images.map(async (item) => ({
    ...item,
    full: (
      await getImage({ src: item.image, width: 1600, format: 'webp' })
    ).src,
  })),
);
---
<section class="mt-16" aria-labelledby="gallery-title">
  <h2 id="gallery-title" class="font-display text-2xl font-bold">Screens</h2>
  <div class="mt-6 grid gap-4 sm:grid-cols-2" data-gallery>
    {items.map((item) => (
      <figure class="card overflow-hidden">
        <a
          href={item.full}
          data-lightbox
          data-caption={item.caption ?? item.alt}
          class="block"
        >
          <Picture
            src={item.image}
            formats={['avif', 'webp']}
            widths={[480, 800, 1200]}
            sizes="(min-width: 640px) 50vw, 100vw"
            alt={item.alt}
            class="aspect-[16/10] w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </a>
        {item.caption && (
          <figcaption class="p-4 text-sm text-muted">{item.caption}</figcaption>
        )}
      </figure>
    ))}
  </div>

  <dialog
    data-lightbox-dialog
    class="m-auto max-h-[90dvh] w-[min(92vw,1100px)] rounded-2xl border border-line bg-paper-raised p-3 backdrop:bg-black/80"
  >
    <div class="flex justify-end">
      <button
        type="button"
        data-close
        class="rounded-full border border-line px-3 py-1.5 text-sm"
      >
        Close
      </button>
    </div>
    <img data-lightbox-image alt="" class="mt-2 max-h-[76dvh] w-full object-contain" />
    <p data-lightbox-caption class="p-3 text-sm text-muted"></p>
  </dialog>
</section>

<script>
  document.querySelectorAll<HTMLElement>('[data-gallery]').forEach((gallery) => {
    const section = gallery.closest('section');
    const dialog = section?.querySelector<HTMLDialogElement>(
      '[data-lightbox-dialog]',
    );
    const image = dialog?.querySelector<HTMLImageElement>(
      '[data-lightbox-image]',
    );
    const caption = dialog?.querySelector<HTMLElement>(
      '[data-lightbox-caption]',
    );
    if (!dialog || !image) return;

    gallery.querySelectorAll<HTMLAnchorElement>('[data-lightbox]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        image.src = link.href;
        image.alt = link.querySelector('img')?.alt ?? '';
        if (caption) caption.textContent = link.dataset.caption ?? '';
        dialog.showModal();
      });
    });

    dialog.querySelector('[data-close]')?.addEventListener('click', () => {
      dialog.close();
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
</script>
```

- [ ] **Step 6: Write `ArchitectureDiagram.astro` and `Callout.astro`**

```astro
---
// showcase/src/components/ArchitectureDiagram.astro
---
<figure class="my-8 rounded-2xl border border-line bg-paper-raised p-5 sm:p-6">
  <figcaption class="eyebrow">System shape</figcaption>
  <ol class="mt-5 space-y-3">
    <li class="rounded-xl border border-line bg-paper p-4">
      <p class="font-display font-bold">1 · Browser — React 19 PWA</p>
      <p class="mt-1 text-sm text-muted">
        Zustand state · one &lt;audio&gt; element · service worker shell ·
        Media Session
      </p>
    </li>
    <li class="rounded-xl border border-line bg-paper p-4">
      <p class="font-display font-bold">2 · Edge — Cloudflare Pages</p>
      <p class="mt-1 text-sm text-muted">
        Static shell, hashed assets, TLS, and the global CDN
      </p>
    </li>
    <li class="rounded-xl border border-line bg-paper p-4">
      <p class="font-display font-bold">3 · API — Express on Render</p>
      <p class="mt-1 text-sm text-muted">
        Supabase JWT verification · Zod validation · rate limits · CORS allowlist
      </p>
    </li>
    <li class="rounded-xl border border-line bg-paper p-4">
      <p class="font-display font-bold">4 · Data — Supabase</p>
      <p class="mt-1 text-sm text-muted">
        Auth · PostgreSQL · row-level security on five user tables
      </p>
    </li>
    <li class="rounded-xl border border-line bg-paper p-4">
      <p class="font-display font-bold">5 · Upstream — JioSaavn / Spotify</p>
      <p class="mt-1 text-sm text-muted">
        Music search and audio URLs · Spotify playlist metadata
      </p>
    </li>
  </ol>
  <p class="mt-4 text-xs text-muted">
    Requests flow from the browser to the API, then to Supabase or the upstream
    catalog. Audio streams from the CDN after the API resolves a URL.
  </p>
</figure>
```

```astro
---
// showcase/src/components/Callout.astro
interface Props {
  type?: 'note' | 'warning' | 'tradeoff';
  title: string;
}

const { type = 'note', title } = Astro.props;
const styles = {
  note: 'border-line bg-paper',
  warning: 'border-accent/40 bg-accent-soft/40',
  tradeoff: 'border-line bg-paper-raised',
};
---
<aside class:list={['my-6 rounded-2xl border p-5', styles[type]]}>
  <p class="font-display text-sm font-bold uppercase tracking-wide">{title}</p>
  <div class="mt-2 text-sm leading-6 text-muted"><slot /></div>
</aside>
```

- [ ] **Step 7: Write `src/pages/projects/[...slug].astro`**

```astro
---
// showcase/src/pages/projects/[...slug].astro
import { getCollection, render } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import ButtonLink from '../../components/ButtonLink.astro';
import DemoPlayer from '../../components/DemoPlayer.astro';
import Gallery from '../../components/Gallery.astro';
import MetricGrid from '../../components/MetricGrid.astro';
import Tag from '../../components/Tag.astro';
import { projectSchema } from '../../lib/schema';
import { site } from '../../data/site';

export async function getStaticPaths() {
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  return projects.map((project) => ({
    params: { slug: project.id },
    props: { project },
  }));
}

interface Props {
  project: CollectionEntry<'projects'>;
}

const { project } = Astro.props;
const { Content } = await render(project);
const { data } = project;
const canonical = new URL(`/projects/${project.id}/`, site.url).href;

const jsonLd = [
  projectSchema({
    title: data.title,
    description: data.summary,
    url: canonical,
    image: data.cover
      ? new URL(data.cover.src, site.url).href
      : undefined,
    keywords: data.stack,
  }),
];
---
<BaseLayout
  title={data.seo?.title ?? `${data.title} — ${data.tagline} | ${site.name}`}
  description={data.seo?.description ?? data.summary}
  image={data.seo?.image}
  type="article"
  jsonLd={jsonLd}
>
  <article class="container-page py-12">
    <nav aria-label="Breadcrumb" class="text-sm text-muted">
      <ol class="flex flex-wrap items-center gap-2">
        <li><a href="/" class="hover:text-ink">Home</a></li>
        <li aria-hidden="true">/</li>
        <li><a href="/projects/" class="hover:text-ink">Projects</a></li>
        <li aria-hidden="true">/</li>
        <li aria-current="page">{data.title}</li>
      </ol>
    </nav>

    <header class="mt-8 max-w-4xl">
      <p class="eyebrow">
        {data.status === 'live' ? 'Live case study' : 'Case study'} · {data.timeframe}
      </p>
      <h1 class="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
        {data.title}
      </h1>
      <p class="mt-4 max-w-3xl text-xl leading-8 text-muted">{data.tagline}</p>

      <ul class="mt-6 flex flex-wrap gap-2" aria-label="Tech stack">
        {data.stack.map((item) => <li><Tag label={item} /></li>)}
      </ul>

      <div class="mt-8 flex flex-wrap gap-3">
        {data.links.live && (
          <ButtonLink href={data.links.live} external>Open live app</ButtonLink>
        )}
        {data.links.source && (
          <ButtonLink href={data.links.source} variant="secondary" external>
            Frontend source
          </ButtonLink>
        )}
        {data.links.secondarySource && (
          <ButtonLink href={data.links.secondarySource} variant="secondary" external>
            {data.links.secondaryLabel ?? 'Source'}
          </ButtonLink>
        )}
      </div>

      <p class="mt-6 text-sm text-muted">
        <span class="font-semibold text-ink">Role:</span> {data.role}
      </p>
    </header>

    {data.demo && data.demo.mode === 'video' && (
      <div class="mt-10">
        <DemoPlayer
          video={data.demo.video}
          webm={data.demo.webm}
          poster={data.demo.poster}
          captions={data.demo.captions}
          note={data.demo.note}
        />
      </div>
    )}

    <div class="mt-10">
      <MetricGrid metrics={data.metrics} />
    </div>

    <div class="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div class="prose">
        <Content />
      </div>

      <aside class="space-y-6">
        <section class="card p-5">
          <h2 class="eyebrow">At a glance</h2>
          <dl class="mt-3 space-y-3 text-sm">
            <div><dt class="font-semibold">Role</dt><dd class="text-muted">{data.role}</dd></div>
            <div><dt class="font-semibold">Timeframe</dt><dd class="text-muted">{data.timeframe}</dd></div>
            <div><dt class="font-semibold">Status</dt><dd class="text-muted">{data.status}</dd></div>
          </dl>
        </section>
      </aside>
    </div>

    {data.gallery.length > 0 && <Gallery images={data.gallery} />}

    <nav class="mt-16 border-t border-line pt-8" aria-label="Project navigation">
      <a href="/projects/" class="text-sm font-semibold hover:text-accent-strong">
        ← All projects
      </a>
    </nav>
  </article>
</BaseLayout>
```

- [ ] **Step 8: Run the tests to confirm GREEN**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run build
npm run test:e2e -- --grep "case study"
```

Expected: build passes; both case-study tests pass. The page has no iframe, and the
header links are unique. The video and captions are asserted in Task 10, after the
`demo` frontmatter exists.

- [ ] **Step 9: Commit**

```powershell
git add src/pages/projects src/components/DemoPlayer.astro src/components/Gallery.astro src/components/ArchitectureDiagram.astro src/components/Callout.astro src/content.config.ts tests/e2e/case-study.spec.ts
git commit -m "feat: add case-study template and demo components"
```

---

### Task 9: Capture and optimize the Song demo media

**Files:**
- Create: `showcase/scripts/optimize-media.mjs`
- Create: `showcase/scripts/encode-demo.ps1`
- Create: `showcase/public/media/song/demo.mp4`
- Create: `showcase/public/media/song/demo.webm`
- Create: `showcase/public/media/song/demo-poster.webp`
- Create: `showcase/public/media/song/demo.en.vtt`
- Create: `showcase/src/assets/projects/song/cover.webp`
- Create: `showcase/src/assets/projects/song/home.webp`
- Create: `showcase/src/assets/projects/song/search.webp`
- Create: `showcase/src/assets/projects/song/player.webp`
- Create: `showcase/src/assets/projects/song/mobile-library.webp`
- Create: `showcase/public/og/default.png`
- Create: `showcase/public/og/song.png`

**Interfaces:**
- Consumes: raw screen recording and screenshots in `showcase/scratch/`; ffmpeg; sharp.
- Produces: compressed media referenced by `song.mdx` and the components.

- [ ] **Step 1: Prepare a demo account**

Create a dedicated account in the Song app with non-sensitive data:

- neutral username `demo`
- a few liked songs
- one playlist named `Portfolio demo`
- no personal email visible in any screenshot

Store the credentials in `showcase/.env.local` (gitignored):

```dotenv
DEMO_EMAIL=demo@example.com
DEMO_PASSWORD=<your-demo-password>
```

Do not commit this file and do not publish these credentials. The portfolio does
not offer a login.

- [ ] **Step 2: Record the tour**

Record at 1280×720 or 1440×900, 30 fps, using OBS Studio or Windows Xbox Game Bar
(`Win+G`). Follow the shot list in
[`CONTENT_SPEC.md` §7.1](file:///C:/Users/mk107/.opencode/plan/portfolio-showcase/2026-12-06-portfolio-showcase-content-spec.md).

Save the raw file as:

```
showcase/scratch/song-demo-raw.mp4
```

Target 48–55 seconds. Do not record audio; the captions carry the meaning.

- [ ] **Step 3: Capture the four screenshots**

Use Chrome DevTools device toolbar:

| Output file | Viewport |
| --- | --- |
| `scratch/song-home.png` | 1440×900 |
| `scratch/song-search.png` | 1440×900 |
| `scratch/song-player.png` | 1440×900 |
| `scratch/song-mobile-library.png` | 390×844 |

Save them in `showcase/scratch/`. Use the demo account only. Check every image for
email addresses, tokens, or personal data before continuing.

- [ ] **Step 4: Write the encoding script**

```powershell
# showcase/scripts/encode-demo.ps1
param(
  [string]$InputFile = "scratch/song-demo-raw.mp4"
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path "public/media/song" | Out-Null

ffmpeg -y -i $InputFile `
  -vf "scale=1280:-2:flags=lanczos,fps=30" `
  -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p `
  -movflags +faststart -an "public/media/song/demo.mp4"

ffmpeg -y -i $InputFile `
  -vf "scale=1280:-2:flags=lanczos,fps=30" `
  -c:v libvpx-vp9 -b:v 0 -crf 36 -row-mt 1 -an `
  "public/media/song/demo.webm"

ffmpeg -y -ss 00:00:03 -i $InputFile -frames:v 1 `
  "scratch/song-demo-poster.png"
```

Run:

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
.\scripts\encode-demo.ps1
```

Expected: `demo.mp4`, `demo.webm`, and `scratch/song-demo-poster.png` are created.

- [ ] **Step 5: Write the image optimizer**

```js
// showcase/scripts/optimize-media.mjs
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const scratch = path.join(root, 'scratch');
const assets = path.join(root, 'src', 'assets', 'projects', 'song');
const media = path.join(root, 'public', 'media', 'song');
const og = path.join(root, 'public', 'og');

await mkdir(assets, { recursive: true });
await mkdir(media, { recursive: true });
await mkdir(og, { recursive: true });

const screenshots = [
  ['song-home.png', 'home.webp'],
  ['song-search.png', 'search.webp'],
  ['song-player.png', 'player.webp'],
  ['song-mobile-library.png', 'mobile-library.webp'],
];

for (const [input, output] of screenshots) {
  await sharp(path.join(scratch, input))
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(assets, output));
}

await sharp(path.join(scratch, 'song-home.png'))
  .resize({ width: 1600, height: 1000, fit: 'cover' })
  .webp({ quality: 80 })
  .toFile(path.join(assets, 'cover.webp'));

await sharp(path.join(scratch, 'song-demo-poster.png'))
  .resize({ width: 1280 })
  .webp({ quality: 78 })
  .toFile(path.join(media, 'demo-poster.webp'));

const ogSvg = (eyebrow, title, meta) => `
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#f7f4ee"/>
  <rect x="64" y="64" width="1072" height="2" fill="#141210"/>
  <text x="64" y="190" font-family="Arial, sans-serif" font-size="26" fill="#a72f1c" letter-spacing="6">${eyebrow}</text>
  <text x="64" y="300" font-family="Arial, sans-serif" font-size="72" font-weight="700" fill="#141210">${title}</text>
  <text x="64" y="540" font-family="Arial, sans-serif" font-size="28" fill="#655e55">${meta}</text>
</svg>`;

await sharp(
  Buffer.from(
    ogSvg(
      'MUKESH KUMAR',
      'Full-stack developer',
      'React · Node.js · PostgreSQL · Cloudflare',
    ),
  ),
)
  .png()
  .toFile(path.join(og, 'default.png'));

await sharp(
  Buffer.from(
    ogSvg(
      'SONG · CASE STUDY',
      'A music PWA that survives the phone',
      '320 kbps · 5 RLS tables · 3 rate-limit tiers',
    ),
  ),
)
  .png()
  .toFile(path.join(og, 'song.png'));
```

Run:

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
node scripts/optimize-media.mjs
```

Expected: five WebP sources, one poster, and two OG PNGs.

- [ ] **Step 6: Write the captions**

```vtt
WEBVTT

00:00:00.000 --> 00:00:04.000
Song is a full-stack music PWA.

00:00:04.000 --> 00:00:11.000
Search songs, artists, and playlists.

00:00:11.000 --> 00:00:18.000
One audio element owns playback.

00:00:18.000 --> 00:00:25.000
Background audio and lock-screen controls.

00:00:25.000 --> 00:00:31.000
Optimistic likes and playlists, synced to Supabase.

00:00:31.000 --> 00:00:38.000
A library that survives reloads.

00:00:38.000 --> 00:00:44.000
Theme, smart queue, Spotify import.

00:00:44.000 --> 00:00:50.000
Responsive from 375 px up.

00:00:50.000 --> 00:00:53.000
Live demo and source at the portfolio.
```

Save as `public/media/song/demo.en.vtt`. If the final cut differs, adjust the
timestamps; do not ship captions that drift.

- [ ] **Step 7: Verify media budgets**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
Get-ChildItem public/media/song | Select-Object Name,Length
Get-ChildItem src/assets/projects/song | Select-Object Name,Length
```

Expected:

- `demo.mp4` ≤ 6 MB
- `demo.webm` ≤ 5 MB
- `demo-poster.webp` ≤ 120 KB
- each screenshot source ≤ 400 KB (Astro will generate smaller AVIF/WebP variants)

If a file is too large, raise the CRF (for example, `-crf 28`) or lower the
screenshot width to 1400 px; do not ship a 15 MB video.

- [ ] **Step 8: Commit**

```powershell
git add scripts public/media public/og src/assets/projects/song
git commit -m "feat: add optimized Song demo media and social images"
```

---

### Task 10: Write the full Song case study

**Files:**
- Modify: `showcase/src/content/projects/song.mdx`
- Test: `showcase/tests/e2e/case-study.spec.ts` (add content assertions)

**Interfaces:**
- Consumes: media from Task 9; `Callout` and `ArchitectureDiagram`.
- Produces: the final Song MDX with cover, gallery, SEO overrides, and the complete
  problem → constraints → architecture → deep dives → results → improvements narrative.

- [ ] **Step 1: Add failing content assertions**

Append to `tests/e2e/case-study.spec.ts`:

```ts
test('Song case study covers problem, architecture, and tradeoffs', async ({
  page,
}) => {
  await page.goto('/projects/song/');

  await expect(
    page.getByRole('heading', { name: 'The problem' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Architecture' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'One refresh, many waiters' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'What I would improve' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Screens' }),
  ).toBeVisible();

  const video = page.locator('video');
  await expect(video).toHaveAttribute('poster', '/media/song/demo-poster.webp');
  await expect(video.locator('track[kind="captions"]')).toHaveCount(1);
});
```

- [ ] **Step 2: Run the test to confirm RED**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run test:e2e -- --grep "covers problem"
```

Expected: FAIL because the initial Song entry has no case-study sections or gallery.

- [ ] **Step 3: Replace `song.mdx` with the complete frontmatter**

```yaml
---
title: Song
tagline: A private music player that keeps playing when the phone locks.
summary: Song is an installable, full-stack music PWA. It streams at up to 320 kbps, syncs likes and playlists through Supabase, and treats mobile background audio as a first-class engineering problem.
role: Solo developer — product, frontend, API, database, deployment
timeframe: 2025 — present
status: live
featured: true
order: 1
draft: false

stack:
  - React 19
  - Vite 7
  - Tailwind CSS 4
  - Zustand 5
  - React Router 7
  - Node.js
  - Express 4
  - Supabase
  - PostgreSQL
  - JWT
  - PWA
  - Cloudflare Pages
  - Render

metrics:
  - value: 320 kbps
    label: Maximum stream quality
  - value: "5"
    label: RLS-protected tables
  - value: "3"
    label: Rate-limit tiers
  - value: "100"
    label: Track history cap per user

links:
  live: https://song-frontend.pages.dev/
  source: https://github.com/mk90909876-art/Song-Frontend
  secondarySource: https://github.com/mk90909876-art/Song-Backend
  secondaryLabel: Backend source

cover: ../../assets/projects/song/cover.webp

demo:
  mode: video
  video: /media/song/demo.mp4
  webm: /media/song/demo.webm
  poster: /media/song/demo-poster.webp
  captions: /media/song/demo.en.vtt
  note: The live API runs on Render's free tier. After idle, the first request can take up to a minute to wake.

gallery:
  - image: ../../assets/projects/song/home.webp
    alt: Song desktop home screen with a now-playing card and library rows.
    caption: The home view after sign-in.
  - image: ../../assets/projects/song/search.webp
    alt: Song search screen showing song results and tabs for artists and playlists.
    caption: Tabbed search across songs, artists, and playlists.
  - image: ../../assets/projects/song/player.webp
    alt: Song full-screen player with blurred album art, playback controls, and an up-next queue.
    caption: The full-screen player and queue.
  - image: ../../assets/projects/song/mobile-library.webp
    alt: Song mobile library screen at 390 pixels wide with bottom navigation and a mini-player.
    caption: The 390 px mobile layout.

seo:
  title: Song — Full-stack music PWA case study | Mukesh Kumar
  description: How I built Song, an installable music PWA with background audio, single-flight JWT refresh, optimistic sync, and a Supabase RLS backend.
  image: /og/song.png

problem: Consumer music apps are built for ad inventory, not the listener. Song asks whether a browser player can feel native enough to install — and what it takes to keep working when the network, token, or operating system gets in the way.

highlights:
  - One audio element plus a silent Web Audio buffer keeps background playback alive without stealing Media Session.
  - A single-flight Axios refresh queue and BroadcastChannel sync prevent concurrent 401 stampedes and cross-tab token drift.
  - Optimistic Zustand mutations with a localStorage cache make likes and playlists instant while Supabase RLS remains the authorization boundary.
  - A custom service worker, manifest, iOS splash screens, and app shortcuts make the PWA installable and repeat visits fast.
  - Helmet, HSTS, a CORS allowlist, Zod validation, and three rate-limit tiers harden a free-tier Express API.
---
```

- [ ] **Step 4: Write the MDX body**

```mdx
import Callout from '../../components/Callout.astro';
import ArchitectureDiagram from '../../components/ArchitectureDiagram.astro';

## The problem

Consumer music apps are built for ad inventory, not for the listener. They are
heavy, platform-locked, and fragile on mobile: browsers suspend background tabs,
third-party APIs change shape without notice, and one expired token can interrupt
playback.

Song asks whether a browser-based player can feel native enough to install — and
what it takes to keep it working when the network, the token, or the operating
system gets in the way.

## Constraints

- Installable PWA on iOS and Android, with a standalone display mode.
- Background and lock-screen playback with Media Session controls.
- No loss of likes, playlists, or queue state on transient failures.
- Upstream music credentials and the service-role key never reach the browser.
- Free-tier hosting for both the static frontend and the API.
- One codebase that works on desktop and a 375 px phone.

## What I built

Song ships as a React 19 PWA with a Node/Express API and a Supabase data layer.
The product includes search across songs, artists, and playlists; liked songs;
custom playlists; play history; a smart auto-queue; dark, light, and system
themes; Spotify playlist import; and an installable PWA shell.

The interesting work is underneath those screens.

## Architecture

<ArchitectureDiagram />

The browser owns presentation and playback state. Zustand stores the player,
auth, and library; a single `<audio>` element owns sound; a service worker owns
the shell cache. The Express API verifies Supabase JWTs, applies rate limits and
Zod validation, and talks to Postgres. Row-level security is the final
authorization boundary, so a bug in the UI cannot expose another user's library.
Audio URLs are resolved through the API and streamed from the CDN.

## Keeping audio alive

**Problem.** Mobile browsers suspend background tabs and reclaim memory. A second
`<audio>` element can steal the Media Session, so lock-screen controls stop
controlling the real player. The OS also ducks or pauses audio when it thinks the
tab is idle.

**Decision.** `playerStore` owns exactly one `<audio>` element. A silent looping
buffer in a Web Audio `AudioContext` keeps the session alive without creating a
second media element. A wake lock is requested during playback, a volume nudge
runs every three seconds to resist ducking, and `visibilitychange` resumes the
context, re-acquires the wake lock, and recovers playback if the OS ended the
track. Media Session metadata and action handlers are registered once and updated
per track.

**Tradeoff.** The silent buffer costs a small amount of battery. The volume nudge
is a heuristic, not a platform API. iOS still imposes its own background limits,
so this is tested on real devices rather than assumed from a desktop emulator.

**Result.** Playback continues across lock-screen and app-switch transitions on
the tested devices, and notification controls operate the same element the UI
does.

## One refresh, many waiters

**Problem.** A screen can fire several authenticated requests at once. If the
access token expires, every request receives a 401. Without coordination, each one
starts a refresh; refresh-token rotation invalidates the others, and the user is
logged out mid-session.

**Decision.** The Axios response interceptor keeps one `isRefreshing` flag and a
`failedQueue`. The first 401 starts a refresh through a bare Axios client with no
interceptors. Later 401s join the queue. When the refresh succeeds, the queue is
flushed with the new token and each request is retried once.

```js
if (isRefreshing) {
  return new Promise((resolve, reject) =>
    failedQueue.push({ resolve, reject }),
  ).then((token) => {
    original.headers.Authorization = `Bearer ${token}`;
    return api(original);
  });
}
```

`BroadcastChannel` shares the new token pair with other tabs. Only a definitive
4xx refresh failure logs out; a network error does not.

**Tradeoff.** The queue is in-memory per tab; a hard crash still requires a fresh
login. Cross-tab sync covers the common multi-tab case, not an offline browser
restart.

**Result.** No refresh stampede, no spurious logout on a flaky connection, and
tabs converge on one token pair.

## Optimistic library, server truth

**Problem.** Waiting for a round trip before a heart fills makes the app feel slow.
Reading the library on every launch makes it feel network-bound. Trusting the
client for authorization would be unsafe.

**Decision.** Zustand applies like and playlist mutations locally first and
persists a cache to `localStorage` for instant paint. The request runs in the
background; a failure rolls the state back and surfaces a toast. Supabase RLS
enforces ownership on every row, and the service-role key stays on the server.

**Tradeoff.** Conflicts are last-write-wins per user. There is no merge UI for two
offline devices editing the same playlist.

**Result.** Instant feedback, a library that survives reloads, and an
authorization boundary that does not depend on the UI being correct.

## PWA without a framework

**Problem.** A browser tab is easy to close and easy to forget. An installed app
needs an icon, a splash screen, a standalone window, and a shell that loads
without a network round trip.

**Decision.** Song ships a web app manifest, a custom service worker with a
cache-first shell, iOS startup images for the common device sizes, and app
shortcuts for Search and Library.

<Callout type="warning" title="Offline means the shell">
The service worker caches the app shell. It does not cache the catalog or the
audio stream. "Offline" here is a fast, reliable launch — not offline music.
</Callout>

**Tradeoff.** Cache invalidation needs a version bump when the shell changes.
An offline music promise would require a different storage and licensing model.

**Result.** Installable on Android and iOS, standalone display, and a fast repeat
visit even on a weak connection.

## Security posture

- Supabase row-level security on five user tables.
- Service-role key used only on the server.
- Helmet with HSTS, clickjacking protection, and no MIME sniffing.
- Explicit CORS allowlist for the production frontend and local development.
- Three rate-limit tiers: API, auth, and music.
- Zod body validation and a 10 KB JSON limit.
- A strict CSP on the frontend; no third-party runtime scripts.

## What shipped

- Up to 320 kbps streaming with a single persistent audio session.
- Lock-screen and notification controls through the Media Session API.
- Search across songs, artists, and playlists, with artist drill-down and
  playlist preview/import.
- Liked songs, custom playlists, play history, and an auto-refilling queue.
- Spotify playlist import: server extracts metadata, client matches tracks on
  JioSaavn.
- Dark, light, and system themes; session and queue persistence across reloads.
- Installable PWA with an offline shell, iOS splash screens, and app shortcuts.
- JWT auth with silent refresh, cross-tab sync, and a queued-retry interceptor.
- Frontend on Cloudflare Pages; API on Render.

## What I would improve

1. **Guest/demo mode.** A read-only, seeded demo would let a recruiter try the
   product without creating an account.
2. **A licensed catalog.** The unofficial JioSaavn API is an educational
   dependency, not a commercial foundation.
3. **Route-level code splitting.** The current app imports every page eagerly.
4. **End-to-end playback tests.** Background audio and Media Session behavior need
   a real-device test matrix.
5. **Move off free-tier cold starts.** A small always-on API or an edge cache
   would remove the first-request wait.
6. **Observability without surveillance.** Structured server logs and error
   reporting, with no third-party trackers in the client.
```

- [ ] **Step 5: Run the tests to confirm GREEN**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run build
npm run test:e2e -- --grep "Song case study"
```

Expected: build passes; the content, demo, and gallery assertions pass.

- [ ] **Step 6: Commit**

```powershell
git add src/content/projects/song.mdx tests/e2e/case-study.spec.ts
git commit -m "content: write the Song case study"
```

### Task 11: Add robots, sitemap verification, 404, favicon, and the public resume

**Files:**
- Create: `showcase/src/pages/robots.txt.ts`
- Create: `showcase/src/pages/404.astro`
- Create: `showcase/public/favicon.svg`
- Create: `showcase/resume/Mukesh-Kumar-Resume.tex`
- Create: `showcase/public/resume/Mukesh-Kumar-Resume.pdf`
- Create: `showcase/tests/e2e/seo.spec.ts`

**Interfaces:**
- Consumes: `Astro.site` (set from `PUBLIC_SITE_URL`), `BaseLayout`.
- Produces: `/robots.txt`, `/sitemap-index.xml` (from the integration), a styled 404, a favicon, and a phone-redacted resume at `/resume/Mukesh-Kumar-Resume.pdf`.

- [ ] **Step 1: Write the failing SEO/404 tests**

```ts
// showcase/tests/e2e/seo.spec.ts
import { expect, test } from '@playwright/test';

test('home exposes canonical, Open Graph, and Person JSON-LD', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://mukesh-portfolio.pages.dev/',
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Mukesh Kumar — Full-stack developer',
  );

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  const parsed = JSON.parse(jsonLd ?? '[]') as Array<Record<string, unknown>>;
  expect(parsed.some((item) => item['@type'] === 'Person')).toBe(true);
});

test('robots.txt points at the canonical sitemap', async ({ request }) => {
  const response = await request.get('/robots.txt');
  expect(response.ok()).toBeTruthy();
  expect(await response.text()).toContain(
    'Sitemap: https://mukesh-portfolio.pages.dev/sitemap-index.xml',
  );
});

test('sitemap includes the Song case study', async ({ request }) => {
  const response = await request.get('/sitemap-index.xml');
  expect(response.ok()).toBeTruthy();
  const body = await response.text();
  expect(body).toContain('sitemap-0.xml');

  const child = await request.get('/sitemap-0.xml');
  expect(await child.text()).toContain(
    'https://mukesh-portfolio.pages.dev/projects/song/',
  );
});

test('unknown route returns the styled 404', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist/');

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { name: /page not found/i }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /back to home/i }),
  ).toHaveAttribute('href', '/');
});
```

- [ ] **Step 2: Run the tests to confirm RED**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run test:e2e -- --grep "robots|sitemap|404|JSON-LD"
```

Expected: FAIL — `/robots.txt` is missing, the sitemap may not include the route yet, and `/404` is the default Astro page.

- [ ] **Step 3: Write `src/pages/robots.txt.ts`**

```ts
// showcase/src/pages/robots.txt.ts
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://mukesh-portfolio.pages.dev');
  const sitemap = new URL('sitemap-index.xml', base);
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemap.href}\n`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
```

- [ ] **Step 4: Write `src/pages/404.astro`**

```astro
---
// showcase/src/pages/404.astro
import BaseLayout from '../layouts/BaseLayout.astro';
import ButtonLink from '../components/ButtonLink.astro';
import { site } from '../data/site';
---
<BaseLayout
  title={`Page not found | ${site.name}`}
  description="The page you requested does not exist."
  noindex
>
  <section class="container-page py-20 sm:py-28">
    <p class="eyebrow">404</p>
    <h1 class="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
      Page not found.
    </h1>
    <p class="mt-4 max-w-xl text-lg leading-8 text-muted">
      The link may be stale, or the page may have moved. The case studies are
      still here.
    </p>
    <div class="mt-8 flex flex-wrap gap-3">
      <ButtonLink href="/">Back to home</ButtonLink>
      <ButtonLink href="/projects/" variant="secondary">Browse projects</ButtonLink>
    </div>
  </section>
</BaseLayout>
```

- [ ] **Step 5: Write the favicon**

```svg
<!-- showcase/public/favicon.svg -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#141210"/>
  <path d="M17 44V20h5.5l9.5 13.5L41.5 20H47v24h-5V29l-10 14-10-14v15z" fill="#f7f4ee"/>
</svg>
```

- [ ] **Step 6: Create the redacted public resume**

Copy the LaTeX source and remove the phone number:

```powershell
Set-Location "C:\Users\mk107\Documents\Song"
New-Item -ItemType Directory -Force -Path "showcase\resume" | Out-Null
New-Item -ItemType Directory -Force -Path "showcase\public\resume" | Out-Null
Copy-Item "RES\mk_resume.tex" "showcase\resume\Mukesh-Kumar-Resume.tex"
```

Edit the header block in `showcase/resume/Mukesh-Kumar-Resume.tex` from:

```latex
\small +91-9247259852 $|$
\href{mailto:mukeshkumar924725@gmail.com}{\underline{mukeshkumar924725@gmail.com}} $|$
\href{https://github.com/mk90909876-art}{\underline{GitHub}} $|$
Hyderabad, India
```

to:

```latex
\small
\href{mailto:mukeshkumar924725@gmail.com}{\underline{mukeshkumar924725@gmail.com}} $|$
\href{https://github.com/mk90909876-art}{\underline{GitHub}} $|$
Hyderabad, India
```

Compile it into the public folder:

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase\resume"
pdflatex -interaction=nonstopmode -output-directory ..\public\resume Mukesh-Kumar-Resume.tex
```

Expected: `public/resume/Mukesh-Kumar-Resume.pdf` exists. If `pdflatex` is not
installed, compile the same file in Overleaf and download the PDF to that path.

Verify the phone number is gone:

```powershell
Select-String -Path "..\public\resume\Mukesh-Kumar-Resume.pdf" -Pattern "9247259852"
```

Expected: no output. (PDF text may be compressed; also open the PDF and visually
confirm the header.)

- [ ] **Step 7: Run the tests to confirm GREEN**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run build
npm run test:e2e -- --grep "robots|sitemap|404|JSON-LD"
npm run check:links
```

Expected: all SEO/404 tests pass; `linkinator` reports no broken internal links.
The sitemap integration emits `sitemap-index.xml` and `sitemap-0.xml`.

- [ ] **Step 8: Commit**

```powershell
git add src/pages/robots.txt.ts src/pages/404.astro public/favicon.svg public/resume resume tests/e2e/seo.spec.ts
git commit -m "feat: add robots, sitemap checks, 404, favicon, and public resume"
```

---

### Task 12: Accessibility and responsive hardening

**Files:**
- Create: `showcase/tests/e2e/a11y.spec.ts`
- Create: `showcase/tests/e2e/responsive.spec.ts`
- Modify: `showcase/src/styles/global.css`
- Modify: `showcase/src/components/Gallery.astro` (focus return if needed)
- Modify: `showcase/src/components/ProjectCard.astro` (min-width guard)

**Interfaces:**
- Consumes: the four routes from Tasks 6–11.
- Produces: automated axe and overflow coverage at 375, 768, and 1280 px; keyboard-operable gallery and mobile menu.

- [ ] **Step 1: Write the failing accessibility tests**

```ts
// showcase/tests/e2e/a11y.spec.ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = ['/', '/projects/', '/projects/song/', '/nope/'];

for (const route of routes) {
  test(`no serious accessibility violations on ${route}`, async ({ page }) => {
    await page.goto(route);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const serious = results.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? ''),
    );

    expect(serious).toEqual([]);
  });
}

test('mobile menu is keyboard-operable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  await page.locator('summary[aria-label="Open menu"]').click();
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Work' }),
  ).toBeVisible();
});

test('gallery opens in a dialog and closes with Escape', async ({ page }) => {
  await page.goto('/projects/song/');

  await page.locator('[data-gallery] [data-lightbox]').first().click();
  const dialog = page.locator('[data-lightbox-dialog]');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
});
```

- [ ] **Step 2: Write the failing responsive tests**

```ts
// showcase/tests/e2e/responsive.spec.ts
import { expect, test } from '@playwright/test';

const routes = ['/', '/projects/', '/projects/song/'];

for (const route of routes) {
  for (const width of [375, 768, 1280]) {
    test(`${route} has no horizontal overflow at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);

      const overflows = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );

      expect(overflows).toBe(false);
    });
  }
}
```

- [ ] **Step 3: Run the tests to find real issues**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run test:a11y
npm run test:e2e -- --grep "horizontal overflow"
```

Expected: at least one failure, most likely the gallery dialog focus or long
stack/tag text at 375 px. If everything passes, record that and continue; do not
invent fixes.

- [ ] **Step 4: Apply the concrete hardening changes**

Append to `@layer base` in `src/styles/global.css`:

```css
  html,
  body {
    max-width: 100%;
    overflow-x: clip;
  }

  .prose,
  .tag,
  .prose p,
  .prose li {
    overflow-wrap: anywhere;
  }

  [id] {
    scroll-margin-top: 5rem;
  }
```

Add `min-w-0` to the project card article and the page grid columns:

```astro
<!-- ProjectCard.astro -->
<article class="card group min-w-0 overflow-hidden" ...>
```

```astro
<!-- [...slug].astro -->
<div class="mt-12 grid min-w-0 gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
  <div class="prose min-w-0">
```

If the gallery dialog does not return focus to the trigger, store the trigger and
call `.focus()` on close:

```ts
let lastTrigger: HTMLAnchorElement | null = null;

gallery.querySelectorAll<HTMLAnchorElement>('[data-lightbox]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    lastTrigger = link;
    // ...set image and caption...
    dialog.showModal();
  });
});

dialog.addEventListener('close', () => {
  lastTrigger?.focus();
});
```

- [ ] **Step 5: Run the tests to confirm GREEN**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run build
npm run test:a11y
npm run test:e2e -- --grep "horizontal overflow"
```

Expected: no serious/critical axe violations; no horizontal overflow at any of the
nine route/viewport combinations.

- [ ] **Step 6: Commit**

```powershell
git add src/styles/global.css src/components/Gallery.astro src/components/ProjectCard.astro src/pages/projects tests/e2e/a11y.spec.ts tests/e2e/responsive.spec.ts
git commit -m "fix: harden accessibility and responsive layout"
```

---

### Task 13: Enforce performance budgets with Lighthouse CI

**Files:**
- Create: `showcase/lighthouserc.cjs`
- Modify: `showcase/src/pages/projects/[...slug].astro` (preload poster)
- Modify: `showcase/package.json` (already has `test:lighthouse`)

**Interfaces:**
- Consumes: `dist/` from `npm run build`.
- Produces: automated Lighthouse assertions for performance, accessibility, best practices, SEO, LCP, and CLS.

- [ ] **Step 1: Write the Lighthouse configuration**

```js
// showcase/lighthouserc.cjs
module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      numberOfRuns: 1,
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 1800 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.05 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './lighthouse',
    },
  },
};
```

- [ ] **Step 2: Preload the video poster on case studies**

In `src/pages/projects/[...slug].astro`, immediately inside `<BaseLayout ...>`:

```astro
<BaseLayout ...>
  {data.demo?.poster && (
    <link
      slot="head"
      rel="preload"
      as="image"
      href={data.demo.poster}
      fetchpriority="high"
    />
  )}
  <article class="container-page py-12">
```

This makes the poster the intentional LCP candidate instead of discovering it late.

- [ ] **Step 3: Run Lighthouse CI**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run build
npm run test:lighthouse
```

Expected:

```
Performance: 95+
Accessibility: 95+
Best Practices: 95+
SEO: 95+
```

If a category is below 95, inspect the generated report in `lighthouse/` and fix
the specific audit:

| Failing audit | Fix |
| --- | --- |
| `largest-contentful-paint` | Reduce the hero text? No — ensure the poster preload is present and the video is not fetched. |
| `render-blocking-resources` | Confirm fonts are self-hosted and CSS is one file; Astro inlines where useful. |
| `unused-javascript` | Remove a script import; the only scripts are filter, gallery, and copy-email. |
| `image-alt` / `color-contrast` | Fix the exact element reported by axe/Lighthouse. |
| `tap-targets` | Increase the mobile filter/nav hit area to at least 44×44 px. |
| `csp-xss` | Expected warning for `'unsafe-inline'`; document it, do not add third-party origins. |

- [ ] **Step 4: Verify the client JavaScript budget**

```powershell
Get-ChildItem dist/_astro -Filter *.js | Select-Object Name,Length
```

Expected: combined raw JS ≤ 90 KB (roughly ≤ 30 KB gzipped). If it is larger,
check that no React runtime or unused integration was pulled in.

- [ ] **Step 5: Commit**

```powershell
git add lighthouserc.cjs src/pages/projects package.json
git commit -m "perf: add Lighthouse budgets and poster preload"
```

---

### Task 14: Add Cloudflare Pages headers, redirects, and local emulation

**Files:**
- Create: `showcase/public/_headers`
- Create: `showcase/public/_redirects`
- Create: `showcase/wrangler.toml`
- Modify: `showcase/package.json` (optional scripts for Pages dev)

**Interfaces:**
- Consumes: `dist/` static output.
- Produces: CSP/security/cache headers, three redirect aliases, and a Wrangler configuration for local Pages emulation.

- [ ] **Step 1: Write `public/_headers`**

```
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests

/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/media/*
  Cache-Control: public, max-age=604800

/*.html
  Cache-Control: public, max-age=0, must-revalidate

/404.html
  X-Robots-Tag: noindex
```

- [ ] **Step 2: Write `public/_redirects`**

```
/song    /projects/song/                  301
/work    /projects/                       301
/resume  /resume/Mukesh-Kumar-Resume.pdf  302
```

Do not add a catch-all SPA rule. Cloudflare Pages serves `404.html` for unknown
static routes.

- [ ] **Step 3: Write `wrangler.toml`**

```toml
name = "mukesh-portfolio"
pages_build_output_dir = "./dist"
compatibility_date = "2026-12-01"
```

- [ ] **Step 4: Build and run the Pages emulator**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm run build
npx wrangler pages dev dist --port 8788
```

Leave that process running in one terminal. In a second terminal:

```powershell
curl.exe -sI http://127.0.0.1:8788/ | Select-String -Pattern "content-security-policy|x-frame-options|cache-control"
curl.exe -sI http://127.0.0.1:8788/resume | Select-String -Pattern "HTTP/|location"
curl.exe -sI http://127.0.0.1:8788/song | Select-String -Pattern "HTTP/|location"
curl.exe -sI http://127.0.0.1:8788/work | Select-String -Pattern "HTTP/|location"
```

Expected:

- CSP and `x-frame-options: DENY` are present.
- `/resume` returns `302` with `location: /resume/Mukesh-Kumar-Resume.pdf`.
- `/song` and `/work` return `301`.

- [ ] **Step 5: Verify the 404 behavior**

```powershell
curl.exe -s -o NUL -w "%{http_code}`n" http://127.0.0.1:8788/does-not-exist/
```

Expected: `404`.

- [ ] **Step 6: Commit**

```powershell
git add public/_headers public/_redirects wrangler.toml package.json
git commit -m "chore: add Cloudflare Pages headers, redirects, and wrangler config"
```

---

### Task 15: Add CI, create the GitHub repository, and deploy to Cloudflare Pages

**Files:**
- Create: `showcase/.github/workflows/ci.yml`
- Create: `showcase/README.md` (deployment section; expanded in Task 17)

**Interfaces:**
- Consumes: a working local build and test suite.
- Produces: a public GitHub repository and a live Cloudflare Pages deployment at `https://mukesh-portfolio.pages.dev`.

- [ ] **Step 1: Write the CI workflow**

```yaml
# showcase/.github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright Chromium
        run: npx playwright install --with-deps chromium

      - name: Type and content check
        run: npm run check

      - name: Unit tests
        run: npm test

      - name: End-to-end tests
        run: npm run test:e2e

      - name: Build
        run: npm run build
```

- [ ] **Step 2: Run the full local gate**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm ci
npm run check
npm test
npm run test:e2e
npm run test:lighthouse
```

Expected: every command exits 0. Do not deploy if any test fails.

- [ ] **Step 3: Create the GitHub repository**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
git add .
git commit -m "chore: add CI and project documentation"
gh repo create mk-portfolio --public --source=. --remote=origin --push
```

If `gh` is not authenticated, run `gh auth login` first. If the name is taken,
use `mukesh-portfolio` and update the Cloudflare project name consistently.

Verify:

```powershell
git remote -v
git log --oneline -1
```

- [ ] **Step 4: Create the Cloudflare Pages project**

Follow [Deployment runbook §5](file:///C:/Users/mk107/.opencode/plan/portfolio-showcase/2026-12-06-portfolio-showcase-deployment.md).

Settings:

| Setting | Value |
| --- | --- |
| Project name | `mukesh-portfolio` |
| Production branch | `main` |
| Framework preset | `Astro` |
| Build command | `npm run build` |
| Build output | `dist` |
| Root directory | blank (repo root is the Astro project) |
| `NODE_VERSION` | `22` |
| `PUBLIC_SITE_URL` | `https://mukesh-portfolio.pages.dev` |

- [ ] **Step 5: Verify the first production deploy**

```powershell
$site = "https://mukesh-portfolio.pages.dev"
curl.exe -s -o NUL -w "%{http_code}`n" "$site/"
curl.exe -s -o NUL -w "%{http_code}`n" "$site/projects/"
curl.exe -s -o NUL -w "%{http_code}`n" "$site/projects/song/"
curl.exe -sI "$site/" | Select-String -Pattern "content-security-policy|x-frame-options|cache-control"
```

Expected: `200` for all three routes; CSP and `X-Frame-Options: DENY` present.

- [ ] **Step 6: Verify the CI workflow is committed and push is clean**

```powershell
git status --short
git log --oneline -1
```

Expected: clean working tree. The CI workflow was included in the Step 3 commit.
If Cloudflare has not rebuilt, push an empty documentation commit or retry the
deployment from the Cloudflare dashboard.

---

### Task 16: Configure the custom domain and canonical URL

**Files:**
- Modify: Cloudflare Pages environment variables (no repo file)
- Modify: `showcase/README.md` (domain note)

**Interfaces:**
- Consumes: a successful `*.pages.dev` deployment.
- Produces: an HTTPS custom domain whose URL is used by canonical tags, Open Graph, JSON-LD, and the sitemap.

- [ ] **Step 1: Add the domain**

In Cloudflare:

1. **Workers & Pages → mukesh-portfolio → Custom domains → Set up a custom domain**.
2. Enter `portfolio.<your-domain>` or the apex.
3. If the zone is on Cloudflare, accept the automatic DNS record. Otherwise create
   a `CNAME` to `mukesh-portfolio.pages.dev`.
4. Wait for **Active** and the certificate to issue.

- [ ] **Step 2: Enforce HTTPS**

- SSL/TLS → Overview → **Full (strict)**.
- SSL/TLS → Edge Certificates → **Always Use HTTPS: On**.
- Enable HSTS only after every subdomain is HTTPS-ready.

- [ ] **Step 3: Update the build-time URL**

Set `PUBLIC_SITE_URL` to the exact custom domain in the Pages project, then
trigger a new production deployment.

- [ ] **Step 4: Verify canonical, OG, and sitemap**

```powershell
$custom = "https://<your-custom-domain>"
curl.exe -s "$custom/" | Select-String -Pattern 'rel="canonical"|og:url|og:image'
curl.exe -s "$custom/robots.txt"
curl.exe -s "$custom/sitemap-index.xml" | Select-Object -First 10
```

Expected: every URL uses the custom domain, not `mukesh-portfolio.pages.dev`.

- [ ] **Step 5: Redirect the alternate host**

Create a Cloudflare Redirect Rule:

```
When hostname equals www.<your-domain>
Then redirect to https://<your-domain>/$1
Status: 301
```

or the inverse if the apex is canonical. Do not publish both hosts.

- [ ] **Step 6: Commit the documentation note**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
git add README.md
git commit -m "docs: record the production domain"
git push
```

---

### Task 17: Write the maintenance docs, add the project template, and run the final audit

**Files:**
- Create: `showcase/README.md`
- Create: `showcase/src/content/projects/_template.mdx`
- Create: `showcase/docs/superpowers/plans/2026-12-06-portfolio-showcase-plan.md`
- Create: `showcase/docs/superpowers/specs/2026-12-06-portfolio-showcase-architecture.md`
- Create: `showcase/docs/superpowers/specs/2026-12-06-portfolio-showcase-content-spec.md`
- Create: `showcase/docs/superpowers/specs/2026-12-06-portfolio-showcase-deployment.md`

**Interfaces:**
- Consumes: the deployed site.
- Produces: a repository that explains how to run, extend, and deploy itself; a copy of the planning pack; and a completed launch checklist.

- [ ] **Step 1: Write the project `README.md`**

````markdown
# Mukesh Kumar — Portfolio

Static portfolio and case-study site. Built with Astro 5, TypeScript, and
Tailwind CSS 4. Deployed on Cloudflare Pages.

## Local development

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:4321`.

## Verify

```bash
npm run check
npm test
npm run test:e2e
npm run test:lighthouse
```

## Add a project

1. Copy `src/content/projects/_template.mdx` to
   `src/content/projects/<slug>.mdx`.
2. Fill the frontmatter. The Zod schema fails the build if a required field is
   missing.
3. Add images to `src/assets/projects/<slug>/` and reference them relatively from
   the MDX file.
4. Add an optional tour video and poster to `public/media/<slug>/`.
5. Set `draft: false`, run `npm run build`, and commit.

No page layout changes are needed. `/projects/<slug>/` is generated from the
collection.

## Content rules

- Use "up to" for throughput claims.
- "Offline" means the app shell, not offline audio.
- Do not publish demo credentials or phone numbers.
- Do not iframe the Song app; its headers block framing.

## Deploy

Cloudflare Pages project `mukesh-portfolio`:

- Build command: `npm run build`
- Output: `dist`
- Node: `22`
- `PUBLIC_SITE_URL`: the canonical production URL

See `docs/superpowers/specs/2026-12-06-portfolio-showcase-deployment.md` for the
full runbook.
````

- [ ] **Step 2: Write the project template**

````mdx
---
title: Project name
tagline: One sentence that names the user and the outcome.
summary: Two sentences for cards and meta descriptions. Keep it under 320 characters.
role: What you owned.
timeframe: 2025 — present
status: in-progress
featured: false
order: 10
draft: true

stack:
  - TypeScript
  - React

metrics:
  - value: "1"
    label: Metric label

links:
  live: https://example.com/
  source: https://github.com/mk90909876-art/example

demo:
  mode: screenshots
  note: Optional context for the demo.

problem: The concrete problem, in two or three sentences.

highlights:
  - A specific engineering decision and its result.
---

## The problem

What was broken, for whom, and why the obvious solution did not fit.

## Constraints

- The constraints that shaped the design.

## What I built

The shipped behavior, not a feature list.

## Architecture

The major components and how data moves between them.

## Tradeoffs

What you chose, what you gave up, and why.

## What I would improve

The honest next step.
````

- [ ] **Step 3: Copy the planning pack into the repository**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
New-Item -ItemType Directory -Force -Path "docs\superpowers\plans" | Out-Null
New-Item -ItemType Directory -Force -Path "docs\superpowers\specs" | Out-Null
Copy-Item "C:\Users\mk107\.opencode\plan\portfolio-showcase\2026-12-06-portfolio-showcase-plan.md" "docs\superpowers\plans\"
Copy-Item "C:\Users\mk107\.opencode\plan\portfolio-showcase\2026-12-06-portfolio-showcase-architecture.md" "docs\superpowers\specs\"
Copy-Item "C:\Users\mk107\.opencode\plan\portfolio-showcase\2026-12-06-portfolio-showcase-content-spec.md" "docs\superpowers\specs\"
Copy-Item "C:\Users\mk107\.opencode\plan\portfolio-showcase\2026-12-06-portfolio-showcase-deployment.md" "docs\superpowers\specs\"
```

- [ ] **Step 4: Run the full launch audit**

```powershell
Set-Location "C:\Users\mk107\Documents\Song\showcase"
npm ci
npm run check
npm test
npm run test:e2e
npm run build
npm run test:lighthouse
npm run check:links
```

Then run the production checks from
[Deployment runbook §11](file:///C:/Users/mk107/.opencode/plan/portfolio-showcase/2026-12-06-portfolio-showcase-deployment.md):

- HTTPS and all routes
- headers and cache
- redirects
- 404
- video playback on a phone
- OG preview
- resume PDF
- live Song link and cold-start note
- Lighthouse mobile scores

- [ ] **Step 5: Record the handoff values**

Fill the table in the deployment runbook §14:

- production URL
- custom domain
- first deploy commit
- Lighthouse scores
- rollback deployment ID

- [ ] **Step 6: Commit and push**

```powershell
git add README.md src/content/projects/_template.mdx docs
git commit -m "docs: add project maintenance guide and planning pack"
git push
```

Expected: Cloudflare Pages deploys the final commit; GitHub Actions passes.

---

## Self-Review

**Spec coverage**

| Requirement | Task(s) |
| --- | --- |
| Recruiter-ready, fast UI | 4, 6, 12, 13 |
| Live demo / source links | 8, 10 |
| Problem → solution breakdown | 10 |
| Scalable multi-project structure | 3, 8, 17 |
| Demo #1 extracted from workspace | 3, 10; facts in content spec |
| Cloudflare Pages build settings | 15; deployment runbook §2 |
| Routing (`_redirects` / framework) | 14 |
| Custom domain/subdomain | 16 |
| Asset optimization | 9, 13 |
| Security headers / CSP | 5, 14 |
| Accessibility | 4, 12 |
| Tests and CI | 2, 6–8, 11–13, 15 |

**Placeholder scan**

- No `TODO`, `TBD`, or "implement later" steps.
- Every code step includes the actual file content.
- Every command includes the expected result.
- The only user-supplied values are the custom domain, the demo account password,
  and the final video recording; each is explicitly labeled and kept out of git.

**Type consistency**

- `ProjectCard` consumes `CollectionEntry<'projects'>`; `getFeatured`,
  `sortProjects`, `collectTags`, and `filterByTag` operate on the shared
  `ProjectLike` shape.
- `DemoPlayer` prop names match the `demo` schema: `video`, `webm`, `poster`,
  `captions`, `note`. It renders media only; the live and source links appear once
  in the case-study header, so every demo mode keeps them and Playwright queries by
  accessible name stay unambiguous.
- `links` names match the schema and the header buttons: `live`, `source`,
  `secondarySource`, `secondaryLabel`.
- `seo` names match the schema: `title`, `description`, `image`.
- `Gallery` consumes the same `{ image, alt, caption? }` shape as the schema.
- `MetricGrid` consumes the same `{ value, label }` shape as the schema.

**Known dependency**

- Task 9 requires a real Song demo account and a manual screen recording. This is
  intentional: the tour is the no-login recruiter path, and a synthetic or
  unauthenticated capture would misrepresent the product.

