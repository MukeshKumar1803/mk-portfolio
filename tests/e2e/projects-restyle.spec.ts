import { expect, test, type Page } from '@playwright/test';

const projectsSection = (page: Page) => page.locator('#projects');
const homeCards = (page: Page) => projectsSection(page).locator('[data-project-card]');

// Evidenced stacks verbatim from src/content/projects/*.mdx frontmatter.
const SONG_STACK = [
  'React 19',
  'Vite 7',
  'Tailwind CSS 4',
  'Zustand 5',
  'React Router 7',
  'Node.js',
  'Express 4',
  'Supabase',
  'PostgreSQL',
  'JWT',
  'PWA',
  'Cloudflare Pages',
  'Render',
];
const CODEBASE_STACK = [
  'Python',
  'FastAPI',
  'Tree-sitter',
  'ChromaDB',
  'TypeScript',
  'VS Code extension API',
  'Ollama',
  'llama.cpp',
  'jina-embeddings-v2-base-code',
  'BM25',
  'Qwen2.5-Coder',
];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
});

test('projects home: section shell, My Projects heading, intro, grid, placement', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = projectsSection(page);
  await expect(section).toHaveCount(1);
  await expect(section).toBeVisible();
  await expect(section).toHaveAttribute('aria-labelledby', 'projects-title');

  const sectionClass = (await section.getAttribute('class')) ?? '';
  expect(sectionClass).toContain('scroll-mt-20');
  expect(sectionClass).toContain('py-20');
  expect(sectionClass).toContain('px-6');
  expect(sectionClass).toContain('md:px-16');

  const geometry = await section.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      scrollMarginTop: style.scrollMarginTop,
      paddingTop: style.paddingTop,
      paddingLeft: style.paddingLeft,
    };
  });
  expect(geometry.scrollMarginTop).toBe('80px');
  expect(geometry.paddingTop).toBe('80px');
  expect(geometry.paddingLeft).toBe('64px');

  const wrapper = section.locator('div.max-w-6xl');
  await expect(wrapper).toHaveCount(1);
  const wrapperStyle = await wrapper.evaluate((el) => {
    const style = getComputedStyle(el);
    return { maxWidth: style.maxWidth, marginLeft: style.marginLeft, marginRight: style.marginRight };
  });
  expect(wrapperStyle.maxWidth).toBe('1152px');
  expect(wrapperStyle.marginLeft).toBe(wrapperStyle.marginRight);

  const h2 = section.getByRole('heading', { level: 2 });
  await expect(h2).toHaveCount(1);
  await expect(h2).toHaveText('My Projects');
  await expect(h2).toHaveAttribute('id', 'projects-title');
  const accent = h2.locator('span');
  await expect(accent).toHaveText('Projects');
  const accentClass = (await accent.getAttribute('class')) ?? '';
  expect(accentClass).toContain('text-rose-500');
  expect(accentClass).toContain('dark:text-rose-400');

  const intro = section.locator('p').first();
  await expect(intro).toBeVisible();
  await expect(intro).toContainText('Song');
  await expect(intro).toContainText('Codebase Assistant');

  const grid = section.locator('[data-projects-grid]');
  await expect(grid).toHaveCount(1);
  const gridClass = (await grid.getAttribute('class')) ?? '';
  expect(gridClass).toContain('grid');
  expect(gridClass).toContain('gap-8');
  expect(gridClass).toContain('md:grid-cols-2');
  expect(gridClass).toContain('xl:grid-cols-3');

  // The old intermediate "Selected work" block is replaced by this section.
  await expect(page.getByRole('heading', { name: 'Selected work' })).toHaveCount(0);

  // DIRECTION order: after Experience, before Contact.
  const order = await page.evaluate(() => {
    const experience = document.querySelector('#experience');
    const projects = document.querySelector('#projects');
    const contact = document.querySelector('#contact');
    if (!experience || !projects || !contact) return { afterExperience: false, beforeContact: false };
    return {
      afterExperience: Boolean(
        experience.compareDocumentPosition(projects) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
      beforeContact: Boolean(
        projects.compareDocumentPosition(contact) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    };
  });
  expect(order.afterExperience).toBe(true);
  expect(order.beforeContact).toBe(true);
});

