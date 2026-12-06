# Portfolio / Demo Showcase — Content Specification

**Status:** Proposed  
**Date:** 2026-12-06  
**Scope:** All site copy and the pre-populated Demo #1 (Song) content.  
**Companion documents:** [Plan](./2026-12-06-portfolio-showcase-plan.md) · [Architecture](./2026-12-06-portfolio-showcase-architecture.md) · [Deployment](./2026-12-06-portfolio-showcase-deployment.md)

---

## 1. Audience and job

Primary reader: a recruiter or hiring manager scanning for a 2027 software
engineering internship. They will give the page 30–90 seconds.

Secondary reader: an engineer who opens the case study to check whether the work is
real. They care about constraints, tradeoffs, and failure modes — not a feature list.

The copy must therefore do three things quickly:

1. Say who you are and what you build.
2. Prove it with one strong, live case study.
3. Make the next action obvious (watch the tour, open the app, read the code, email).

## 2. Voice and style

- Direct, specific, technical, calm. No "passionate ninja" language.
- Prefer concrete nouns and numbers: `320 kbps`, `5 RLS-protected tables`,
  `3 rate-limit tiers`.
- State tradeoffs. A limitation named honestly is more credible than a superlative.
- Use "I" in the case study; use "you" sparingly in calls to action.
- Sentence case for headings. No exclamation marks.
- British or American spelling consistently; this spec uses American spelling
  (`optimize`, `behavior`) except in quoted project names.
- Never claim a metric that was not measured or derived from the code.

## 3. Site-wide identity

| Field | Value |
| --- | --- |
| Name | Mukesh Kumar |
| Role | Full-stack developer |
| Location | Hyderabad, India |
| Email | mukeshkumar924725@gmail.com |
| GitHub | https://github.com/mk90909876-art |
| Resume | `/resume/Mukesh-Kumar-Resume.pdf` (redacted public copy) |
| Availability | Open to 2027 software engineering internships |
| Site URL (initial) | https://mukesh-portfolio.pages.dev |
| Default title | Mukesh Kumar — Full-stack developer |
| Default description | Full-stack developer in Hyderabad building resilient React, Node.js, and PostgreSQL products. Case study: Song, an installable music PWA. |

### Navigation

| Label | Href |
| --- | --- |
| Work | `/projects/` |
| About | `/#about` |
| Contact | `/#contact` |
| Résumé | `/resume/Mukesh-Kumar-Resume.pdf` (new tab) |

The header also shows a monogram `MK`, the name, and the role. The footer repeats
Email, GitHub, and Résumé.

## 4. Home page copy

### Hero

**Eyebrow:** Full-stack developer · Hyderabad, India

**H1:** Full-stack developer building products that hold up in the real world.

**Subhead:** I'm Mukesh Kumar. I design and ship end-to-end web apps — React
interfaces, Node APIs, PostgreSQL policies, and the Cloudflare deployment that puts
them online.

**Primary CTA:** Explore the Song case study → `/projects/song/`

**Secondary CTA:** Read my résumé → `/resume/Mukesh-Kumar-Resume.pdf`

**Status pill:** Open to 2027 software engineering internships

**Proof strip:** React · Node.js · PostgreSQL · Cloudflare

### "Currently shipping" card (hero side)

**Eyebrow:** Currently shipping

**Title:** Song

**Body:** An installable music PWA with background audio, cross-device library
sync, and a Supabase-backed API.

**Mini stats:**

| Value | Label |
| --- | --- |
| 320 kbps | Max stream quality |
| 5 | RLS-protected tables |
| 3 | Rate-limit tiers |

**Link:** See how it works → `/projects/song/`

### Selected work

**Eyebrow:** Selected work

**H2:** A case study, not a screenshot gallery.

**Body:** One product, examined end to end: the problem, the architecture, the
failure modes, and the tradeoffs I would revisit.

The featured card is generated from `song.mdx`. Its visible copy:

