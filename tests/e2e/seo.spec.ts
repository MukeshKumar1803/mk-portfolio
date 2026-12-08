import { expect, test } from '@playwright/test';

test('home exposes canonical, Open Graph, and Person JSON-LD', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://mk-portfolio-4ua.pages.dev/',
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Mukesh Kumar — Computer Science undergraduate',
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
    'Sitemap: https://mk-portfolio-4ua.pages.dev/sitemap-index.xml',
  );
});

test('sitemap includes the Song case study', async ({ request }) => {
  const response = await request.get('/sitemap-index.xml');
  expect(response.ok()).toBeTruthy();
  const body = await response.text();
  expect(body).toContain('sitemap-0.xml');

  const child = await request.get('/sitemap-0.xml');
  expect(await child.text()).toContain(
    'https://mk-portfolio-4ua.pages.dev/projects/song/',
  );
});

test('unknown route returns the styled 404', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist/');

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { name: /page not found/i }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    /noindex/,
  );
  await expect(
    page.getByRole('link', { name: /back to home/i }),
  ).toHaveAttribute('href', '/');
  await expect(
    page.getByRole('link', { name: /browse projects/i }),
  ).toHaveAttribute('href', '/projects/');
});