test('projects home: reference cards, cover, metrics, pills, conditional actions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = projectsSection(page);
  const cards = homeCards(page);
  await expect(cards).toHaveCount(2);
  await expect(section.locator('video')).toHaveCount(0);
  await expect(section.locator('iframe')).toHaveCount(0);
  await expect(section.getByRole('link', { name: /github/i })).toHaveCount(0);

  const expected = [
    {
      title: 'Song',
      tagline: 'keeps playing when the phone locks',
      stack: SONG_STACK,
      metrics: ['320 kbps', 'RLS-protected tables', '100'],
      live: 'https://song-frontend.pages.dev/',
      source: 'https://github.com/MukeshKumar1803/Song-Frontend',
    },
    {
      title: 'Codebase Assistant',
      tagline: 'entirely on your machine',
      stack: CODEBASE_STACK,
      metrics: ['20 tok/s', 'AST-aware', '3B/7B'],
      live: null,
      source: 'https://github.com/MukeshKumar1803/CodeBase-Assistant',
    },
  ];

  for (let i = 0; i < expected.length; i += 1) {
    const card = cards.nth(i);
    const want = expected[i]!;
    const cardClass = (await card.getAttribute('class')) ?? '';
    expect(cardClass).toContain('rounded-lg');
    expect(cardClass).toContain('shadow-md');
    expect(cardClass).toContain('bg-gray-50');
    expect(cardClass).toContain('dark:bg-gray-800');
    expect(cardClass).toContain('p-4');
    expect(cardClass).toContain('min-w-0');
    expect(cardClass).toContain('hover:shadow-xl');
    expect(cardClass).toContain('hover:scale-105');
    await expect(card).toBeVisible();

    const tags = (await card.getAttribute('data-tags')) ?? '';
    for (const tech of want.stack) expect(tags).toContain(tech);

    // Our generated cover plate only — h-40 rounded image, never a fake screenshot.
    const img = card.locator('img');
    await expect(img).toHaveCount(1);
    const imgClass = (await img.getAttribute('class')) ?? '';
    expect(imgClass).toContain('rounded-md');
    expect(imgClass).toContain('object-cover');
    expect(imgClass).toContain('h-40');
    expect(imgClass).toContain('w-full');
    expect(imgClass).toContain('mb-4');
    const imgHeight = await img.evaluate((el) => getComputedStyle(el).height);
    expect(imgHeight).toBe('160px');
    const alt = (await img.getAttribute('alt')) ?? '';
    expect(alt).toContain(want.title);
    expect(alt.toLowerCase()).not.toContain('screenshot');

    const heading = card.getByRole('heading', { level: 3 });
    await expect(heading).toHaveText(want.title);
    expect((await heading.getAttribute('class')) ?? '').toContain('font-semibold');

    await expect(card).toContainText(want.tagline);

    // Honest metrics from the content model render on the card.
    await expect(card.locator('[data-project-metric]')).toHaveCount(4);
    for (const metric of want.metrics) await expect(card).toContainText(metric);

    // Every evidenced stack item is a rounded-full pill (.pill).
    const pills = card.locator('.pill');
    await expect(pills).toHaveCount(want.stack.length);
    const pillTexts = (await pills.allTextContents()).map((text) => text.trim());
    expect(pillTexts).toEqual(want.stack);
    const firstPillClass = (await pills.first().getAttribute('class')) ?? '';
    expect(firstPillClass).toContain('rounded-full');

    // Actions: Read case study always; Live demo / Source only with real links.
    const read = card.getByRole('link', { name: new RegExp(`read the ${want.title} case study`, 'i') });
    await expect(read).toBeVisible();
    await expect(read).toHaveText('Read case study');
    const readClass = (await read.getAttribute('class')) ?? '';
    expect(readClass).toContain('btn-rose-soft');

    if (want.live) {
      const live = card.getByRole('link', { name: /live demo/i });
      await expect(live).toBeVisible();
      await expect(live).toHaveText('Live demo');
      await expect(live).toHaveAttribute('href', want.live);
      expect((await live.getAttribute('class')) ?? '').toContain('btn-rose');
    } else {
      await expect(card.getByRole('link', { name: /live demo/i })).toHaveCount(0);
    }

    if (want.source) {
      const source = card.getByRole('link', { name: /source/i });
      await expect(source).toBeVisible();
      await expect(source).toHaveText('Source');
      await expect(source).toHaveAttribute('href', want.source);
      expect((await source.getAttribute('class')) ?? '').toContain('btn-rose-outline');
    } else {
      await expect(card.getByRole('link', { name: /source/i })).toHaveCount(0);
    }
  }

  // AA: .btn-rose-soft is rose-700 text on rose-100, .pill likewise.
  const soft = cards.nth(0).getByRole('link', { name: /read the song case study/i });
  const softColors = await soft.evaluate((el) => {
    const style = getComputedStyle(el);
    return { background: style.backgroundColor, color: style.color };
  });
  expect(softColors.background).toBe('rgb(255, 228, 230)');
  expect(softColors.color).toBe('rgb(190, 18, 60)');

  const pillColors = await cards.nth(0).locator('.pill').first().evaluate((el) => {
    const style = getComputedStyle(el);
    return { background: style.backgroundColor, color: style.color };
  });
  expect(pillColors.background).toBe('rgb(255, 228, 230)');
  expect(pillColors.color).toBe('rgb(190, 18, 60)');

  // Two items read as two columns on desktop even in the xl:grid-cols-3 grid.
  const boxes = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
  expect(boxes.every((box) => box !== null)).toBe(true);
  expect(Math.abs(boxes[1]!.y - boxes[0]!.y)).toBeLessThanOrEqual(2);
  expect(boxes[1]!.x).toBeGreaterThan(boxes[0]!.x);
});

