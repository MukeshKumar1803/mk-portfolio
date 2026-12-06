import { expect, test } from '@playwright/test';

const routes = ['/', '/projects/', '/projects/song/'];

for (const route of routes) {
  for (const width of [375, 768, 1280]) {
    test(`${route} has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);

      const overflows = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );

      expect(overflows).toBe(false);
    });
  }
}