> **Song** — A private music player that keeps playing when the phone locks.
>
> Full-stack PWA · React · Node.js · Supabase · Cloudflare Pages
>
> 320 kbps · 5 RLS tables · 3 rate-limit tiers · 100-track history cap
>
> Read the case study →

If more projects exist, they appear below as smaller cards. If none exist, show:

> More case studies are in progress. The Song write-up is the first.

### How I work

**Eyebrow:** How I work

**H2:** Three habits that show up in the code.

**Card 1 — Ship the whole path.**  
I do not stop at the component. I own the API contract, the database policy, the
deploy, and the first production failure.

**Card 2 — Design for the failure mode.**  
Background suspension, expired tokens, flaky third-party APIs: the interesting
engineering is in what happens when the happy path breaks.

**Card 3 — Make it measurable.**  
Performance budgets, accessibility checks, and real-device testing are part of the
definition of done, not a cleanup phase.

### About

**Eyebrow:** About

**H2:** Full-stack by practice, curious by default.

**Body:**

> I'm a Computer Science undergraduate at St. Martin's Engineering College in
> Hyderabad, expected to graduate in 2027. I learn by building complete products:
> Song started as a question about whether a browser music player could feel native,
> and became a full-stack exercise in auth, background audio, offline caching, and
> database security.
>
> I care about interfaces that stay fast under real network conditions, APIs that
> fail predictably, and deployments that are boring to operate. I use AI-assisted
> development to move quickly, but I own the architecture, the debugging, and the
> tradeoffs.

**Education line:** B.Tech, Computer Science & Engineering · St. Martin's Engineering
College · Expected 2027 · CGPA 8.34

**Stack grid:**

| Group | Items |
| --- | --- |
| Languages | JavaScript, Python, Java, C++, C |
| Frontend | React, Tailwind CSS, Zustand, Vite, HTML/CSS |
| Backend | Node.js, Express, REST APIs, JWT auth |
| Data | PostgreSQL, Supabase, MySQL, Row Level Security |
| Platform | Cloudflare Pages, Render, Git, GitHub |

### Contact

**Eyebrow:** Contact

**H2:** Hiring for a 2027 internship?

**Body:** I'm looking for a software engineering internship where I can work across
the stack and ship to real users. Email is the fastest way to reach me.

**Primary CTA:** Email me → `mailto:mukeshkumar924725@gmail.com`

**Secondary CTA:** GitHub → https://github.com/mk90909876-art

**Tertiary CTA:** Download résumé → `/resume/Mukesh-Kumar-Resume.pdf`

### Footer

> © 2026 Mukesh Kumar. Built with Astro. Deployed on Cloudflare Pages.

Links: Email · GitHub · Résumé

Optional microcopy: `No cookies. No trackers.`

## 5. Projects index copy

**Eyebrow:** Work

**H1:** Projects

**Intro:** Complete products, not tutorials. Each case study covers the problem,
the architecture, the failure modes, and what I would change.

**Filter label:** Filter by stack

**Filter buttons:** All, then unique tags sorted alphabetically. With Song, the
initial set includes React, Node.js, Supabase, PostgreSQL, PWA, Cloudflare Pages,
Tailwind CSS, Zustand, Express, Vite, JWT, Render.

**Result count:** `1 project` / `N projects` (live region, polite).

**Empty state (if a filter has no matches):** No projects use that stack yet.

**No-JS fallback:** All cards remain visible; the filter controls are hidden with
`<noscript>` styles.

## 6. Demo #1 — Song

### 6.1 Metadata