test('projects home: cards stack on mobile, dark tokens, reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  const cards = homeCards(page);
  await expect(cards).toHaveCount(2);
  const second = await cards.nth(1).boundingBox();
  const first = await cards.nth(0).boundingBox();
  expect(first).not.toBeNull();
  expect(second).not.toBeNull();
  expect(second!.y).toBeGreaterThan(first!.y + first!.height / 2);

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const card = document.querySelector('#projects [data-project-card]');
          return card ? getComputedStyle(card).backgroundColor : null;
        }),
      { timeout: 5_000 },
    )
    .toBe('rgb(31, 41, 55)');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await expect(cards.first()).toBeVisible();
  const transition = await page.evaluate(() => {
    const card = document.querySelector('#projects [data-project-card]');
    return card ? getComputedStyle(card).transitionDuration : null;
  });
  expect(Number.parseFloat(transition ?? '1')).toBeLessThan(0.01);
  expect((await cards.first().getAttribute('class')) ?? '').toContain('motion-reduce:hover:scale-100');
});

test('projects index: restyled grid and data-filter filtering with aria state', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/projects/');

  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('video')).toHaveCount(0);

  const grid = page.locator('[data-projects-grid]');
  await expect(grid).toHaveCount(1);
  const gridClass = (await grid.getAttribute('class')) ?? '';
  expect(gridClass).toContain('gap-8');
  expect(gridClass).toContain('md:grid-cols-2');
  expect(gridClass).toContain('xl:grid-cols-3');
  await expect(page.locator('[data-project-card]')).toHaveCount(2);

  const count = page.locator('[data-project-count]');
  await expect(count).toHaveAttribute('aria-live', 'polite');
  await expect(count).toHaveText('2 projects');

  const react = page.getByRole('button', { name: 'React 19' });
  expect((await react.getAttribute('class')) ?? '').toContain('rounded-full');
  await react.click();

  await expect(react).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'All', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(page).toHaveURL(/tag=React(\+|%20)19/);
  await expect(page.locator('[data-project-card]:not([hidden])')).toHaveCount(1);
  await expect(page.locator('[data-project-card]:visible')).toHaveCount(1);
  await expect(count).toHaveText('1 project');

  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('[data-project-card]:not([hidden])')).toHaveCount(2);
  await expect(count).toHaveText('2 projects');
});

