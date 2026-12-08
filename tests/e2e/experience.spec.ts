import { expect, test, type Page } from '@playwright/test';

const experience = (page: Page) => page.locator('#experience');
const cards = (page: Page) => experience(page).locator('[data-experience-card]');
const pills = (page: Page) => experience(page).locator('[data-tech-pill]');

// Real facts only (src/data/education.ts + src/data/certifications.ts):
// three education entries and three certifications in resume order.
// No employment is claimed.
const EXPECTED_CERTIFICATIONS = [
  {
    name: 'Oracle Cloud Infrastructure Certified AI Foundations Associate',
    issuer: 'Oracle University',
    date: 'Dec 2026',
  },
  {
    name: 'Certified Advanced Automation Professional',
    issuer: 'Automation Anywhere',
    date: 'Feb 2026',
  },
  {
    name: 'Aviatrix Certified Engineer (ACE) - Multicloud Network Associate',
    issuer: 'Aviatrix, Inc.',
    date: 'Jan 2026',
  },
] as const;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
});

test('experience: section shell, Education & Certifications heading, placement after Skills', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = experience(page);
  await expect(section).toHaveCount(1);
  await expect(section).toBeVisible();
  await expect(section).toHaveAttribute('aria-labelledby', 'experience-title');

  const sectionClass = (await section.getAttribute('class')) ?? '';
  expect(sectionClass).toContain('scroll-mt-20');
  expect(sectionClass).toContain('py-20');
  expect(sectionClass).toContain('px-6');
  expect(sectionClass).toContain('md:px-16');
  expect(sectionClass).toContain('bg-gray-50');
  expect(sectionClass).toContain('dark:bg-gray-950');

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
  expect(geometry.paddingTop).toBe('80px');
  expect(geometry.paddingLeft).toBe('64px');

  // Centered max-w-6xl wrapper inside the section.
  const wrapper = section.locator('div.max-w-6xl');
  await expect(wrapper).toHaveCount(1);
  const wrapperClass = (await wrapper.getAttribute('class')) ?? '';
  expect(wrapperClass).toContain('mx-auto');
  const wrapperStyle = await wrapper.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      maxWidth: style.maxWidth,
      marginLeft: style.marginLeft,
      marginRight: style.marginRight,
    };
  });
  expect(wrapperStyle.maxWidth).toBe('1152px');
  expect(wrapperStyle.marginLeft).toBe(wrapperStyle.marginRight);

  // Two-tone h2: Education + rose & Certifications (sentence case; the
  // reference slot is renamed, never "Career Highlights").
  const h2 = section.getByRole('heading', { level: 2 });
  await expect(h2).toHaveCount(1);
  await expect(h2).toHaveText('Education & Certifications');
  await expect(h2).toHaveAttribute('id', 'experience-title');
  const h2Class = (await h2.getAttribute('class')) ?? '';
  expect(h2Class).toContain('text-3xl');
  expect(h2Class).toContain('md:text-4xl');
  expect(h2Class).toContain('font-bold');
  const accent = h2.locator('span');
  await expect(accent).toHaveText('& Certifications');
  const accentClass = (await accent.getAttribute('class')) ?? '';
  expect(accentClass).toContain('text-rose-500');
  expect(accentClass).toContain('dark:text-rose-400');

  // Page order: directly after Skills in document order.
  const afterSkills = await page.evaluate(() => {
    const skills = document.querySelector('#skills');
    const sectionEl = document.querySelector('#experience');
    if (!skills || !sectionEl) return false;
    return Boolean(
      skills.compareDocumentPosition(sectionEl) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });
  expect(afterSkills).toBe(true);

  // Nav slot keeps id=experience but is labelled Education & Certifications.
  const navLink = page.getByRole('link', { name: 'Education & Certifications' }).first();
  await expect(navLink).toHaveAttribute('href', '#experience');
});

