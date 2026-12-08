# Resume Sync Design — 2026-12-08

## Intent

Make the published portfolio and its downloadable resume reflect the current
`Resume (1).pdf` supplied on 2026-12-08, without changing the restyled layout,
the case-study routes, or the honesty/no-fake-media constraints.

## Authority and source

The attached resume is authoritative for personal data, profile wording,
skills, education, certifications, and project bullet points. The actual
project repository (`C:\Users\mk107\Documents\project_final_year\offline-rag-codebase-assistant`)
and the owner's GitHub account refine project-specific wording and links.
Where the resume and the project's actual implementation differ on chunking,
the owner's 2026-12-08 correction is authoritative: the implementation replaced
generic splitters with Tree-sitter AST chunking (200–1500 character bounds) and
file-role headers, indexing 36 files (126 chunks) in 115.8s on CPU, with exact
line-level citations and MD5-cached incremental reindexing on save. The site
must use this wording, not "LlamaIndex CodeSplitter".

Verified links:

- Profile: `https://github.com/MukeshKumar1803`
- Song frontend: `https://github.com/MukeshKumar1803/Song-Frontend`
- Song backend: `https://github.com/MukeshKumar1803/Song-Backend`
- Codebase Assistant: `https://github.com/MukeshKumar1803/CodeBase-Assistant`

## Goals

- Replace `public/resume/Mukesh-Kumar-Resume.pdf` with the supplied PDF.
- Update identity/SEO defaults and public GitHub links to the resume's handle.
- Update hero/about copy to the resume profile.
- Replace the skills inventory with the resume's six categories and exact names.
- Show all three education entries and all three certifications with issuers/dates.
- Bring Song and Codebase Assistant bullet points in line with the resume.
- Update tests and current identity notes so the suite remains green and honest.

## Non-goals

- No visual redesign, section reordering, new routes, or new media.
- No phone number on public HTML. The resume PDF carries the phone; the
  repository's existing content rule says not to publish phone numbers.
- No fabricated metrics, logos, screenshots, employers, or profiles.
- No changes to historical plan/spec documents.

## Decisions

1. **Resume PDF wins for content; project docs win for technical precision.**
   Codebase Assistant uses Tree-sitter AST chunking per the owner's correction.
2. **Skills mirror the resume exactly:** Languages, Frontend, Backend, Database,
   Tools, Concepts. This replaces the current Frontend/Backend/Data/AI & ML/Tools
   grouping.
3. **Education shows all three entries:** St. Martin's (B.Tech CSE, expected
   2027, CGPA 8.34), Sri Chaitanya (Intermediate MPC, 2023, 93%), Shanti Vidya
   Niketan (SSC, 2021, GPA 10/10).
4. **Certifications use resume names, issuers, and order:** Oracle University
   (Dec 2026), Automation Anywhere (Feb 2026), Aviatrix (Jan 2026).
5. **Phone stays out of the website HTML**; it remains in the PDF only.
6. **Source links are real and verified**; Codebase Assistant gains a Source
   action. Case-study source labels become configurable so the extension is not
   mislabeled "Frontend source".

## Acceptance

- `public/resume/Mukesh-Kumar-Resume.pdf` is the supplied resume.
- Home hero/about/skills/education/certifications/contact and both case studies
  show the resume facts above; no old GitHub handle remains in runtime code or
  tests.
- `npm run check`, `npm test`, `npm run build`, `npx playwright test`,
  `npm run test:a11y`, `cmd /c npm run test:lighthouse`, and
  `cmd /c npm run check:links` pass on the final tree.
- No phone number, fake media/metric, invented employer, or fake delivery claim.