test('song case study: restyled header, pills, metrics, diagram, callout, link-only demo', async ({
  page,
}) => {
  await page.goto('/projects/song/');

  await expect(page.getByRole('heading', { level: 1, name: 'Song' })).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('video')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Screens' })).toHaveCount(0);

  // Breadcrumb + JSON-LD (projectSchema CreativeWork) retained.
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
  await expect(page.getByRole('link', { name: /all projects/i })).toHaveAttribute('href', '/projects/');
  const jsonLd = await page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
    const parsed: unknown[] = [];
    for (const script of scripts) {
      try {
        const value = JSON.parse(script.textContent ?? 'null');
        if (Array.isArray(value)) parsed.push(...value);
        else parsed.push(value);
      } catch {
        // Non-JSON-LD script; ignore.
      }
    }
    return parsed as Array<Record<string, unknown>>;
  });
  const work = jsonLd.find((entry) => entry['@type'] === 'CreativeWork');
  expect(work).toBeTruthy();
  expect(work?.name).toBe('Song');
  expect(work?.url).toBe('https://mukesh-portfolio.pages.dev/projects/song/');

  // Original header actions kept, restyled rose.
  const liveApp = page.getByRole('link', { name: /open live app/i });
  await expect(liveApp).toHaveAttribute('href', 'https://song-frontend.pages.dev/');
  expect((await liveApp.getAttribute('class')) ?? '').toContain('btn-rose');
  const frontend = page.getByRole('link', { name: /frontend source/i });
  await expect(frontend).toHaveAttribute('href', 'https://github.com/MukeshKumar1803/Song-Frontend');
  expect((await frontend.getAttribute('class')) ?? '').toContain('btn-rose-outline');
  const backend = page.getByRole('link', { name: /backend source/i });
  await expect(backend).toHaveAttribute('href', 'https://github.com/MukeshKumar1803/Song-Backend');
  expect((await backend.getAttribute('class')) ?? '').toContain('btn-rose-outline');

  // Stack as pills.
  const stackPills = page.locator('[data-case-stack] .pill');
  await expect(stackPills).toHaveCount(SONG_STACK.length);
  expect((await stackPills.allTextContents()).map((t) => t.trim())).toEqual(SONG_STACK);

  // MetricGrid: restyled tiles, no ruled borders.
  const metricGrid = page.locator('[data-metric-grid]');
  await expect(metricGrid).toBeVisible();
  expect((await metricGrid.getAttribute('class')) ?? '').not.toContain('border-y');
  const tiles = page.locator('[data-metric-tile]');
  await expect(tiles).toHaveCount(4);
  const tileClass = (await tiles.first().getAttribute('class')) ?? '';
  expect(tileClass).toContain('rounded-lg');
  expect(tileClass).toContain('shadow-md');
  expect(tileClass).toContain('bg-gray-50');
  expect(tileClass).toContain('dark:bg-gray-800');
  await expect(page.locator('[data-metric-grid]')).toContainText('320 kbps');
  await expect(page.locator('[data-metric-grid]')).toContainText('RLS-protected tables');

  // ArchitectureDiagram: unnumbered layer cards.
  const diagram = page.locator('[data-architecture]');
  await expect(diagram).toBeVisible();
  const layers = diagram.locator('[data-architecture-layer]');
  await expect(layers).toHaveCount(5);
  await expect(diagram).toContainText('Browser — React 19 PWA');
  await expect(diagram).toContainText('Upstream — JioSaavn and Spotify');
  expect((await layers.first().getAttribute('class')) ?? '').toContain('rounded-lg');
  const layerTexts = (await layers.allTextContents()).map((t) => t.trim());
  for (const text of layerTexts) expect(text).not.toMatch(/^\d+\s*[.)-]/);

  // Callout restyled card (Song MDX warning).
  const callout = page.locator('[data-callout="warning"]');
  await expect(callout).toBeVisible();
  await expect(callout).toContainText('Offline means the shell');
  expect((await callout.getAttribute('class')) ?? '').toContain('rounded-lg');
  expect((await callout.getAttribute('class')) ?? '').toContain('shadow-md');

  // DemoPlayer link-only: no embed; note + distinct live-demo link.
  const demo = page.locator('[data-demo-player]');
  await expect(demo).toBeVisible();
  await expect(demo.locator('iframe')).toHaveCount(0);
  await expect(demo.locator('video')).toHaveCount(0);
  await expect(demo).toContainText(/no public tour video/i);
  const demoLink = demo.getByRole('link', { name: /open live demo/i });
  await expect(demoLink).toHaveAttribute('href', 'https://song-frontend.pages.dev/');

  await expect(page.getByRole('heading', { name: 'Architecture' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What I would improve' })).toBeVisible();
});

test('codebase assistant case study: metrics tiles and link-only demo without links', async ({
  page,
}) => {
  await page.goto('/projects/codebase-assistant/');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Codebase Assistant' }),
  ).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('video')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Hybrid retrieval' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Screens' })).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
  await expect(page.getByRole('link', { name: /all projects/i })).toHaveAttribute('href', '/projects/');

  const jsonLd = await page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
    const parsed: unknown[] = [];
    for (const script of scripts) {
      try {
        const value = JSON.parse(script.textContent ?? 'null');
        if (Array.isArray(value)) parsed.push(...value);
        else parsed.push(value);
      } catch {
        // ignore
      }
    }
    return parsed as Array<Record<string, unknown>>;
  });
  const work = jsonLd.find((entry) => entry['@type'] === 'CreativeWork');
  expect(work?.name).toBe('Codebase Assistant');

  const tiles = page.locator('[data-metric-tile]');
  await expect(tiles).toHaveCount(4);
  await expect(page.locator('[data-metric-grid]')).toContainText('20 tok/s');
  await expect(page.locator('[data-metric-grid]')).toContainText('AST-aware');

  const stackPills = page.locator('[data-case-stack] .pill');
  await expect(stackPills).toHaveCount(CODEBASE_STACK.length);

  // Link-only demo with no public URL: note shown, no live/source actions invented.
  const demo = page.locator('[data-demo-player]');
  await expect(demo).toBeVisible();
  await expect(demo).toContainText(/no public demo URL/i);
  await expect(demo.locator('a')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /open live app/i })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /live demo/i })).toHaveCount(0);

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/projects/codebase-assistant/');
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
});
