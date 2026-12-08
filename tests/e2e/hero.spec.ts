import { expect, test, type Page } from '@playwright/test';

const EXPECTED_WORDS = [
  'Full-stack developer',
  'Python & TypeScript',
  'Local LLM systems',
  'RAG pipelines',
  'Vector search',
] as const;

const hero = (page: Page) => page.locator('#hero');
const typewriter = (page: Page) => page.locator('[data-typewriter]');
const scrollDown = (page: Page) =>
  hero(page).getByRole('link', { name: /scroll down/i });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
});

test('hero: id, min-h, order, h1 rose, h2 name, h3 rose typewriter, monogram, #about pill', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = hero(page);
  await expect(section).toBeVisible();
  await expect(section).toHaveCount(1);

  const sectionClass = (await section.getAttribute('class')) ?? '';
  expect(sectionClass).toContain('min-h-[95vh]');
  expect(sectionClass).toContain('flex');
  expect(sectionClass).toContain('flex-col-reverse');
  expect(sectionClass).toContain('md:flex-row');
  expect(sectionClass).toContain('items-center');
  expect(sectionClass).toContain('justify-center');
  expect(sectionClass).toContain('px-6');
  expect(sectionClass).toContain('md:px-16');
  expect(sectionClass).toContain('py-6');
  expect(sectionClass).toContain('md:py-12');
  expect(sectionClass).toContain('gap-10');
  expect(sectionClass).toContain('scroll-mt-20');

  const geometry = await page.evaluate(() => {
    const el = document.querySelector('#hero');
    const main = document.querySelector('main');
    return {
      flexDirection: el ? getComputedStyle(el).flexDirection : null,
      minHeight: el ? getComputedStyle(el).minHeight : null,
      scrollMarginTop: el ? getComputedStyle(el).scrollMarginTop : null,
      mainPaddingTop: main ? getComputedStyle(main).paddingTop : null,
    };
  });
  expect(geometry.flexDirection).toBe('row');
  expect(Number.parseFloat(geometry.minHeight ?? '0')).toBeGreaterThanOrEqual(700);
  expect(geometry.scrollMarginTop).toBe('80px');
  // pt-20 is owned by <main>, not repeated on the hero section.
  expect(geometry.mainPaddingTop).toBe('80px');
  expect(sectionClass).not.toContain('pt-20');

  // Exactly one h1 on the home page, rose, clean text (no `dY...` garbage).
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveText("Hello, I'm");
  const h1Class = (await h1.getAttribute('class')) ?? '';
  expect(h1Class).toContain('text-2xl');
  expect(h1Class).toContain('md:text-4xl');
  expect(h1Class).toContain('font-bold');
  expect(h1Class).toContain('text-rose-500');
  expect(h1Class).toContain('dark:text-rose-400');
  expect(h1Class).toContain('mb-4');
  await expect(section).not.toContainText(/dY/);

  const h2 = section.getByRole('heading', { level: 2 });
  await expect(h2).toHaveText('Mukesh Kumar');
  const h2Class = (await h2.getAttribute('class')) ?? '';
  expect(h2Class).toContain('text-3xl');
  expect(h2Class).toContain('md:text-5xl');
  expect(h2Class).toContain('font-extrabold');
  expect(h2Class).toContain('text-gray-900');
  expect(h2Class).toContain('dark:text-white');
  expect(h2Class).toContain('mb-6');

  // h3 rose typewriter with only evidenced phrases.
  const h3 = section.getByRole('heading', { level: 3 });
  const h3Class = (await h3.getAttribute('class')) ?? '';
  expect(h3Class).toContain('text-lg');
  expect(h3Class).toContain('md:text-2xl');
  expect(h3Class).toContain('font-medium');
  expect(h3Class).toContain('text-rose-500');
  expect(h3Class).toContain('dark:text-rose-400');

  const words = JSON.parse((await typewriter(page).getAttribute('data-words')) ?? 'null');
  expect(words).toEqual([...EXPECTED_WORDS]);
  await expect(typewriter(page)).toHaveText('Full-stack developer');

  // Animated span is aria-hidden; one static sr-only sentence carries the
  // same evidenced meaning for assistive tech.
  const animatedHidden = await typewriter(page).evaluate(
    (el) => el.closest('[aria-hidden="true"]') !== null,
  );
  expect(animatedHidden).toBe(true);
  const staticText = page.locator('[data-typewriter-static]');
  await expect(staticText).toHaveCount(1);
  await expect(staticText).toContainText('Full-stack developer');
  await expect(staticText).toContainText('Python, TypeScript');
  await expect(staticText).toContainText('local LLM systems');
  await expect(staticText).toContainText('RAG pipelines');
  await expect(staticText).toContainText('vector search');

  // Reserve height so the swapping typewriter line causes no CLS.
  const reserved = await h3.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      minHeight: Number.parseFloat(style.minHeight),
      height: el.getBoundingClientRect().height,
    };
  });
  expect(reserved.minHeight).toBeGreaterThan(0);
  expect(reserved.height).toBeGreaterThan(0);

  // Right side: typographic MK monogram in a flex-1 end-aligned container.
  const monogram = section.locator('[data-monogram]');
  await expect(monogram).toBeVisible();
  await expect(monogram).toHaveText('MK');
  await expect(monogram).toHaveAttribute('aria-hidden', 'true');
  const monogramClass = (await monogram.getAttribute('class')) ?? '';
  expect(monogramClass).toContain('rounded-xl');
  const monogramWrapClass =
    (await monogram.locator('..').getAttribute('class')) ?? '';
  expect(monogramWrapClass).toContain('flex-1');
  expect(monogramWrapClass).toContain('justify-center');
  expect(monogramWrapClass).toContain('md:justify-end');

  // No fabricated photo/avatar anywhere in the hero.
  await expect(section.locator('img')).toHaveCount(0);
  await expect(section.locator('picture')).toHaveCount(0);
  await expect(section.locator('video')).toHaveCount(0);

  // Scroll-down pill to #about with bounce and an accessible label.
  const pill = scrollDown(page);
  await expect(pill).toBeVisible();
  await expect(pill).toHaveAttribute('href', '#about');
  expect((await pill.getAttribute('aria-label')) ?? '').toMatch(/scroll down/i);
  const pillClass = (await pill.getAttribute('class')) ?? '';
  expect(pillClass).toContain('border');
  expect(pillClass).toContain('border-rose-500');
  expect(pillClass).toContain('text-rose-500');
  expect(pillClass).toContain('rounded-full');
  expect(pillClass).toContain('hover:bg-rose-500');
  expect(pillClass).toContain('hover:text-white');
  expect(pillClass).toContain('animate-bounce');

  // No invented senior roles in the hero copy.
  await expect(section).not.toContainText(/Senior|Principal|Lead Developer|Architect/i);
});