| Field | Value |
| --- | --- |
| Title | Song |
| Tagline | A private music player that keeps playing when the phone locks. |
| Summary | Song is an installable, full-stack music PWA. It streams at up to 320 kbps, syncs likes and playlists through Supabase, and treats mobile background audio as a first-class engineering problem. |
| Role | Solo developer — product, frontend, API, database, deployment |
| Timeframe | 2025 — present |
| Status | Live |
| Featured | true |
| Order | 1 |
| Live app | https://song-frontend.pages.dev/ |
| Frontend source | https://github.com/mk90909876-art/Song-Frontend |
| Backend source | https://github.com/mk90909876-art/Song-Backend |
| Stack | React 19, Vite 7, Tailwind CSS 4, Zustand 5, React Router 7, Node.js, Express 4, Supabase, PostgreSQL, JWT, PWA, Cloudflare Pages, Render |

### 6.2 Elevator pitch variants

**25 words:**  
Song is an installable music PWA with background audio, cross-device library sync,
and a secured Express/Supabase backend.

**50 words:**  
Song is a full-stack, installable music player that streams at up to 320 kbps,
keeps playing through lock-screen and background transitions, and syncs likes and
playlists across devices. The React PWA talks to an Express API backed by Supabase
Auth, PostgreSQL, and row-level security.

**100 words:**  
Song began with a simple question: can a browser-based music player feel native
enough to live on a phone's home screen? It became a full-stack product — React 19
and Vite on the frontend, an Express API on Render, Supabase Auth and PostgreSQL
with row-level security on the data layer, and an unofficial JioSaavn API behind a
Cloudflare Worker. The hard parts were not the screens. They were keeping audio
alive when the OS suspends the tab, refreshing JWTs without a stampede, and making
likes and playlists survive bad networks. Song is the result, and it is live.

### 6.3 Headline metrics

| Value | Label | Source |
| --- | --- | --- |
| 320 kbps | Maximum stream quality | `playerStore.js` URL selection prefers `320kbps`, then `160kbps` |
| 5 | RLS-protected tables | `supabase_setup.sql`: profiles, playlists, playlist_songs, liked_songs, listening_history |
| 3 | Rate-limit tiers | `apiLimiter`, `authLimiter`, `musicLimiter` |
| 100 | Track history cap per user | `libraryController.js` trims `listening_history` to the last 100 |

Do not add a Lighthouse score or uptime percentage unless it is measured after
deployment and recorded with a date.

### 6.4 Problem statement (for card and case-study intro)

> Consumer music apps are built for ad inventory, not for the listener. They are
> heavy, platform-locked, and fragile on mobile: browsers suspend background tabs,
> third-party APIs change shape without notice, and one expired token can interrupt
> playback. Song asks whether a browser-based player can feel native enough to
> install — and what it takes to keep it working when the network, the token, or the
> operating system gets in the way.

### 6.5 Constraints

- Installable PWA on iOS and Android, with a standalone display mode.
- Background/lock-screen playback and Media Session controls.
- No loss of likes, playlists, or queue state on transient failures.
- Third-party music credentials and service-role keys never reach the browser.
- Free-tier hosting for both the static frontend and the API.
- A single codebase that works on desktop and a 375 px phone.

### 6.6 Solution pillars

| Pillar | What it means |
| --- | --- |
| One audio owner | A single `<audio>` element in `playerStore` owns playback. A silent Web Audio buffer keeps the session alive; a second `<audio>` element would steal Media Session. |
| Refresh once, retry everything | A single-flight Axios interceptor queues concurrent 401s, refreshes once, retries the queue, and syncs tokens across tabs with `BroadcastChannel`. |
| Optimistic UI, durable cache | Likes and playlist mutations update Zustand immediately, persist to `localStorage`, then reconcile with the server. RLS remains the authorization boundary. |
| Offline shell, native surface | A custom service worker, manifest, iOS splash screens, app shortcuts, and standalone display make the PWA feel installed. Offline means the app shell, not the audio stream. |
| Secure by default | Helmet, HSTS, CORS allowlist, three rate-limit tiers, Zod validation, a 10 KB JSON limit, CSP, and RLS on every user table. |

### 6.7 Engineering highlights (for frontmatter `highlights`)

