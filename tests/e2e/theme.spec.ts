import { expect, test, type Page } from '@playwright/test';

// The current Header renders two mutually exclusive navs (desktop rail at
// >=1024px and mobile top bar below it), so exactly one toggle is visible at
// any viewport width until the fixed-navbar restructure (Task 4).
const toggle = (page: Page) =>
  page.locator('nav button[aria-label="Toggle dark mode"]:visible');
const html = (page: Page) => page.locator('html');

const storedTheme = (page: Page) =>
  page.evaluate(() => window.localStorage.getItem('theme'));

test('toggle flips html.dark, updates aria-pressed, and persists across reload', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');

  const btn = toggle(page);
  await expect(btn).toHaveAttribute('aria-label', 'Toggle dark mode');
  await expect(btn).toHaveAttribute('type', 'button');
  await expect(btn).toHaveAttribute('aria-pressed', 'false');

  const classes = (await btn.getAttribute('class')) ?? '';
  expect(classes).toContain('bg-gray-200');
  expect(classes).toContain('dark:bg-gray-700');
  expect(classes).toContain('rounded-full');
  expect(classes).toContain('shadow-md');

  // Sun/moon icons: moon (switch to dark) shows in light mode.
  await expect(btn.locator('[data-theme-icon="moon"]')).toBeVisible();
  await expect(btn.locator('[data-theme-icon="sun"]')).toBeHidden();

  await expect(html(page)).not.toHaveClass(/dark/);
  expect(
    await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
  ).toBe('rgb(255, 255, 255)');

  await btn.click();

  await expect(html(page)).toHaveClass(/dark/);
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => storedTheme(page)).toBe('dark');
  await expect(btn.locator('[data-theme-icon="sun"]')).toBeVisible();
  await expect(btn.locator('[data-theme-icon="moon"]')).toBeHidden();
  expect(
    await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
  ).toBe('rgb(17, 24, 39)');

  await page.reload();

  await expect(html(page)).toHaveClass(/dark/);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');

  await toggle(page).click();

  await expect(html(page)).not.toHaveClass(/dark/);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => storedTheme(page)).toBe('light');

  await page.reload();

  await expect(html(page)).not.toHaveClass(/dark/);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
});

test('no-FOUC: saved dark theme is applied to <html> before first paint', async ({
  page,
}) => {
  // System prefers light; the saved choice must win and be in place on load.
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => {
    window.localStorage.setItem('theme', 'dark');
  });
  await page.goto('/');

  const state = await page.evaluate(() => {
    const scripts = Array.from(document.head.querySelectorAll('script'));
    const themeScript = scripts.find(
      (s) =>
        s.textContent?.includes('localStorage') &&
        s.textContent.includes('theme'),
    );
    return {
      dark: document.documentElement.classList.contains('dark'),
      colorScheme: getComputedStyle(document.documentElement).colorScheme,
      background: getComputedStyle(document.body).backgroundColor,
      scriptInHead: Boolean(themeScript),
      scriptBeforeBody: themeScript
        ? Boolean(
            themeScript.compareDocumentPosition(document.body) &
              Node.DOCUMENT_POSITION_FOLLOWING,
          )
        : false,
    };
  });

  expect(state.dark).toBe(true);
  expect(state.colorScheme).toBe('dark');
  expect(state.background).toBe('rgb(17, 24, 39)');
  expect(state.scriptInHead).toBe(true);
  expect(state.scriptBeforeBody).toBe(true);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
});

test('system preference fallback: dark system with no saved theme starts dark', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');

  await expect(html(page)).toHaveClass(/dark/);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
  // Following the system must not freeze it as an explicit stored choice.
  await expect.poll(() => storedTheme(page)).toBeNull();
});

test('system preference fallback: light system with no saved theme starts light', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');

  await expect(html(page)).not.toHaveClass(/dark/);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => storedTheme(page)).toBeNull();
});

test('saved light theme wins over a dark system preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => {
    window.localStorage.setItem('theme', 'light');
  });
  await page.goto('/');

  await expect(html(page)).not.toHaveClass(/dark/);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
});

test('follows system changes until an explicit choice is stored', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(html(page)).not.toHaveClass(/dark/);

  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(html(page)).toHaveClass(/dark/);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html(page)).not.toHaveClass(/dark/);

  // An explicit toggle stores a choice; system changes no longer override it.
  await toggle(page).click();
  await expect(html(page)).toHaveClass(/dark/);
  await expect.poll(() => storedTheme(page)).toBe('dark');

  await page.emulateMedia({ colorScheme: 'light' });
  await page.waitForTimeout(200);
  await expect(html(page)).toHaveClass(/dark/);
});

test('toggle is keyboard-operable (Enter and Space)', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');

  const btn = toggle(page);
  await btn.focus();
  await expect(btn).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(html(page)).toHaveClass(/dark/);
  await expect(btn).toHaveAttribute('aria-pressed', 'true');

  await page.keyboard.press('Space');
  await expect(html(page)).not.toHaveClass(/dark/);
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
});

test('toggle still works with reduced motion', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');

  expect(
    await page.evaluate(() =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    ),
  ).toBe(true);

  await toggle(page).click();
  await expect(html(page)).toHaveClass(/dark/);
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
});

test('toggle is placed in the nav and visible at mobile and desktop widths', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(toggle(page)).toBeVisible();
  await expect(
    page.locator('button[aria-label="Toggle dark mode"]:visible'),
  ).toHaveCount(1);

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(toggle(page)).toBeVisible();
  await expect(
    page.locator('button[aria-label="Toggle dark mode"]:visible'),
  ).toHaveCount(1);
});