test('hero: mobile stacks monogram above the text (flex-col-reverse)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  const section = hero(page);
  const direction = await section.evaluate((el) => getComputedStyle(el).flexDirection);
  expect(direction).toBe('column-reverse');

  const monogramBox = await section.locator('[data-monogram]').boundingBox();
  const h1Box = await section.getByRole('heading', { level: 1 }).boundingBox();
  expect(monogramBox).not.toBeNull();
  expect(h1Box).not.toBeNull();
  expect(monogramBox!.y).toBeLessThan(h1Box!.y);
});

test('hero: typewriter loops through evidenced words with a | cursor', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  await expect(page.locator('[data-typewriter-cursor]')).toBeVisible();
  await expect(page.locator('[data-typewriter-cursor]')).toHaveText('|');

  // First phrase pauses, deletes, then types the next evidenced word.
  await expect
    .poll(
      async () => (await typewriter(page).textContent())?.trim() ?? '',
      { timeout: 15_000 },
    )
    .toBe('Python & TypeScript');

  // And it keeps looping (does not stop after the second phrase).
  await expect
    .poll(
      async () => (await typewriter(page).textContent())?.trim() ?? '',
      { timeout: 20_000 },
    )
    .toBe('Local LLM systems');
});

test('hero: entrance motion runs normally but is static under reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const normal = await page.evaluate(() => {
    const el = document.querySelector('[data-hero-enter]');
    const pill = document.querySelector('[data-scroll-down]');
    return {
      entranceAnimation: el ? getComputedStyle(el).animationName : null,
      pillAnimation: pill ? getComputedStyle(pill).animationName : null,
    };
  });
  expect(normal.entranceAnimation).toContain('hero-enter');
  expect(normal.pillAnimation).toContain('bounce');

  // Reduced motion: first phrase static, no entrance, no bounce, no typing.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(typewriter(page)).toHaveText('Full-stack developer');

  const reduced = await page.evaluate(() => {
    const el = document.querySelector('[data-hero-enter]');
    const pill = document.querySelector('[data-scroll-down]');
    return {
      entranceAnimation: el ? getComputedStyle(el).animationName : null,
      pillAnimation: pill ? getComputedStyle(pill).animationName : null,
      entranceOpacity: el ? getComputedStyle(el).opacity : null,
    };
  });
  expect(reduced.entranceAnimation).toBe('none');
  expect(reduced.pillAnimation).toBe('none');
  expect(reduced.entranceOpacity).toBe('1');

  const before = (await typewriter(page).textContent())?.trim();
  await page.waitForTimeout(2_500);
  const after = (await typewriter(page).textContent())?.trim();
  expect(before).toBe('Full-stack developer');
  expect(after).toBe(before);
});
