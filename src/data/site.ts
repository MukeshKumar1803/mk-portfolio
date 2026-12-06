const fallbackUrl = 'https://mukesh-portfolio.pages.dev';

export const site = {
  name: 'Mukesh Kumar',
  role: 'Full-stack developer',
  location: 'Hyderabad, India',
  email: 'mukeshkumar924725@gmail.com',
  github: 'https://github.com/mk90909876-art',
  url: (import.meta.env.PUBLIC_SITE_URL ?? '').trim() || fallbackUrl,
  resume: '/resume/Mukesh-Kumar-Resume.pdf',
  availability: 'Open to 2027 software engineering internships',
  defaultTitle: 'Mukesh Kumar — Full-stack developer',
  defaultDescription:
    'Full-stack developer in Hyderabad building resilient React, Node.js, and PostgreSQL products. Case study: Song, an installable music PWA.',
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
