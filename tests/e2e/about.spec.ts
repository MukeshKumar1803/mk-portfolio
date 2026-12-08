import { expect, test, type Page } from '@playwright/test';

const about = (page: Page) => page.locator('#about');
const cards = (page: Page) => about(page).locator('[data-about-card]');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
});

test('about: section, About Me heading, intro, italic quote, View Resume button', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = about(page);
  await expect(section).toHaveCount(1);
  await expect(section).toBeVisible();
  await expect(section).toHaveAttribute('aria-labelledby', 'about-title');

  const sectionClass = (await section.getAttribute('class')) ?? '';
  expect(sectionClass).toContain('scroll-mt-20');
  expect(sectionClass).toContain('py-14');
  expect(sectionClass).toContain('px-8');
  expect(sectionClass).toContain('md:px-16');
  expect(sectionClass).toContain('bg-gray-50');
  expect(sectionClass).toContain('dark:bg-gray-900');

  const geometry = await section.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      scrollMarginTop: style.scrollMarginTop,
      background: style.backgroundColor,
      paddingTop: style.paddingTop,
      paddingLeft: style.paddingLeft,
    };
  });
  expect(geometry.scrollMarginTop).toBe('80px');
  expect(geometry.background).toBe('rgb(249, 250, 251)');
  expect(geometry.paddingTop).toBe('56px');
  expect(geometry.paddingLeft).toBe('64px');

  // Centered max-w-5xl wrapper inside the section.
  const wrapper = section.locator('div.max-w-5xl');
  await expect(wrapper).toHaveCount(1);
  const wrapperClass = (await wrapper.getAttribute('class')) ?? '';
  expect(wrapperClass).toContain('mx-auto');
  const wrapperStyle = await wrapper.evaluate((el) => {
    const style = getComputedStyle(el);
    return { maxWidth: style.maxWidth, marginLeft: style.marginLeft, marginRight: style.marginRight };
  });
  expect(wrapperStyle.maxWidth).toBe('1024px');
  expect(wrapperStyle.marginLeft).toBe(wrapperStyle.marginRight);

  // Two-tone h2: About + rose Me.
  const h2 = section.getByRole('heading', { level: 2 });
  await expect(h2).toHaveCount(1);
  await expect(h2).toHaveText('About Me');
  await expect(h2).toHaveAttribute('id', 'about-title');
  const h2Class = (await h2.getAttribute('class')) ?? '';
  expect(h2Class).toContain('text-3xl');
  expect(h2Class).toContain('md:text-4xl');
  expect(h2Class).toContain('font-bold');
  const accent = h2.locator('span');
  await expect(accent).toHaveText('Me');
  const accentClass = (await accent.getAttribute('class')) ?? '';
  expect(accentClass).toContain('text-rose-500');
  expect(accentClass).toContain('dark:text-rose-400');

  // Intro names the real person at the evidenced size.
  const intro = section.locator('p').filter({ hasText: 'Mukesh Kumar' }).first();
  await expect(intro).toBeVisible();
  await expect(intro).toContainText('Mukesh Kumar');
  await expect(intro).toContainText('Hyderabad');
  await expect(intro).toContainText('St. Martin\'s Engineering College');
  await expect(intro).toContainText('2027');
  await expect(intro).toContainText('Python');
  await expect(intro).toContainText('TypeScript');
  await expect(intro).toContainText('local LLM systems');
  await expect(intro).toContainText('Song');
  await expect(intro).toContainText('Codebase Assistant');
  await expect(intro).toContainText('FastAPI');
  const introClass = (await intro.getAttribute('class')) ?? '';
  expect(introClass).toContain('text-lg');
  expect(introClass).toContain('md:text-xl');

  // Italic quote drawn verbatim from the real about copy.
  const quote = section.locator('blockquote');
  await expect(quote).toHaveCount(1);
  const quoteClass = (await quote.getAttribute('class')) ?? '';
  expect(quoteClass).toContain('italic');
  await expect(quote).toContainText('stay fast under real network conditions');
  await expect(quote).toContainText('boring to operate');

  // View Resume: rose button to our real résumé PDF. Rose-600 keeps
  // white text at AA (4.70:1); rose-500 white is only 3.67:1.
  const resume = section.getByRole('link', { name: 'View Resume' });
  await expect(resume).toBeVisible();
  await expect(resume).toHaveText('View Resume');
  await expect(resume).toHaveAttribute('href', '/resume/Mukesh-Kumar-Resume.pdf');
  const resumeClass = (await resume.getAttribute('class')) ?? '';
  expect(resumeClass).toContain('btn-rose');
  const resumeStyle = await resume.evaluate((el) => {
    const style = getComputedStyle(el);
    return { background: style.backgroundColor, color: style.color };
  });
  expect(resumeStyle.background).toBe('rgb(225, 29, 72)');
  expect(resumeStyle.color).toBe('rgb(255, 255, 255)');
});

