import { expect, test, type Page } from '@playwright/test';

const skills = (page: Page) => page.locator('#skills');
const groups = (page: Page) => skills(page).locator('[data-skill-group]');
const cards = (page: Page) => skills(page).locator('[data-skill-card]');

// Evidence-only inventory: Song stack + Codebase Assistant stack (content
// frontmatter) plus the stack lists removed from the old About section
// (REST, RLS, MySQL, Git and the unversioned names). No reference-project
// technologies, nothing invented.
const EXPECTED_GROUPS: Array<{ title: string; skills: string[] }> = [
  {
    title: 'Frontend',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Zustand', 'React Router', 'PWA'],
  },
  {
    title: 'Backend',
    skills: ['Node.js', 'Express', 'Python', 'FastAPI', 'REST', 'JWT'],
  },
  {
    title: 'Data',
    skills: ['PostgreSQL', 'Supabase', 'MySQL', 'ChromaDB', 'RLS'],
  },
  {
    title: 'AI & ML',
    skills: [
      'LlamaIndex',
      'Ollama',
      'llama.cpp',
      'BM25',
      'jina-embeddings-v2-base-code',
      'Qwen2.5-Coder',
    ],
  },
  {
    title: 'Tools',
    skills: ['Git', 'Cloudflare Pages', 'Render', 'VS Code extension API'],
  },
];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
});

test('skills: section shell, My Skills heading, summary, placement after About', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = skills(page);
  await expect(section).toHaveCount(1);
  await expect(section).toBeVisible();
  await expect(section).toHaveAttribute('aria-labelledby', 'skills-title');

  const sectionClass = (await section.getAttribute('class')) ?? '';
  expect(sectionClass).toContain('scroll-mt-20');
  expect(sectionClass).toContain('py-20');
  expect(sectionClass).toContain('px-6');
  expect(sectionClass).toContain('md:px-16');
  expect(sectionClass).toContain('bg-white');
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
  expect(geometry.background).toBe('rgb(255, 255, 255)');
  expect(geometry.paddingTop).toBe('80px');
  expect(geometry.paddingLeft).toBe('64px');

  // Centered max-w-7xl wrapper inside the section.
  const wrapper = section.locator('div.max-w-7xl');
  await expect(wrapper).toHaveCount(1);
  const wrapperClass = (await wrapper.getAttribute('class')) ?? '';
  expect(wrapperClass).toContain('mx-auto');
  const wrapperStyle = await wrapper.evaluate((el) => {
    const style = getComputedStyle(el);
    return { maxWidth: style.maxWidth, marginLeft: style.marginLeft, marginRight: style.marginRight };
  });
  expect(wrapperStyle.maxWidth).toBe('1280px');
  expect(wrapperStyle.marginLeft).toBe(wrapperStyle.marginRight);

  // Two-tone h2: My + rose Skills.
  const h2 = section.getByRole('heading', { level: 2 });
  await expect(h2).toHaveCount(1);
  await expect(h2).toHaveText('My Skills');
  await expect(h2).toHaveAttribute('id', 'skills-title');
  const h2Class = (await h2.getAttribute('class')) ?? '';
  expect(h2Class).toContain('text-3xl');
  expect(h2Class).toContain('md:text-4xl');
  expect(h2Class).toContain('font-bold');
  const accent = h2.locator('span');
  await expect(accent).toHaveText('Skills');
  const accentClass = (await accent.getAttribute('class')) ?? '';
  expect(accentClass).toContain('text-rose-500');
  expect(accentClass).toContain('dark:text-rose-400');

  // Summary line naming the real projects the skills are evidenced by.
  const summary = section.locator('p').first();
  await expect(summary).toBeVisible();
  await expect(summary).toContainText('Song');
  await expect(summary).toContainText('Codebase Assistant');

  // Page order: directly after About in document order.
  const afterAbout = await page.evaluate(() => {
    const about = document.querySelector('#about');
    const sectionEl = document.querySelector('#skills');
    if (!about || !sectionEl) return false;
    return Boolean(about.compareDocumentPosition(sectionEl) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(afterAbout).toBe(true);
});

test('skills: five evidenced groups with subheadings and flex-wrap card lists', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const groupLocator = groups(page);
  await expect(groupLocator).toHaveCount(5);

  const headings = await groupLocator.locator('h3').allTextContents();
  expect(headings.map((heading) => heading.trim())).toEqual(
    EXPECTED_GROUPS.map((group) => group.title),
  );

  for (let i = 0; i < EXPECTED_GROUPS.length; i += 1) {
    const group = groupLocator.nth(i);
    const heading = group.getByRole('heading', { level: 3 });
    const headingClass = (await heading.getAttribute('class')) ?? '';
    expect(headingClass).toContain('text-xl');
    expect(headingClass).toContain('md:text-2xl');
    expect(headingClass).toContain('font-semibold');
    expect(headingClass).toContain('mb-6');

    const list = group.locator('ul');
    await expect(list).toHaveCount(1);
    const listClass = (await list.getAttribute('class')) ?? '';
    expect(listClass).toContain('flex');
    expect(listClass).toContain('flex-wrap');

    const names = (await group.locator('[data-skill-card]').allTextContents()).map((name) =>
      name.trim(),
    );
    expect(names).toEqual(EXPECTED_GROUPS[i]!.skills);
  }

  // Honesty: no reference-project technologies, no invented proficiency
  // percentages, and no fabricated media in the section.
  await expect(skills(page)).not.toContainText(/Java|Spring|Mongo|Angular|Vue|Kubernetes|AWS/);
  await expect(skills(page)).not.toContainText('%');
  await expect(skills(page).locator('img')).toHaveCount(0);
  await expect(skills(page).locator('video')).toHaveCount(0);
  await expect(skills(page).locator('iframe')).toHaveCount(0);
});

test('skills: every card is w-44 rounded-lg shadow with a rose aria-hidden icon and text-sm label', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const cardLocator = cards(page);
  const total = EXPECTED_GROUPS.reduce((sum, group) => sum + group.skills.length, 0);
  await expect(cardLocator).toHaveCount(total);

  for (let i = 0; i < total; i += 1) {
    const card = cardLocator.nth(i);
    const cardClass = (await card.getAttribute('class')) ?? '';
    expect(cardClass).toContain('w-44');
    expect(cardClass).toContain('rounded-lg');
    expect(cardClass).toContain('shadow');
    expect(cardClass).toContain('hover:shadow-md');
    expect(cardClass).toContain('hover:scale-105');
    expect(cardClass).toContain('bg-gray-100');
    expect(cardClass).toContain('dark:bg-gray-800');
    // Reduced motion: hover scaling/transition are disabled.
    expect(cardClass).toContain('motion-reduce:hover:scale-100');
    await expect(card).toBeVisible();

    const icons = card.locator('svg');
    await expect(icons).toHaveCount(1);
    await expect(icons.first()).toHaveAttribute('aria-hidden', 'true');
    const iconClass = (await icons.first().getAttribute('class')) ?? '';
    expect(iconClass).toContain('text-3xl');
    expect(iconClass).toContain('md:text-4xl');
    expect(iconClass).toContain('text-rose-500');
    expect(iconClass).toContain('dark:text-rose-400');

    // The visible text label carries the meaning the icon does not.
    const label = card.locator('span').first();
    const labelClass = (await label.getAttribute('class')) ?? '';
    expect(labelClass).toContain('text-sm');
  }
});

