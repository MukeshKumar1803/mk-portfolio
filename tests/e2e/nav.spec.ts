import { expect, test, type Page } from '@playwright/test';

const expectedNav = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education & Certifications', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
] as const;

const header = (page: Page) => page.locator('header').first();
const primaryNav = (page: Page) =>
  header(page).locator('nav[aria-label="Primary"]');
const desktopList = (page: Page) => primaryNav(page).locator('ul').first();
const desktopLink = (page: Page, label: string) =>
  desktopList(page).getByRole('link', { name: label, exact: true });
const menuButton = (page: Page) =>
  header(page).getByRole('button', { name: 'Menu', exact: true });
const mobilePanel = (page: Page) => page.locator('#mobile-menu');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
});

test('fixed top navbar: no rail, one theme toggle, pt-20 main, scroll-mt, scroll rules', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const bar = header(page);
  await expect(bar).toBeVisible();
  await expect(bar).toHaveClass(/fixed/);
  await expect(bar).toHaveClass(/z-50/);
  await expect(bar).toHaveClass(/bg-white\/90/);
  await expect(bar).toHaveClass(/dark:bg-gray-900\/90/);
  await expect(bar).toHaveClass(/backdrop-blur-md/);
  await expect(bar).toHaveClass(/border-b/);

  const state = await page.evaluate(() => {
    const el = document.querySelector('header');
    const main = document.querySelector('main');
    const about = document.querySelector('#about');
    const contact = document.querySelector('#contact');
    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    const headerStyle = el ? getComputedStyle(el) : null;
    return {
      position: headerStyle?.position,
      top: headerStyle?.top,
      zIndex: headerStyle?.zIndex,
      mainPaddingTop: main ? getComputedStyle(main).paddingTop : null,
      mainClass: main?.getAttribute('class') ?? '',
      innerClass:
        el?.querySelector('div')?.getAttribute('class') ?? '',
      aboutScrollMargin: about
        ? getComputedStyle(about).scrollMarginTop
        : null,
      contactScrollMargin: contact
        ? getComputedStyle(contact).scrollMarginTop
        : null,
      scrollBehavior: rootStyle.scrollBehavior,
      overflowX: bodyStyle.overflowX,
    };
  });

  expect(state.position).toBe('fixed');
  expect(state.top).toBe('0px');
  expect(state.zIndex).toBe('50');
  expect(state.innerClass).toContain('max-w-7xl');
  expect(state.innerClass).toContain('px-4');
  expect(state.innerClass).toContain('md:px-10');
  expect(state.innerClass).toContain('py-4');
  expect(state.mainClass).toContain('pt-20');
  expect(state.mainPaddingTop).toBe('80px');
  expect(state.aboutScrollMargin).toBe('80px');
  expect(state.contactScrollMargin).toBe('80px');
  expect(state.scrollBehavior).toBe('smooth');
  expect(['clip', 'hidden']).toContain(state.overflowX);

  // Left rail and the old split top bar are gone.
  await expect(page.locator('.site-rail')).toHaveCount(0);
  await expect(page.locator('.site-topbar')).toHaveCount(0);
  await expect(page.locator('[class*="rail-"]')).toHaveCount(0);

  // Exactly one ThemeToggle in the whole page chrome.
  await expect(page.locator('[data-theme-toggle]')).toHaveCount(1);
  await expect(page.locator('[data-theme-toggle]').first()).toBeVisible();

  // Logo wordmark.
  const logo = bar.getByRole('link', { name: 'Mukesh Kumar', exact: true });
  await expect(logo).toBeVisible();
  await expect(logo).toHaveText('Mukesh Kumar');
  const logoClass = (await logo.getAttribute('class')) ?? '';
  expect(logoClass).toContain('text-2xl');
  expect(logoClass).toContain('font-bold');
  expect(logoClass).toContain('text-rose-500');
  expect(logoClass).toContain('dark:text-rose-400');
});

test('desktop nav: six links in order with hrefs, active rose bar and aria-current', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  await expect(desktopList(page)).toBeVisible();
  const links = desktopList(page).getByRole('link');
  await expect(links).toHaveCount(6);

  const labels = (await links.allTextContents()).map((text) => text.trim());
  expect(labels).toEqual(expectedNav.map((item) => item.label));

  for (const item of expectedNav) {
    const link = desktopLink(page, item.label);
    await expect(link).toHaveAttribute('href', item.href);
    const className = (await link.getAttribute('class')) ?? '';
    expect(className).toContain('text-sm');
    expect(className).toContain('font-medium');
    // Underline bar span is present on every link.
    const barSpan = link.locator('[data-nav-bar]');
    await expect(barSpan).toHaveCount(1);
    const barClass = (await barSpan.getAttribute('class')) ?? '';
    expect(barClass).toContain('h-0.5');
    expect(barClass).toContain('bg-rose-500');
  }

  // Home is active at the top of the page.
  const home = desktopLink(page, 'Home');
  await expect(home).toHaveAttribute('aria-current', /location|page|true/);
  const homeClass = (await home.getAttribute('class')) ?? '';
  // AA text step: rose-600 (#e11d48, 4.7:1 on white), not rose-500 (3.67:1,
  // a serious axe violation at text-sm). The underline bar stays rose-500.
  expect(homeClass).toContain('text-rose-600');
  expect(homeClass).toContain('dark:text-rose-400');
  const homeBarClass =
    (await home.locator('[data-nav-bar]').getAttribute('class')) ?? '';
  expect(homeBarClass).toContain('w-full');
  expect(
    await home.evaluate((el) => getComputedStyle(el).color),
  ).toBe('rgb(225, 29, 72)');

  // Inactive links: no aria-current, hovering bar `w-0 group-hover:w-full`.
  for (const item of expectedNav.slice(1)) {
    const link = desktopLink(page, item.label);
    await expect(link).not.toHaveAttribute('aria-current', /./);
    const barClass =
      (await link.locator('[data-nav-bar]').getAttribute('class')) ?? '';
    expect(barClass).toContain('w-0');
    expect(barClass).toContain('group-hover:w-full');
  }

  // The mobile menu button is desktop-hidden.
  await expect(menuButton(page)).toBeHidden();
});

