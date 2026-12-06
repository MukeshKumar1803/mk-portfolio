// mk-portfolio/astro.config.mjs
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
const fallbackSite = 'https://mukesh-portfolio.pages.dev';
// Treat empty/whitespace as unset; only the single PUBLIC_SITE_URL var is read.
const site = (PUBLIC_SITE_URL ?? '').trim() || fallbackSite;

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    mdx(),
    // @astrojs/sitemap already excludes status pages (e.g. /404/) and applies
    // the trailingSlash format; no custom filter needed.
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