test('experience: two cards in a md:grid-cols-2 grid with rose titles, check lists, and tech pills', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = experience(page);
  const cardLocator = cards(page);
  await expect(cardLocator).toHaveCount(2);

  // Desktop: the two cards sit side by side in one row.
  const boxes = [await cardLocator.nth(0).boundingBox(), await cardLocator.nth(1).boundingBox()];
  expect(boxes.every((box) => box !== null)).toBe(true);
  expect(Math.abs(boxes[1]!.y - boxes[0]!.y)).toBeLessThanOrEqual(2);
  expect(boxes[1]!.x).toBeGreaterThan(boxes[0]!.x);

  for (let i = 0; i < 2; i += 1) {
    const card = cardLocator.nth(i);
    const cardClass = (await card.getAttribute('class')) ?? '';
    expect(cardClass).toContain('rounded-xl');
    expect(cardClass).toContain('shadow-md');
    expect(cardClass).toContain('hover:shadow-lg');
    expect(cardClass).toContain('border');
    expect(cardClass).toContain('border-gray-200');
    expect(cardClass).toContain('dark:border-gray-700');
    expect(cardClass).toContain('hover:scale-105');
    expect(cardClass).toContain('bg-white');
    expect(cardClass).toContain('dark:bg-gray-800');
    // DIRECTION: hover scaling is disabled under reduced motion.
    expect(cardClass).toContain('motion-reduce:hover:scale-100');
    expect(cardClass).toContain('motion-reduce:transition-none');
    await expect(card).toBeVisible();

    // Rose card title (institution / Certifications), sentence case.
    const title = card.getByRole('heading', { level: 3 });
    await expect(title).toHaveCount(1);
    const titleClass = (await title.getAttribute('class')) ?? '';
    expect(titleClass).toContain('text-rose-500');
    expect(titleClass).toContain('dark:text-rose-400');

    // Reference anatomy: Key achievements (check list) + Tech stack (pills).
    await expect(card.getByRole('heading', { name: 'Key achievements' })).toBeVisible();
    await expect(card.getByRole('heading', { name: 'Tech stack' })).toBeVisible();

    const cardPills = card.locator('[data-tech-pill]');
    expect(await cardPills.count()).toBeGreaterThanOrEqual(3);
    for (let j = 0; j < (await cardPills.count()); j += 1) {
      const pillClass = (await cardPills.nth(j).getAttribute('class')) ?? '';
      expect(pillClass).toContain('rounded-full');
      expect(pillClass).toContain('border');
      await expect(cardPills.nth(j)).toBeVisible();
    }

    // No logos, monograms, or fabricated media in either card.
    await expect(card.locator('img')).toHaveCount(0);
    await expect(card.locator('picture')).toHaveCount(0);
    await expect(card.locator('video')).toHaveCount(0);
    await expect(card.locator('iframe')).toHaveCount(0);
    await expect(card).not.toContainText(/Monogram/i);
  }

  // Inline SVG checks are decorative: aria-hidden, rose-tinted, and the
  // adjacent text carries the meaning. Education has 3 items and
  // Certifications has the 3 certificates.
  const checks = section.locator('svg');
  await expect(checks).toHaveCount(6);
  for (let i = 0; i < 6; i += 1) {
    await expect(checks.nth(i)).toHaveAttribute('aria-hidden', 'true');
    const checkClass = (await checks.nth(i).getAttribute('class')) ?? '';
    expect(checkClass).toContain('text-rose-500');
    expect(checkClass).toContain('dark:text-rose-400');
  }

  // Total pill count across both cards.
  await expect(pills(page)).toHaveCount(9);
});

