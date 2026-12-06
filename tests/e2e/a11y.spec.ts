import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = ['/', '/projects/', '/projects/song/', '/nope/'];

for (const route of routes) {
  test(`no serious accessibility violations on ${route}`, async ({ page }) => {
    await page.goto(route);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const serious = results.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? ''),
    );

    expect(serious).toEqual([]);
  });
}

test('mobile top bar plain links are visible without a menu toggle', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  // WP2 structure: no `summary[aria-label="Open menu"]` toggle; the top bar
  // renders plain links directly.
  await expect(page.locator('summary[aria-label="Open menu"]')).toHaveCount(0);
  const topbar = page.locator('.site-topbar');
  await expect(topbar).toBeVisible();
  await expect(topbar.getByRole('link', { name: 'Work' })).toBeVisible();
  await expect(topbar.getByRole('link', { name: 'About' })).toBeVisible();
  await expect(topbar.getByRole('link', { name: 'Contact' })).toBeVisible();
});

test('skip link is the first focusable element and reveals on keyboard focus', async ({
  page,
}) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('projects stack filter buttons are keyboard-operable', async ({ page }) => {
  await page.goto('/projects/');

  const react = page.getByRole('button', { name: 'React 19' });
  await react.focus();
  await expect(react).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(react).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.locator('[data-project-card]:not([hidden])'),
  ).toHaveCount(1);
});

test('Song case study has no gallery dialog while gallery media is empty', async ({
  page,
}) => {
  await page.goto('/projects/song/');

  // `song.gallery` is empty for the first release; assert absence rather
  // than a lightbox dialog.
  await expect(page.getByRole('heading', { name: 'Screens' })).toHaveCount(0);
  await expect(page.locator('[data-lightbox]')).toHaveCount(0);
  await expect(page.locator('[data-lightbox-dialog]')).toHaveCount(0);

  // Links that do exist remain keyboard-focusable.
  const liveApp = page.getByRole('link', { name: /open live app/i });
  await liveApp.focus();
  await expect(liveApp).toBeFocused();
});

test('404 links are keyboard-focusable', async ({ page }) => {
  await page.goto('/nope/');

  const backHome = page.getByRole('link', { name: /back to home/i });
  await backHome.focus();
  await expect(backHome).toBeFocused();
  await expect(backHome).toHaveAttribute('href', '/');

  const browse = page.getByRole('link', { name: /browse projects/i });
  await browse.focus();
  await expect(browse).toBeFocused();
  await expect(browse).toHaveAttribute('href', '/projects/');
});
