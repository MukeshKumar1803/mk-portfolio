# Portfolio / Demo Showcase — Planning Pack

**Prepared:** 2026-12-06  
**Owner:** Mukesh Kumar  
**Status:** Planning only — no application source has been written.

This folder contains the complete planning and documentation set for a new, standalone
portfolio site that will be deployed to Cloudflare Pages and linked from the resume.
The site's first featured case study is **Song**, the full-stack music PWA already in
this workspace.

## Documents

| File | Purpose |
| --- | --- |
| [`2026-12-06-portfolio-showcase-plan.md`](./2026-12-06-portfolio-showcase-plan.md) | The implementation plan. 17 bite-sized tasks with exact files, code, tests, commands, and commits. This is the document an executing agent follows. |
| [`2026-12-06-portfolio-showcase-architecture.md`](./2026-12-06-portfolio-showcase-architecture.md) | Architecture and design decisions: Astro, content collections, static rendering, demo-embed strategy, performance/security budgets, alternatives considered. |
| [`2026-12-06-portfolio-showcase-content-spec.md`](./2026-12-06-portfolio-showcase-content-spec.md) | Full copy deck and content model, including pre-populated Demo #1 (Song) facts, case-study copy, video shot list, screenshot list, alt text, and SEO metadata. |
| [`2026-12-06-portfolio-showcase-deployment.md`](./2026-12-06-portfolio-showcase-deployment.md) | Cloudflare Pages runbook: build settings, routing, headers, caching, custom domain, SSL, previews, rollback, and troubleshooting. |

## The recommendation in one paragraph

Build a **separate Astro 5 static site** in `C:\Users\mk107\Documents\Song\showcase\`
and deploy it as its own Cloudflare Pages project (`mukesh-portfolio`). Astro gives
recruiters a fast, zero-JS-by-default HTML page; content collections give you a
type-safe MDX-driven project system, so adding Demo #2 means adding one `.mdx` file
and its images — no layout changes. The Song app stays untouched. Its live app and
source repos are linked; its product tour is a compressed video plus annotated
screenshots, **not an iframe**, because the live app sends
`X-Frame-Options: DENY` and `frame-ancestors 'none'`.

## Facts extracted from the current workspace

| Fact | Value |
| --- | --- |
| Workspace project | Song — private, ad-free music player PWA |
| Frontend | React 19, Vite 7, Tailwind CSS 4, Zustand 5, React Router 7, Axios |
| Backend | Node.js (ESM), Express 4, Supabase (PostgreSQL + Auth + RLS), Zod |
| Music source | JioSaavn (unofficial API via Cloudflare Worker) |
| Deployment | Frontend on Cloudflare Pages; API on Render |
| Live app | https://song-frontend.pages.dev/ |
| Frontend repo | https://github.com/mk90909876-art/Song-Frontend |
| Backend repo | https://github.com/mk90909876-art/Song-Backend |
| Live-header finding | `X-Frame-Options: DENY`; CSP includes `frame-ancestors 'none'` — iframing is blocked |
| Build size (current dist) | 31 files, 803,798 bytes total, including PWA icons/splash screens |
| Backend behavior | Render free tier; cold starts can take up to ~60 seconds |

## Decisions that need your confirmation before execution

1. **Site name / URL** — the plan uses `https://mukesh-portfolio.pages.dev` as the
   initial canonical URL. If you add a custom domain, set `PUBLIC_SITE_URL` and
   rebuild (Task 16).
2. **Public resume PDF** — `RES/mk_resume.pdf` contains a phone number. The plan
   publishes a redacted copy (email + GitHub only) at
   `/resume/Mukesh-Kumar-Resume.pdf`. Keep the full version for applications.
3. **Song live-demo framing** — the plan deliberately does **not** publish a demo
   account password. Recruiters get a 50-second tour and a live-app link. If you
   want an interactive guest mode, that is a separate change to the Song app,
   outside this plan.
4. **Repo layout** — the plan creates `showcase/` inside the Song workspace and
   initializes a **separate** git repo inside it. The existing `frontend/` and
   `backend/` folders are not modified.

## Execution handoff

Per the `writing-plans` skill, after the plan is approved there are two execution
options:

1. **Subagent-driven (recommended)** — one fresh subagent per task, with review
   between tasks.
2. **Inline execution** — run the tasks in a single session with checkpoints.

The plan is written for either. All task steps use checkbox syntax.

> **Plan-mode note:** These files live in `C:\Users\mk107\.opencode\plan\portfolio-showcase\`
> because this session is in Plan mode. When implementation begins, copy the four
> documents into `showcase/docs/superpowers/plans/` and
> `showcase/docs/superpowers/specs/` so the repository keeps its own record.
