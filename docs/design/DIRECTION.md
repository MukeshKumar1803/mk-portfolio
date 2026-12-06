# Visual direction — "Operations manual"

**Skill applied:** [`frontend-design`](../skills/frontend-design/SKILL.md) (Anthropic, Apache-2.0).
**Status:** Final direction for implementation. This overrides the palette and card
patterns in the planning pack, which hit several of the skill's named AI tells.

## Brief

- **Subject:** a full-stack developer who builds a product and then operates it.
  Song is a music PWA with background audio, token refresh, and cold starts; the
  Codebase Assistant is a local RAG pipeline. Both are systems with failure modes.
- **Audience:** a recruiter giving the page 30–90 seconds, and an engineer who opens
  the case study to check whether the work is real.
- **Job:** make the engineering legible and make contact obvious. Not a startup
  landing page.
- **Constraint:** static, fast, accessible, no third-party scripts.

## Pass 1 — token system

### Color

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--paper` | `#EDEFF2` | `#0A0D11` | Page ground. Cool fog, not cream. |
| `--surface` | `#F7F8FA` | `#11151B` | Raised rows, code blocks, plates. |
| `--ink` | `#0D1117` | `#E9ECF0` | Text and rules. |
| `--muted` | `#59626C` | `#9AA4AF` | Secondary text. |
| `--line` | `#C4CAD1` | `#232A32` | Hairline structure. |
| `--accent` | `#1D33C4` | `#8C9BFF` | Ultramarine. Links, focus, one plate rule. |
| `--accent-soft` | `#DEE3FF` | `#171F3D` | Selection, active nav. |

No gradients. No second accent. No tinted near-black.

### Type

- **Display:** Instrument Serif 400. Hero, section headings, project titles, metric
  values. It carries the editorial voice.
- **Text/UI:** Instrument Sans 400/500/600. Body, navigation, labels, buttons.
- **Code:** system monospace, only inside `pre`/`code`.

The two families are a designed pair and are clearly distinct. No third webfont.

| Role | Size | Notes |
| --- | --- | --- |
| Hero | `clamp(3.4rem, 7.5vw, 6.8rem)` | line-height 0.92, tracking -0.02em |
| H2 | `clamp(2rem, 3.6vw, 3rem)` | line-height 1.02 |
| H3 | `1.25rem` | sans 600 |
| Body | `1.0625rem / 1.7` | max 68ch |
| Label | `0.78rem` sans 500 | sentence case, no tracking, muted |

Serif body is not used; sans body keeps dense case-study text readable.

### Layout

- 1200px max, gutters 24 / 40 / 64px. Left aligned, never centered.
- **Desktop rail (≥1024px):** a 160px left column with the name, three nav links,
  and a short availability line, separated from content by a 1px rule. It is real
  navigation, not decoration. Below 1024px it collapses into a top bar.
- **Hero:** an oversized serif statement across the content column, then a two-column
  readout: intro paragraph on the left, a bordered fact table on the right with the
  rows `Currently`, `Focus`, `Based`, `Open to`.
- **Projects are rows, not cards.** Each row: 120px cover plate, title, tagline,
  year, stack as plain text. Hairline between rows. The whole row is a link; only
  the title underlines on hover.
- **Metrics:** a ruled table, top and bottom borders, four cells. Value in serif,
  label in sans. No boxes, no shadows.
- **Stack:** comma-separated plain text. No pill components.
- **Buttons:** 2px radius, 44px minimum height; primary is ink fill, secondary is a
  1px border. No arrow glyphs appended.
- **No shadows, no rounded card kit, no gradient washes, no glassmorphism.**

```
┌────────────┬──────────────────────────────────────────────┐
│ name       │  I build full-stack products and own what    │
│ work       │  happens after deploy.                       │
│ about      │                                              │
│ contact    │  intro paragraph          │ Currently  Song │
│            │                           │ Focus      ...  │
│ open to    │  [read case study] [résumé]│ Based     ...  │
├────────────┴──────────────────────────────────────────────┤
│ Selected work                                             │
│ [plate] Song — tagline                    2025  React ... │
│ ───────────────────────────────────────────────────────── │
│ [plate] Codebase Assistant — tagline      2025  Python ...│
├───────────────────────────────────────────────────────────┤
│ Working notes   (three statements separated by rules)     │
├───────────────────────────────────────────────────────────┤
│ About           (prose + definition list)                 │
├───────────────────────────────────────────────────────────┤
│ Contact         (large serif line, email link)            │
└───────────────────────────────────────────────────────────┘
```

### Principles

1. **One memorable move.** The oversized serif opening and the instrument-readout
   fact table. Everything around them is quiet.
2. **Structure is information.** The rail navigates, the ruled table compares
   metrics, the row list is a work index. No device without a job.
3. **Type does the work.** Hierarchy comes from size, family, and whitespace, not
   from borders, icons, or chips.
4. **Motion answers action.** One 400ms hero reveal; hover underlines on links.
   Nothing animates on scroll. `prefers-reduced-motion` disables the reveal.
5. **Copy is design.** Sentence case, active voice, no filler, no middle-dot strings.

## Pass 2 — critique against the skill's known tells

| Tell | In the original plan | Decision |
| --- | --- | --- |
| Warm cream + terracotta accent | `#F7F4EE` + `#D8432B` | Replaced with cool fog `#EDEFF2` and ultramarine `#1D33C4`. |
| Tracked all-caps eyebrows | `.eyebrow` on every section | Removed. Section headings stand alone; the rail carries navigation. |
| Middle-dot meta strings | `React · Node.js · PostgreSQL · Cloudflare` | Replaced with a sentence or a ruled fact table. |
| SaaS-card kit | `.card` with radius + shadow on every block | Removed. Rows, rules, and plates only. One radius value (2px) for controls. |
| Numbered markers 01/02/03 | "How I work" principles | Removed; the three notes are not a sequence. |
| Arrow appended to links | `→` on every CTA | Removed. Labels state the action. |
| Per-section fade-up | Suggested in plan CSS | Removed; single hero reveal only. |
| Near-black + one bright accent | Dark cover art | Cover rebuilt as a paper-ground plate so it matches the site. |

What remains intentionally: hairline rules. They are used for structure (rail, work
index, metric table), not as a broadsheet decoration, and the generous spacing and
serif display keep the page from reading as a newspaper.

## Copy adjustments required by this direction

- Hero: **"I build full-stack products and own what happens after deploy."**
  Subhead names the person, the place, and the actual surfaces: React and Node on
  top, Postgres policies and background audio underneath.
- Remove the proof strip. Replace with the fact table.
- `principles` data loses its `number` field.
- `SectionHeading` loses the eyebrow by default; an optional `label` renders in
  sentence case sans, only where it aids navigation.
- CTA labels: "Read the Song case study", "Download résumé", "Email Mukesh".
- Footer: plain links, no taglines.

## Asset implications

- OG cards and the Song cover must be regenerated with the light palette and the
  new copy. The cover becomes a paper-ground plate with an ultramarine arc.
- Screenshots and tour video remain deferred until real Song media exists.