test('about: three real cards (Education, Building, Certifications) with rose aria-hidden icons', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = about(page);
  const cardLocator = cards(page);
  await expect(cardLocator).toHaveCount(3);

  for (let i = 0; i < 3; i += 1) {
    const card = cardLocator.nth(i);
    const cardClass = (await card.getAttribute('class')) ?? '';
    expect(cardClass).toContain('rounded-xl');
    expect(cardClass).toContain('shadow-md');
    expect(cardClass).toContain('hover:shadow-xl');
    expect(cardClass).toContain('transition');
    expect(cardClass).toContain('duration-300');
    expect(cardClass).toContain('hover:scale-105');
    expect(cardClass).toContain('bg-white');
    expect(cardClass).toContain('dark:bg-gray-800');
    // DIRECTION: hover scaling is disabled under reduced motion.
    expect(cardClass).toContain('motion-reduce:hover:scale-100');
    await expect(card).toBeVisible();
    await expect(card.locator('svg')).toHaveCount(1);
  }

  // Sentence-case card headings, in brief order.
  const headings = await cardLocator.locator('h3').allTextContents();
  expect(headings.map((heading) => heading.trim())).toEqual([
    'Education',
    'Building',
    'Certifications',
  ]);

  // Rose icons are decorative: the adjacent heading carries the meaning.
  const icons = section.locator('svg');
  await expect(icons).toHaveCount(3);
  for (let i = 0; i < 3; i += 1) {
    const icon = icons.nth(i);
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    const iconClass = (await icon.getAttribute('class')) ?? '';
    expect(iconClass).toContain('text-rose-500');
    expect(iconClass).toContain('dark:text-rose-400');
  }

  // 1. Education — real degree, college, year, and CGPA.
  const education = cardLocator.nth(0);
  await expect(education).toContainText('B.Tech CSE');
  await expect(education).toContainText("St. Martin's Engineering College");
  await expect(education).toContainText('Hyderabad');
  await expect(education).toContainText('Expected 2027');
  await expect(education).toContainText('CGPA 8.34');
  await expect(education).toContainText('Intermediate (MPC)');
  await expect(education).toContainText('93%');
  await expect(education).toContainText('SSC');
  await expect(education).toContainText('GPA 10/10');

  // 2. Building — real project work, no invented role or employer.
  const building = cardLocator.nth(1);
  await expect(building).toContainText('Song');
  await expect(building).toContainText('Codebase Assistant');
  await expect(building).toContainText('this site');
  await expect(building).toContainText('cross-platform');
  await expect(building).toContainText('PWA music player');
  await expect(building).toContainText('offline RAG');
  await expect(section).not.toContainText('Current Role');

  // 3. Certifications — the three real certificates from certifications.ts.
  const certs = cardLocator.nth(2);
  await expect(certs).toContainText('Oracle');
  await expect(certs).toContainText('AI Foundations Associate');
  await expect(certs).toContainText('Oracle University');
  await expect(certs).toContainText('Dec 2026');
  await expect(certs).toContainText('Aviatrix');
  await expect(certs).toContainText('Multicloud Network Associate');
  await expect(certs).toContainText('Aviatrix, Inc.');
  await expect(certs).toContainText('Jan 2026');
  await expect(certs).toContainText('Automation Anywhere');
  await expect(certs).toContainText('Advanced Automation Professional');
  await expect(certs).toContainText('Feb 2026');

  // Desktop: the three cards sit in one row.
  const boxes = [];
  for (let i = 0; i < 3; i += 1) {
    boxes.push(await cardLocator.nth(i).boundingBox());
  }
  expect(boxes.every((box) => box !== null)).toBe(true);
  expect(Math.abs(boxes[1]!.y - boxes[0]!.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(boxes[2]!.y - boxes[0]!.y)).toBeLessThanOrEqual(2);
  expect(boxes[1]!.x).toBeGreaterThan(boxes[0]!.x);
  expect(boxes[2]!.x).toBeGreaterThan(boxes[1]!.x);

  // Nothing fabricated in the section: no invented employment, senior
  // titles, or fake media.
  await expect(section).not.toContainText(/Senior|Principal|Lead Developer|Employed|Works at/i);
  await expect(section.locator('img')).toHaveCount(0);
  await expect(section.locator('picture')).toHaveCount(0);
  await expect(section.locator('video')).toHaveCount(0);
  await expect(section.locator('iframe')).toHaveCount(0);
});

test('about: cards stack on mobile without overflow; dark tokens apply', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  const section = about(page);
  await expect(section).toBeVisible();
  await expect(section.getByRole('heading', { level: 2 })).toBeVisible();

  const cardLocator = cards(page);
  const boxes = [];
  for (let i = 0; i < 3; i += 1) {
    boxes.push(await cardLocator.nth(i).boundingBox());
  }
  expect(boxes.every((box) => box !== null)).toBe(true);
  expect(boxes[1]!.y).toBeGreaterThan(boxes[0]!.y + boxes[0]!.height / 2);
  expect(boxes[2]!.y).toBeGreaterThan(boxes[1]!.y + boxes[1]!.height / 2);

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

  // Dark mode tokens (same html.dark toggle as dark-foundation.spec.ts).
  // Cards transition background-color over 300ms, so poll until the
  // computed style settles instead of sampling mid-transition.
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect
    .poll(
      () =>
        section.evaluate((el) => {
          const card = el.querySelector('[data-about-card]');
          return card ? getComputedStyle(card).backgroundColor : null;
        }),
      { timeout: 5_000 },
    )
    .toBe('rgb(31, 41, 55)');
  const dark = await section.evaluate((el) => {
    const card = el.querySelector('[data-about-card]');
    const accent = el.querySelector('h2 span');
    return {
      sectionBackground: getComputedStyle(el).backgroundColor,
      cardBackground: card ? getComputedStyle(card).backgroundColor : null,
      accentColor: accent ? getComputedStyle(accent).color : null,
    };
  });
  expect(dark.sectionBackground).toBe('rgb(17, 24, 39)');
  expect(dark.cardBackground).toBe('rgb(31, 41, 55)');
  expect(dark.accentColor).toBe('rgb(251, 113, 133)');
});
