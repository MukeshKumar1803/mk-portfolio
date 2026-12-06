import { expect, test } from '@playwright/test';

test('html.dark flips page tokens and color-scheme', async ({ page }) => {
  await page.goto('/');

  const light = await page.evaluate(() => {
    const html = document.documentElement;
    const body = document.body;
    return {
      dark: html.classList.contains('dark'),
      colorScheme: getComputedStyle(html).colorScheme,
      background: getComputedStyle(body).backgroundColor,
      color: getComputedStyle(body).color,
    };
  });

  expect(light.dark).toBe(false);
  expect(light.colorScheme).toBe('light');
  expect(light.background).toBe('rgb(255, 255, 255)');
  expect(light.color).toBe('rgb(17, 24, 39)');

  await page.evaluate(() => document.documentElement.classList.add('dark'));

  const dark = await page.evaluate(() => {
    const html = document.documentElement;
    const body = document.body;
    return {
      dark: html.classList.contains('dark'),
      colorScheme: getComputedStyle(html).colorScheme,
      background: getComputedStyle(body).backgroundColor,
      color: getComputedStyle(body).color,
    };
  });

  expect(dark.dark).toBe(true);
  expect(dark.colorScheme).toBe('dark');
  expect(dark.background).toBe('rgb(17, 24, 39)');
  expect(dark.color).toBe('rgb(243, 244, 246)');
});

test('rose component classes and container apply foundation tokens', async ({ page }) => {
  await page.goto('/');

  const styles = await page.evaluate(() => {
    const make = (className: string, tag = 'div') => {
      const el = document.createElement(tag);
      el.className = className;
      el.id = 'probe-' + className.replace(/\s+/g, '-');
      document.body.appendChild(el);
      return el;
    };
    const read = (el: HTMLElement) => {
      const s = getComputedStyle(el);
      return {
        background: s.backgroundColor,
        color: s.color,
        borderRadius: s.borderTopLeftRadius,
        borderColor: s.borderTopColor,
        boxShadow: s.boxShadow,
        maxWidth: s.maxWidth,
        paddingLeft: s.paddingLeft,
        scrollMarginTop: s.scrollMarginTop,
      };
    };

    const card = read(make('card'));
    const pill = read(make('pill', 'span'));
    const btnRose = read(make('btn-rose', 'a'));
    const btnOutline = read(make('btn-rose-outline', 'a'));
    const btnSoft = read(make('btn-rose-soft', 'a'));
    const container = read(make('container-page'));
    const srOnlyEl = make('sr-only', 'span');
    const srOnly = getComputedStyle(srOnlyEl);
    const srOnlyStyle = {
      position: srOnly.position,
      width: srOnly.width,
      height: srOnly.height,
      overflow: srOnly.overflow,
    };

    document
      .querySelectorAll('[id^="probe-"]')
      .forEach((el) => el.remove());

    return { card, pill, btnRose, btnOutline, btnSoft, container, srOnlyStyle };
  });

  // .card: rounded-xl + shadow-md on white, gray-200 border
  expect(styles.card.borderRadius).toBe('12px');
  expect(styles.card.background).toBe('rgb(255, 255, 255)');
  expect(styles.card.borderColor).toBe('rgb(229, 231, 235)');
  expect(styles.card.boxShadow).not.toBe('none');

  // .pill: rounded-full, rose-100 bg with rose-700 text (rose-600 was
  // 3.91:1, fails AA at text-sm; rose-700 is 5.24:1 — Task 7 fix)
  // (computed as a huge px value in Chromium for the `full` radius)
  expect(Number.parseFloat(styles.pill.borderRadius)).toBeGreaterThanOrEqual(9999);
  expect(styles.pill.background).toBe('rgb(255, 228, 230)');
  expect(styles.pill.color).toBe('rgb(190, 18, 60)');

  // .btn-rose: rose-600 bg, white text (rose-500/white is 3.67:1, fails AA
  // at button size; rose-600/white is 4.70:1 — fixed in Task 6)
  expect(styles.btnRose.background).toBe('rgb(225, 29, 72)');
  expect(styles.btnRose.color).toBe('rgb(255, 255, 255)');

  // .btn-rose-outline / .btn-rose-soft. Soft is rose-700 on rose-100
  // (5.24:1, AA); rose-600 text was 3.91:1 — fixed in Task 9 before its
  // first rendering use on the project cards. Outline text is likewise
  // rose-700: rose-600 is 4.49:1 on the gray-50 card ground (passes on
  // white, fails AA on the cards) — caught by axe in Task 9.
  expect(styles.btnOutline.background).toBe('rgba(0, 0, 0, 0)');
  expect(styles.btnOutline.color).toBe('rgb(190, 18, 60)');
  expect(styles.btnOutline.borderColor).toBe('rgb(244, 63, 94)');
  expect(styles.btnSoft.background).toBe('rgb(255, 228, 230)');
  expect(styles.btnSoft.color).toBe('rgb(190, 18, 60)');

  // .container-page: max-w-7xl (80rem = 1280px), md:px-10 at desktop width
  expect(styles.container.maxWidth).toBe('1280px');
  expect(styles.container.paddingLeft).toBe('40px');
  // [id] scroll-mt-20 (5rem)
  expect(styles.container.scrollMarginTop).toBe('80px');

  // .sr-only clips content
  expect(styles.srOnlyStyle.position).toBe('absolute');
  expect(styles.srOnlyStyle.width).toBe('1px');
  expect(styles.srOnlyStyle.height).toBe('1px');
  expect(styles.srOnlyStyle.overflow).toBe('hidden');
});

test('no linear-gradient in loaded stylesheets', async ({ page }) => {
  await page.goto('/');
  const hasGradient = await page.evaluate(() => {
    let css = '';
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        for (const rule of Array.from(sheet.cssRules)) {
          css += rule.cssText;
        }
      } catch {
        // Cross-origin sheets (if any) are skipped.
      }
    }
    return css.includes('linear-gradient');
  });
  expect(hasGradient).toBe(false);
});