1. **Background audio that survives the OS.** One `<audio>` element, a silent Web
   Audio buffer, a wake lock, a periodic volume nudge, and a `visibilitychange`
   recovery path keep playback alive without breaking Media Session controls.
2. **Single-flight JWT refresh.** Concurrent 401s join one refresh promise; a
   `BroadcastChannel` shares the new token pair across tabs; network errors do not
   log the user out.
3. **Optimistic library sync.** Likes and playlist changes render instantly from
   Zustand and `localStorage`, then reconcile with Supabase; failures roll back.
4. **Installable PWA surface.** Manifest, service worker, iOS splash screens, app
   shortcuts, and standalone display mode — with a cache-first shell that does not
   pretend to cache the audio catalog.
5. **Defense in depth.** Supabase RLS on five tables, server-only service-role key,
   Helmet, CORS allowlist, Zod validation, and three rate-limit tiers.
6. **Third-party isolation.** JioSaavn and Spotify metadata calls are proxied
   through the Express API; the browser never holds upstream credentials.

### 6.8 Architecture narrative

> The browser is a React 19 PWA. Zustand owns playback, auth, and library state; a
> single `<audio>` element owns sound; a service worker owns the shell cache. The
> PWA calls an Express API on Render, which verifies Supabase JWTs, applies rate
> limits and Zod validation, and talks to Supabase Postgres. User data is protected
> by row-level security, so the API is not the only authorization boundary. Audio
> URLs are resolved through the API and streamed directly from the CDN. Upstream
> JioSaavn calls go through a Cloudflare Worker; Spotify imports are reduced to
> track metadata on the server, then matched on JioSaavn by the client.

### 6.9 Case-study body outline (MDX)

The full body is written in Task 10. Its structure:

1. **The problem** — consumer music apps, mobile suspension, token races, API
   fragility. End with the product question.
2. **Constraints** — six bullets from §6.5.
3. **What I built** — the shipped feature set, grouped as playback, search/library,
   auth, PWA, and import.
4. **Architecture** — `<ArchitectureDiagram />` plus the narrative in §6.8.
5. **Deep dive: keeping audio alive** — problem, decision, tradeoff, result.
   Include the single-audio-element rule and the silent Web Audio buffer.
6. **Deep dive: one refresh, many waiters** — problem, decision, tradeoff, result.
   Include a short code excerpt of the queue.
7. **Deep dive: optimistic library, server truth** — problem, decision, tradeoff,
   result.
8. **Deep dive: PWA without a framework** — service worker, manifest, iOS splash,
   shortcuts, offline shell caveat.
9. **Security posture** — the controls listed in §6.6, with the service-role key
   called out as server-only.
10. **What shipped** — a compact results list, not a feature dump.
11. **What I'd improve** — guest mode, licensed catalog, route-level code splitting,
    E2E playback tests, moving off free-tier cold starts, observability.
12. **Demo and gallery** — rendered by the layout, not inside MDX.

### 6.10 Deep-dive copy

#### Deep dive 1 — Keeping audio alive

**Problem.** Mobile browsers suspend background tabs and aggressively reclaim
memory. A second `<audio>` element can steal the Media Session, so the lock-screen
controls stop controlling the real player. The OS also ducks or pauses audio when it
thinks the tab is idle.

**Decision.** `playerStore` owns exactly one `<audio>` element. A silent looping
buffer in a Web Audio `AudioContext` keeps the audio session alive without creating a
second media element. A wake lock is requested during playback, a volume nudge runs
every three seconds to resist ducking, and `visibilitychange` resumes the context,
re-acquires the wake lock, and recovers playback if the OS ended the track. Media
Session metadata and action handlers are registered once and updated per track.

**Tradeoff.** The silent buffer costs a small amount of battery. The volume nudge is
a heuristic, not a platform API. iOS still imposes its own background limits, so the
behavior is tested on real devices rather than assumed from a desktop emulator.

**Result.** Playback continues across lock-screen and app-switch transitions on the
tested devices, and notification controls operate the same element the UI does.

