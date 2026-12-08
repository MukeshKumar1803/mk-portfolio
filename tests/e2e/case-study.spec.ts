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
    'https://github.com/MukeshKumar1803/Song-Frontend',
  );
  await expect(
    page.getByRole('link', { name: /backend source/i }),
  ).toHaveAttribute(
    'href',
    'https://github.com/MukeshKumar1803/Song-Backend',
  );

  await expect(page.getByText(/320 kbps/).first()).toBeVisible();
});

test('Codebase Assistant case study renders metrics without a public demo', async ({
  page,
}) => {
  await page.goto('/projects/codebase-assistant/');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Codebase Assistant' }),
  ).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('video')).toHaveCount(0);
  await expect(page.getByText(/no public demo URL/i)).toBeVisible();
  await expect(page.getByText('20 tok/s').first()).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Hybrid retrieval' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Screens' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Source', exact: true }),
  ).toHaveAttribute(
    'href',
    'https://github.com/MukeshKumar1803/CodeBase-Assistant',
  );
  await expect(
    page.getByRole('link', { name: /frontend source/i }),
  ).toHaveCount(0);
  await expect(page.getByRole('link', { name: /live demo/i })).toHaveCount(0);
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

test('Song case study covers problem, architecture, and improvements without fabricated media', async ({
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

  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Screens' }),
  ).toHaveCount(0);
});