test('skills: cards wrap on mobile without overflow; dark tokens apply', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  const section = skills(page);
  await expect(section).toBeVisible();
  await expect(section.getByRole('heading', { level: 2 })).toBeVisible();

  // First group's cards wrap onto a second row at mobile width.
  const firstGroupCards = groups(page).first().locator('[data-skill-card]');
  const firstBox = await firstGroupCards.nth(0).boundingBox();
  let wrapped = false;
  for (let i = 1; i < 3; i += 1) {
    const box = await firstGroupCards.nth(i).boundingBox();
    if (box && firstBox && box.y > firstBox.y + firstBox.height / 2) wrapped = true;
  }
  expect(firstBox).not.toBeNull();
  expect(wrapped).toBe(true);

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

  // Dark tokens: gray-950 section, gray-800 cards, rose-400 icons. Poll
  // because the cards transition (background-color) after the class toggle.
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect
    .poll(
      () =>
        section.evaluate((el) => {
          const card = el.querySelector('[data-skill-card]');
          return card ? getComputedStyle(card).backgroundColor : null;
        }),
      { timeout: 5_000 },
    )
    .toBe('rgb(31, 41, 55)');
  const dark = await section.evaluate((el) => {
    const card = el.querySelector('[data-skill-card]');
    const icon = el.querySelector('[data-skill-card] svg');
    return {
      sectionBackground: getComputedStyle(el).backgroundColor,
      cardBackground: card ? getComputedStyle(card).backgroundColor : null,
      iconColor: icon ? getComputedStyle(icon).color : null,
    };
  });
  expect(dark.sectionBackground).toBe('rgb(3, 7, 18)');
  expect(dark.cardBackground).toBe('rgb(31, 41, 55)');
  expect(dark.iconColor).toBe('rgb(251, 113, 133)');
});

test('skills: reduced motion disables card transition and hover scaling, content stays present', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const cardLocator = cards(page);
  await expect(cardLocator.first()).toBeVisible();
  await expect(skills(page).getByRole('heading', { level: 2 })).toBeVisible();

  const normal = await page.evaluate(() => {
    const card = document.querySelector('[data-skill-card]');
    return card ? getComputedStyle(card).transitionDuration : null;
  });
  // Global reduced-motion rule collapses transitions to ~0ms.
  expect(Number.parseFloat(normal ?? '1')).toBeLessThan(0.01);

  const cardClass = (await cardLocator.first().getAttribute('class')) ?? '';
  expect(cardClass).toContain('motion-reduce:hover:scale-100');
  expect(cardClass).toContain('motion-reduce:transition-none');
});

test('.pill: rose-700 text on rose-100 passes AA (Task 2 ledger fix)', async ({ page }) => {
  await page.goto('/');

  const colors = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.className = 'pill';
    probe.textContent = 'React';
    document.body.appendChild(probe);
    const style = getComputedStyle(probe);
    const result = { background: style.backgroundColor, color: style.color };
    probe.remove();
    return result;
  });

  // rose-100 ground with rose-700 (#be123c) text = 5.24:1, passes AA at
  // text-sm; the previous rose-600 pairing was 3.91:1.
  expect(colors.background).toBe('rgb(255, 228, 230)');
  expect(colors.color).toBe('rgb(190, 18, 60)');
});
