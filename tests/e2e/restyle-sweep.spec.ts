import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

// Task 11 sweep + hardening: 404 restyle, home order with Working notes
// placed after Projects (before Contact), unused legacy CSS removed,
// and the robots/security-header contracts kept intact.

test('home order: Navbar, Hero, About, Skills, Education & Certifications, Projects, Working notes, Contact, Footer', async ({
  page,
}) => {
  await page.goto('/');

  // Each DIRECTION section id exists exactly once.
  for (const id of ['hero', 'about', 'skills', 'experience', 'projects', 'contact']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }

  // Document order of the chrome + sections (Working notes sits between
  // Projects and Contact so the six DIRECTION sections stay consecutive).
  const order = await page.evaluate(() => {
    const els = Array.from(
      document.querySelectorAll(
        'header, #hero, #about, #skills, #experience, #projects, [data-working-notes], #contact, footer',
      ),
    );
    return els.map((el) => el.id || el.tagName.toLowerCase());
  });
  expect(order).toEqual([
    'header',
    'hero',
    'about',
    'skills',
    'experience',
    'projects',
    'working-notes',
    'contact',
    'footer',
  ]);

  // Working notes content is kept, restyled, and rendered once.
  const notes = page.locator('[data-working-notes]');
  await expect(notes).toHaveCount(1);
  await expect(
    notes.getByRole('heading', { name: /working notes/i }),
  ).toBeVisible();
  await expect(notes.locator('h3')).toHaveCount(3);
  await expect(notes).toContainText('Ship the whole path');
  await expect(notes).toContainText('Design for the failure mode');
  await expect(notes).toContainText('Make it measurable');
  await expect(page.locator('.eyebrow')).toHaveCount(0);
});

test('sweep: unused legacy hero/btn/rule classes no longer ship styles', async ({
  page,
}) => {
  await page.goto('/');

  // No rendered element uses the removed legacy classes.
  await expect(
    page.locator(
      '.hero-display, .hero-name, .hero-readout, .hero-intro, .fact-table, .hero-reveal',
    ),
  ).toHaveCount(0);

  const probe = await page.evaluate(() => {
    const make = (className: string) => {
      const el = document.createElement('div');
      el.className = className;
      el.id = 'probe-' + className.replace(/\s+/g, '-');
      document.body.appendChild(el);
      return el;
    };
    const read = (className: string) => {
      const el = make(className);
      const s = getComputedStyle(el);
      return {
        paddingTop: s.paddingTop,
        fontSize: s.fontSize,
        fontFamily: s.fontFamily,
        animationName: s.animationName,
        borderTopWidth: s.borderTopWidth,
        background: s.backgroundColor,
      };
    };
    const result = {
      hero: read('hero'),
      heroDisplay: read('hero-display'),
      heroReveal: read('hero-reveal'),
      factTable: read('fact-table'),
      btnPrimary: read('btn btn--primary'),
      btnSecondary: read('btn btn--secondary'),
      rule: read('rule'),
    };
    document
      .querySelectorAll('[id^="probe-"]')
      .forEach((el) => el.remove());
    return result;
  });

  // .hero / .hero-display / .hero-name / .hero-readout / .hero-intro removed:
  // probes fall back to inherited defaults instead of the old serif clamp.
  expect(probe.hero.paddingTop).toBe('0px');
  expect(probe.heroDisplay.fontSize).toBe('16px');
  expect(probe.heroDisplay.fontFamily).not.toContain('Instrument Serif');
  // .hero-reveal keyframes removed (Hero.astro keeps its own .hero-enter).
  expect(probe.heroReveal.animationName).toBe('none');
  // .fact-table removed.
  expect(probe.factTable.borderTopWidth).toBe('0px');
  // Legacy ink .btn/.btn--primary/.btn--secondary removed (rose classes win).
  expect(probe.btnPrimary.background).toBe('rgba(0, 0, 0, 0)');
  expect(probe.btnSecondary.background).toBe('rgba(0, 0, 0, 0)');
  // .rule removed.
  expect(probe.rule.borderTopWidth).toBe('0px');
});

test('hardening: overflow-x guard, scroll-mt on sections, reduced-motion smooth-scroll off', async ({
  page,
}) => {
  await page.goto('/');

  const state = await page.evaluate(() => ({
    bodyOverflowX: getComputedStyle(document.body).overflowX,
    scrollMargins: ['hero', 'about', 'skills', 'experience', 'projects', 'contact'].map(
      (id) => {
        const el = document.getElementById(id);
        return el ? getComputedStyle(el).scrollMarginTop : null;
      },
    ),
  }));
  expect(['clip', 'hidden']).toContain(state.bodyOverflowX);
  expect(state.scrollMargins).toEqual(['80px', '80px', '80px', '80px', '80px', '80px']);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const scrollBehavior = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollBehavior,
  );
  expect(scrollBehavior).toBe('auto');
});

test('404: rose/dark restyle, noindex, links, no eyebrow, no iframe, no overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const response = await page.goto('/this-page-does-not-exist/');

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { level: 1, name: /page not found/i }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    /noindex/,
  );
  // No old operations-manual eyebrow pattern, no legacy hero classes.
  await expect(page.locator('.eyebrow')).toHaveCount(0);
  await expect(page.locator('.hero-display, .hero-name')).toHaveCount(0);
  await expect(page.locator('iframe')).toHaveCount(0);

  const backHome = page.getByRole('link', { name: /back to home/i });
  await expect(backHome).toHaveAttribute('href', '/');
  expect(((await backHome.getAttribute('class')) ?? '').split(/\s+/)).toContain(
    'btn-rose',
  );

  const browse = page.getByRole('link', { name: /browse projects/i });
  await expect(browse).toHaveAttribute('href', '/projects/');
  expect(((await browse.getAttribute('class')) ?? '').split(/\s+/)).toContain(
    'btn-rose-outline',
  );

  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflows).toBe(false);

  // Dark mode: rose-400 primary fill on the gray-900 ground.
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem('theme', 'dark');
    } catch {
      // storage unavailable; class toggle below still applies
    }
  });
  await page.goto('/this-page-does-not-exist/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  const dark = await backHome.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      background: s.backgroundColor,
      bodyBackground: getComputedStyle(document.body).backgroundColor,
    };
  });
  expect(dark.bodyBackground).toBe('rgb(17, 24, 39)');
  expect(dark.background).toBe('rgb(251, 113, 133)');
});

test('contracts: robots sitemap, security headers, redirects, no iframe', async ({
  page,
  request,
}) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain(
    'Sitemap: https://mukesh-portfolio.pages.dev/sitemap-index.xml',
  );

  const headers = readFileSync(join(process.cwd(), 'public/_headers'), 'utf8');
  expect(headers).toContain(`frame-ancestors 'none'`);
  expect(headers).toContain('X-Frame-Options: DENY');
  expect(headers).toContain('/404.html');
  expect(headers).toContain('X-Robots-Tag: noindex');
  expect(headers).toContain('/_astro/*');
  expect(headers).toContain('immutable');

  const redirects = readFileSync(
    join(process.cwd(), 'public/_redirects'),
    'utf8',
  );
  expect(redirects).toContain('/song    /projects/song/');
  expect(redirects).toContain('/work    /projects/');
  expect(redirects).toContain('/resume  /resume/Mukesh-Kumar-Resume.pdf');

  for (const route of ['/', '/projects/song/', '/nope/']) {
    await page.goto(route);
    await expect(page.locator('iframe')).toHaveCount(0);
  }
});