test('scroll-spy moves aria-current and the rose active state with scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  await expect(desktopLink(page, 'Home')).toHaveAttribute(
    'aria-current',
    /location|page|true/,
  );

  await page
    .locator('#about')
    .evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await expect(desktopLink(page, 'About')).toHaveAttribute(
    'aria-current',
    /location|page|true/,
  );
  await expect(desktopLink(page, 'Home')).not.toHaveAttribute(
    'aria-current',
    /./,
  );
  const aboutClass =
    (await desktopLink(page, 'About').getAttribute('class')) ?? '';
  expect(aboutClass).toContain('text-rose-600');
  const aboutBarClass =
    (await desktopLink(page, 'About')
      .locator('[data-nav-bar]')
      .getAttribute('class')) ??
    '';
  expect(aboutBarClass).toContain('w-full');

  await page
    .locator('#contact')
    .evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await expect(desktopLink(page, 'Contact')).toHaveAttribute(
    'aria-current',
    /location|page|true/,
  );
  await expect(desktopLink(page, 'About')).not.toHaveAttribute(
    'aria-current',
    /./,
  );
});

test('mobile menu: aria-expanded, keyboard Esc with focus return, close on link', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  // No native summary toggle; a real button carries the expanded state.
  await expect(page.locator('summary[aria-label="Open menu"]')).toHaveCount(0);
  await expect(page.locator('summary')).toHaveCount(0);

  const button = menuButton(page);
  await expect(button).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toHaveAttribute('aria-controls', 'mobile-menu');
  const buttonClass = (await button.getAttribute('class')) ?? '';
  expect(buttonClass).toContain('md:hidden');

  const panel = mobilePanel(page);
  await expect(panel).toBeHidden();
  await expect(desktopList(page)).toBeHidden();

  // Keyboard: focus the button, open with Enter.
  await button.focus();
  await expect(button).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toBeVisible();
  await expect(
    panel.getByRole('link', { name: 'Education & Certifications', exact: true }),
  ).toBeVisible();

  // Move into the panel, then Esc closes and returns focus to the button.
  await panel.getByRole('link', { name: 'About', exact: true }).focus();
  await expect(
    panel.getByRole('link', { name: 'About', exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();

  // Reopen with a click, then choosing a link closes the menu.
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toBeVisible();
  await panel.getByRole('link', { name: 'About', exact: true }).click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();
  expect(page.url()).toContain('#about');
});

test('case-study pages keep a working header whose links point home', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/projects/song/');

  await expect(header(page)).toBeVisible();
  await expect(page.locator('[data-theme-toggle]')).toHaveCount(1);
  await expect(desktopLink(page, 'Home')).toHaveAttribute('href', '/#hero');
  await expect(desktopLink(page, 'Projects')).toHaveAttribute(
    'href',
    '/#projects',
  );
});

test('footer is restyled, centered, with only real social links', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const footer = page.locator('footer');
  await expect(footer).toBeVisible();
  const footerClass = (await footer.getAttribute('class')) ?? '';
  expect(footerClass).toContain('border-t');
  expect(footerClass).toContain('bg-gray-100');
  expect(footerClass).toContain('dark:bg-gray-900');

  const innerClass =
    (await footer.locator('div').first().getAttribute('class')) ?? '';
  expect(innerClass).toContain('max-w-7xl');
  expect(innerClass).toContain('text-center');

  await expect(footer).toContainText(/Designed and developed by Mukesh Kumar/i);
  await expect(footer).toContainText(/© \d{4}/);
  await expect(
    footer.locator('strong', { hasText: 'Mukesh Kumar' }).first(),
  ).toBeVisible();

  const email = footer.getByRole('link', { name: /email/i });
  await expect(email).toHaveAttribute(
    'href',
    'mailto:mukeshkumar924725@gmail.com',
  );
  const github = footer.getByRole('link', { name: /github/i });
  await expect(github).toHaveAttribute(
    'href',
    'https://github.com/MukeshKumar1803',
  );

  // No invented profiles.
  await expect(footer.getByRole('link', { name: /linkedin/i })).toHaveCount(0);
  await expect(footer.getByRole('link', { name: /leetcode/i })).toHaveCount(0);
  await expect(footer).not.toContainText(/linkedin|leetcode/i);

  // Sentence case: no tracked all-caps treatment on footer links.
  const transforms = await footer.evaluate((el) =>
    Array.from(el.querySelectorAll('a')).map(
      (a) => getComputedStyle(a).textTransform,
    ),
  );
  for (const transform of transforms) {
    expect(transform).not.toBe('uppercase');
  }
});