test('experience: real education and certification facts, no fabricated employment', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = experience(page);
  const cardLocator = cards(page);

  // Card headings, in brief order.
  const headings = await cardLocator.locator('h3').allTextContents();
  expect(headings.map((heading) => heading.trim())).toEqual([
    "St. Martin's Engineering College",
    'Certifications',
  ]);

  // 1. Education — all three real entries with credentials, years, results.
  const education = cardLocator.nth(0);
  await expect(education).toContainText('B.Tech CSE');
  await expect(education).toContainText("St. Martin's Engineering College");
  await expect(education).toContainText('Hyderabad');
  await expect(education).toContainText('Expected 2027');
  await expect(education).toContainText('Current CGPA 8.34');
  await expect(education).toContainText('Intermediate (MPC) 93%');
  await expect(education).toContainText('SSC GPA 10/10');
  await expect(education).toContainText('Sri Chaitanya Junior Kalasala');
  await expect(education).toContainText('Intermediate (MPC)');
  await expect(education).toContainText('2023');
  await expect(education).toContainText('93%');
  await expect(education).toContainText('Shanti Vidya Niketan High School');
  await expect(education).toContainText('SSC');
  await expect(education).toContainText('2021');
  await expect(education).toContainText('GPA 10/10');
  const educationPills = (await education.locator('[data-tech-pill]').allTextContents()).map(
    (pill) => pill.trim(),
  );
  expect(educationPills).toEqual(['Python', 'Java', 'C', 'JavaScript', 'TypeScript', 'SQL']);

  // 2. Certifications — the three real certificates with issuers and dates.
  const certs = cardLocator.nth(1);
  for (const certification of EXPECTED_CERTIFICATIONS) {
    await expect(certs).toContainText(certification.name);
    await expect(certs).toContainText(certification.issuer);
    await expect(certs).toContainText(certification.date);
  }
  const certPills = (await certs.locator('[data-tech-pill]').allTextContents()).map((pill) =>
    pill.trim(),
  );
  expect(certPills).toEqual(['Oracle Cloud Infrastructure', 'Automation Anywhere', 'Aviatrix']);

  // Honesty: the reference's employment slot is renamed — no employers,
  // no "Career Highlights", no logos, no invented roles or metrics.
  await expect(section).not.toContainText(/EPAM|Tech Nirmaan|ISRO/i);
  await expect(section).not.toContainText(/Career High/i);
  await expect(section).not.toContainText(/Senior|Principal|Lead Developer|Employed|Works at/i);
  await expect(section.locator('img')).toHaveCount(0);
  await expect(section.locator('picture')).toHaveCount(0);
  await expect(section.locator('video')).toHaveCount(0);
  await expect(section.locator('iframe')).toHaveCount(0);
});

test('experience: cards stack on mobile without overflow; dark tokens apply', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  const section = experience(page);
  await expect(section).toBeVisible();
  await expect(section.getByRole('heading', { level: 2 })).toBeVisible();

  const cardLocator = cards(page);
  const firstBox = await cardLocator.nth(0).boundingBox();
  const secondBox = await cardLocator.nth(1).boundingBox();
  expect(firstBox).not.toBeNull();
  expect(secondBox).not.toBeNull();
  expect(secondBox!.y).toBeGreaterThan(firstBox!.y + firstBox!.height / 2);
  expect(Math.abs(secondBox!.x - firstBox!.x)).toBeLessThanOrEqual(2);

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

  // Dark tokens: gray-950 section, gray-800 cards, rose-400 accent/checks.
  // Cards transition background-color, so poll until the style settles.
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect
    .poll(
      () =>
        section.evaluate((el) => {
          const card = el.querySelector('[data-experience-card]');
          return card ? getComputedStyle(card).backgroundColor : null;
        }),
      { timeout: 5_000 },
    )
    .toBe('rgb(31, 41, 55)');
  const dark = await section.evaluate((el) => {
    const card = el.querySelector('[data-experience-card]');
    const accent = el.querySelector('h2 span');
    const check = el.querySelector('[data-experience-card] svg');
    return {
      sectionBackground: getComputedStyle(el).backgroundColor,
      cardBackground: card ? getComputedStyle(card).backgroundColor : null,
      accentColor: accent ? getComputedStyle(accent).color : null,
      checkColor: check ? getComputedStyle(check).color : null,
    };
  });
  expect(dark.sectionBackground).toBe('rgb(3, 7, 18)');
  expect(dark.cardBackground).toBe('rgb(31, 41, 55)');
  expect(dark.accentColor).toBe('rgb(251, 113, 133)');
  expect(dark.checkColor).toBe('rgb(251, 113, 133)');
});

test('experience: reduced motion disables card transition and hover scaling, content stays present', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const section = experience(page);
  await expect(cards(page).first()).toBeVisible();
  await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(section).toContainText('CGPA 8.34');

  const transitionDuration = await page.evaluate(() => {
    const card = document.querySelector('[data-experience-card]');
    return card ? getComputedStyle(card).transitionDuration : null;
  });
  // Global reduced-motion rule collapses transitions to ~0ms.
  expect(Number.parseFloat(transitionDuration ?? '1')).toBeLessThan(0.01);

  const cardClass = (await cards(page).first().getAttribute('class')) ?? '';
  expect(cardClass).toContain('motion-reduce:hover:scale-100');
  expect(cardClass).toContain('motion-reduce:transition-none');
});