#### Deep dive 2 — One refresh, many waiters

**Problem.** A screen can fire several authenticated requests at once. If the access
token expires, every request receives a 401. Without coordination, each one starts a
refresh; refresh-token rotation invalidates the others, and the user is logged out
mid-session.

**Decision.** The Axios response interceptor keeps one `isRefreshing` flag and a
`failedQueue`. The first 401 starts a refresh through a bare Axios client with no
interceptors. Later 401s join the queue. When the refresh succeeds, the queue is
flushed with the new token and each request is retried once (`_retry` guard).
`BroadcastChannel` shares the new token pair with other tabs. Only a definitive 4xx
refresh failure logs out; a network error does not.

**Tradeoff.** The queue is in-memory per tab; a hard crash still requires a fresh
login. Cross-tab sync covers the common multi-tab case, not an offline browser
restart.

**Result.** No refresh stampede, no spurious logout on a flaky connection, and tabs
converge on one token pair.

#### Deep dive 3 — Optimistic library, server truth

**Problem.** Waiting for a round trip before a heart fills makes the app feel slow.
Reading the library on every launch makes it feel network-bound. Trusting the client
for authorization would be unsafe.

**Decision.** Zustand applies like/playlist mutations locally first and persists a
cache to `localStorage` for instant paint. The request runs in the background; a
failure rolls the state back and surfaces a toast. Supabase RLS enforces ownership on
every row, and the service-role key stays on the server.

**Tradeoff.** Conflicts are last-write-wins per user. There is no merge UI for two
offline devices editing the same playlist.

**Result.** Instant feedback, a library that survives reloads, and an authorization
boundary that does not depend on the UI being correct.

#### Deep dive 4 — PWA without a framework

**Problem.** A browser tab is easy to close and easy to forget. An installed app
needs an icon, a splash screen, a standalone window, and a shell that loads without a
network round trip.

**Decision.** Ship a web app manifest, a custom service worker with a cache-first
shell, iOS startup images for the common device sizes, and app shortcuts for Search
and Library. The service worker caches the shell, not the catalog or audio.

**Tradeoff.** Cache invalidation needs a version bump when the shell changes.
"Offline" is an app-shell promise, not an offline music promise.

**Result.** Installable on Android and iOS, standalone display, and a fast repeat
visit even on a weak connection.

### 6.11 What shipped (results list)

- Up to 320 kbps streaming with a single persistent audio session.
- Lock-screen/notification controls through the Media Session API.
- Search across songs, artists, and playlists, with artist drill-down and playlist
  preview/import.
- Liked songs, custom playlists, play history, and an auto-refilling queue.
- Spotify playlist import: server extracts metadata, client matches tracks on
  JioSaavn.
- Dark, light, and system themes; session and queue persistence across reloads.
- Installable PWA with an offline shell, iOS splash screens, and app shortcuts.
- JWT auth with silent refresh, cross-tab sync, and a queued-retry interceptor.
- Supabase RLS, Helmet, CORS allowlist, Zod validation, and three rate-limit tiers.
- Frontend on Cloudflare Pages; API on Render.

### 6.12 What I would improve

1. **Guest/demo mode.** A read-only, seeded demo would let a recruiter try the
   product without creating an account. It is the single biggest improvement to the
   portfolio funnel.
2. **A licensed catalog.** JioSaavn's unofficial API is an educational dependency,
   not a commercial foundation. A licensed provider would remove a fragile upstream.
3. **Route-level code splitting.** The current app imports every page eagerly; the
   first load ships more JavaScript than it needs.
4. **End-to-end playback tests.** Auth and UI are testable today; background audio
   and Media Session behavior need a real-device test matrix.
5. **Move off free-tier cold starts.** A small always-on API or an edge cache would
   remove the up-to-60-second first request.
6. **Observability without surveillance.** Structured server logs and error
   reporting, with no third-party trackers in the client.

