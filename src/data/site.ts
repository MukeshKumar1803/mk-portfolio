const fallbackUrl = 'https://mk-portfolio-4ua.pages.dev';

export const site = {
  name: 'Mukesh Kumar',
  role: 'Computer Science undergraduate (2027)',
  location: 'Hyderabad, India',
  email: 'mukeshkumar924725@gmail.com',
  github: 'https://github.com/MukeshKumar1803',
  url: (import.meta.env.PUBLIC_SITE_URL ?? '').trim() || fallbackUrl,
  resume: '/resume/Mukesh-Kumar-Resume.pdf',
  availability: 'Open to 2027 software engineering internships',
  defaultTitle: 'Mukesh Kumar — Computer Science undergraduate',
  defaultDescription:
    'Computer Science undergraduate (2027) in Hyderabad specializing in Python, TypeScript, and local LLM systems. Building low-latency RAG pipelines, vector search, and full-stack web apps with FastAPI, React, and PostgreSQL.',
  defaultOgImage: '/og/default.png',
} as const;

export const nav = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Education & Certifications' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const;