### 6.13 Demo note (displayed next to the video)

> **Heads-up:** the live API runs on Render's free tier. After a period of inactivity,
> the first request can take up to a minute to wake. The tour below shows the product
> without waiting for a cold start.

## 7. Demo #1 media plan

### 7.1 Tour video

- **Length:** 48–55 seconds.
- **Resolution:** 1280×720, 30 fps, no audio track (captions carry the meaning).
- **Format:** MP4 (H.264, `yuv420p`, `+faststart`) plus WebM (VP9).
- **Budget:** MP4 ≤ 6 MB; WebM ≤ 5 MB.
- **Aspect:** 16:9; the player frame uses `aspect-ratio: 16 / 9`.
- **Poster:** frame at 00:00:03, 1280×720, WebP ≤ 120 KB.
- **Captions:** `public/media/song/demo.en.vtt`, English, `default`.

#### Shot list

| Time | Screen | Action | Caption |
| --- | --- | --- | --- |
| 0:00–0:04 | Desktop home | Cursor moves from greeting to the now-playing card. | "Song is a full-stack music PWA." |
| 0:04–0:11 | Search | Type `Arijit Singh`; let results settle; switch Songs → Artists → Playlists. | "Search songs, artists, and playlists." |
| 0:11–0:18 | Search results | Click the first song; mini-player appears; let it play for two seconds. | "One audio element owns playback." |
| 0:18–0:25 | Full-screen player | Open the player; show blurred artwork, progress, queue. | "Background audio and lock-screen controls." |
| 0:25–0:31 | Full-screen player | Like the track; add it to a playlist; toast confirms. | "Optimistic likes and playlists, synced to Supabase." |
| 0:31–0:38 | Library | Open the playlist; show tracks; start playback. | "A library that survives reloads." |
| 0:38–0:44 | Settings | Toggle theme; show auto-queue and Spotify import. | "Theme, smart queue, Spotify import." |
| 0:44–0:50 | Mobile viewport | Resize to 390×844; show mobile player + bottom navigation. | "Responsive from 375 px up." |
| 0:50–0:53 | End card | Static title card over the home screen. | "Live demo and source: mukesh-kumar.dev" |

Adjust the end-card URL to the final domain before encoding. If the UI labels differ,
keep the same narrative order; do not add features that are not visible.

#### Caption file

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

### 7.2 Screenshots

Capture at 1440×900 (desktop) and 390×844 (mobile). Use a seeded demo account with
non-sensitive data. Do not show a real email address, token, or Supabase key.

| File | View | Caption | Alt text |
| --- | --- | --- | --- |
| `home.webp` | Desktop home | "The home view after sign-in: now playing, recent library, and recommendations." | "Song desktop home screen with a now-playing card and library rows." |
| `search.webp` | Desktop search | "Tabbed search across songs, artists, and playlists." | "Song search screen showing song results for Arijit Singh and tabs for artists and playlists." |
| `player.webp` | Desktop full player | "The full-screen player: blurred artwork, transport controls, and the up-next queue." | "Song full-screen player with blurred album art, playback controls, and an up-next queue." |
| `mobile-library.webp` | Mobile library | "The 390 px layout: bottom navigation, compact rows, and the mini-player." | "Song mobile library screen at 390 pixels wide with bottom navigation and a mini-player." |

If a screenshot contains a username, use a neutral demo name such as `demo`.

### 7.3 Cover image

Use `home.webp` cropped to 16:10 as the card cover, or generate a typographic cover
from the project name and accent color. The case-study hero uses the video poster,
not a 1 MB screenshot.

## 8. Song MDX frontmatter (authoritative example)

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

problem: Consumer music apps are built for ad inventory, not the listener. Song asks whether a browser player can feel native enough to install — and what it takes to keep working when the network, token, or operating system gets in the way.

highlights:
  - One audio element plus a silent Web Audio buffer keeps background playback alive without stealing Media Session.
  - A single-flight Axios refresh queue and BroadcastChannel sync prevent concurrent 401 stampedes and cross-tab token drift.
  - Optimistic Zustand mutations with a localStorage cache make likes and playlists instant while Supabase RLS remains the authorization boundary.
  - A custom service worker, manifest, iOS splash screens, and app shortcuts make the PWA installable and repeat visits fast.
  - Helmet, HSTS, a CORS allowlist, Zod validation, and three rate-limit tiers harden a free-tier Express API.
---
```

## 9. SEO metadata

| Route | Title | Description |
| --- | --- | --- |
| `/` | Mukesh Kumar — Full-stack developer | Full-stack developer in Hyderabad building resilient React, Node.js, and PostgreSQL products. Case study: Song, an installable music PWA. |
| `/projects/` | Projects | Mukesh Kumar | Complete products and engineering case studies: React, Node.js, PostgreSQL, and Cloudflare. |
| `/projects/song/` | Song — Full-stack music PWA case study | Mukesh Kumar | How I built Song, an installable music PWA with background audio, single-flight JWT refresh, optimistic sync, and a Supabase RLS backend. |
| `/404.html` | Page not found | Mukesh Kumar | The page you requested does not exist. |

Open Graph images:

- `public/og/default.png` — 1200×630, name/role/accent rule.
- `public/og/song.png` — 1200×630, Song title + tagline + key metrics.

## 10. Claims audit

Before publishing, verify each claim against the code. The following wording is
deliberately precise:

| Claim | Precise wording | Evidence / caveat |
| --- | --- | --- |
| Stream quality | "up to 320 kbps" | `playerStore.js` prefers `320kbps`, falls back to `160kbps`; the source may not always provide 320. |
| Offline | "offline app shell" | The service worker caches the shell; audio and search still need the network. |
| Cross-device sync | "syncs likes and playlists through Supabase" | Same account on multiple devices; not real-time collaborative editing. |
| Background audio | "on tested devices" | Real-device behavior varies; avoid "works on every device." |
| Media controls | "where the Media Session API is supported" | iOS/Android support differs. |
| Private | "no ads, no third-party analytics" | Not anonymity; the API and Supabase still see requests. |
| RLS tables | "5 RLS-protected tables" | Count from `supabase_setup.sql`. |
| History cap | "100-track history cap" | `libraryController.js` deletes rows beyond 100. |
| Rate limits | "3 rate-limit tiers" | `apiLimiter`, `authLimiter`, `musicLimiter`. |
| Live demo | "live" | URL returned 200 on 2026-12-06; the API may cold-start. |

Do **not** claim:

- "fully offline playback";
- "end-to-end encrypted";
- "production-scale";
- "zero bugs" or "100% test coverage";
- a Lighthouse score that was not measured.

## 11. Future project template

Create `src/content/projects/_template.mdx` with this body:

```mdx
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
```

Set `draft: true` until the copy and media are ready. The production build excludes
drafts.

## 12. Asset checklist

- [ ] `public/resume/Mukesh-Kumar-Resume.pdf` — phone redacted, links working.
- [ ] `public/media/song/demo.mp4` — ≤ 6 MB, faststart, no audio.
- [ ] `public/media/song/demo.webm` — ≤ 5 MB.
- [ ] `public/media/song/demo-poster.webp` — ≤ 120 KB.
- [ ] `public/media/song/demo.en.vtt` — captions match the final cut.
- [ ] `src/assets/projects/song/cover.webp` — 1600 px wide source.
- [ ] `src/assets/projects/song/home.webp`
- [ ] `src/assets/projects/song/search.webp`
- [ ] `src/assets/projects/song/player.webp`
- [ ] `src/assets/projects/song/mobile-library.webp`
- [ ] `public/og/default.png` — 1200×630.
- [ ] `public/og/song.png` — 1200×630.
- [ ] `public/favicon.svg` — simple `MK` monogram.
