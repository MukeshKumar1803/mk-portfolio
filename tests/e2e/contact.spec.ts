import { expect, test, type Page } from '@playwright/test';

const EMAIL = 'mukeshkumar924725@gmail.com';
const GITHUB = 'https://github.com/MukeshKumar1803';

const contact = (page: Page) => page.locator('#contact');
const details = (page: Page) => contact(page).locator('[data-contact-details]');
const form = (page: Page) => contact(page).locator('[data-contact-form]');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
});

test('contact: section shell, sentence-case heading, intro, grid, and placement after Projects', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = contact(page);
  await expect(section).toHaveCount(1);
  await expect(section).toBeVisible();
  await expect(section).toHaveAttribute('aria-labelledby', 'contact-title');

  const sectionClass = (await section.getAttribute('class')) ?? '';
  expect(sectionClass).toContain('scroll-mt-20');
  expect(sectionClass).toContain('py-20');
  expect(sectionClass).toContain('px-4');
  expect(sectionClass).toContain('md:px-16');
  expect(sectionClass).toContain('bg-white');
  expect(sectionClass).toContain('dark:bg-gray-950');

  const geometry = await section.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      scrollMarginTop: style.scrollMarginTop,
      paddingTop: style.paddingTop,
      paddingLeft: style.paddingLeft,
      background: style.backgroundColor,
    };
  });
  expect(geometry.scrollMarginTop).toBe('80px');
  expect(geometry.paddingTop).toBe('80px');
  expect(geometry.paddingLeft).toBe('64px');
  expect(geometry.background).toBe('rgb(255, 255, 255)');

  const wrapper = section.locator('div.max-w-6xl');
  await expect(wrapper).toHaveCount(1);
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

  const h2 = section.getByRole('heading', { level: 2 });
  await expect(h2).toHaveCount(1);
  await expect(h2).toHaveText('Get in touch.');
  await expect(h2).toHaveAttribute('id', 'contact-title');
  const accent = h2.locator('span');
  await expect(accent).toHaveText('touch.');
  const accentClass = (await accent.getAttribute('class')) ?? '';
  expect(accentClass).toContain('text-rose-500');
  expect(accentClass).toContain('dark:text-rose-400');

  // Honest intro: the form only opens the visitor's email app.
  await expect(section).toContainText('fastest way to reach me');
  await expect(section).toContainText('nothing is sent from this page');

  const grid = section.locator('[data-contact-grid]');
  await expect(grid).toHaveCount(1);
  const gridClass = (await grid.getAttribute('class')) ?? '';
  expect(gridClass).toContain('grid');
  expect(gridClass).toContain('gap-10');
  expect(gridClass).toContain('md:grid-cols-2');

  // Desktop: details and form sit side by side in one row.
  const boxes = [
    await details(page).boundingBox(),
    await form(page).boundingBox(),
  ];
  expect(boxes.every((box) => box !== null)).toBe(true);
  expect(Math.abs(boxes[1]!.y - boxes[0]!.y)).toBeLessThanOrEqual(2);
  expect(boxes[1]!.x).toBeGreaterThan(boxes[0]!.x);

  // Page order: directly after Projects in document order.
  const afterProjects = await page.evaluate(() => {
    const projects = document.querySelector('#projects');
    const contactEl = document.querySelector('#contact');
    if (!projects || !contactEl) return false;
    return Boolean(
      projects.compareDocumentPosition(contactEl) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });
  expect(afterProjects).toBe(true);
});

test('contact: real email/location details, Email+GitHub socials only, rose aria-hidden icons, no invented profiles', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const section = contact(page);
  const left = details(page);
  await expect(left).toHaveCount(1);
  await expect(left).toBeVisible();

  const h3 = left.getByRole('heading', { level: 3 });
  await expect(h3).toHaveCount(1);
  await expect(h3).toHaveText('Contact details');
  await expect(left).toContainText('fastest way to reach me');

  // Email row: labelled, real address, mailto link.
  await expect(left).toContainText('Email');
  const emailLink = left.getByRole('link', { name: EMAIL });
  await expect(emailLink).toBeVisible();
  await expect(emailLink).toHaveAttribute('href', `mailto:${EMAIL}`);

  // Location row: real place, presented as text (not a link).
  await expect(left).toContainText('Location');
  await expect(left).toContainText('Hyderabad, India');
  await expect(left.getByRole('link', { name: /Hyderabad, India/ })).toHaveCount(0);

  // Socials: only the links that exist — Email (mailto) and GitHub.
  const socials = section.locator('[data-contact-socials]');
  await expect(socials).toHaveCount(1);
  await expect(socials).toContainText('Socials');

  const socialEmail = socials.getByRole('link', { name: 'Email', exact: true });
  await expect(socialEmail).toBeVisible();
  await expect(socialEmail).toHaveAttribute('href', `mailto:${EMAIL}`);

  const socialGithub = socials.getByRole('link', { name: 'GitHub', exact: true });
  await expect(socialGithub).toBeVisible();
  await expect(socialGithub).toHaveAttribute('href', GITHUB);
  await expect(socialGithub).toHaveAttribute('target', '_blank');
  expect((await socialGithub.getAttribute('rel')) ?? '').toContain('noopener');

  // No invented profiles anywhere in the section.
  await expect(section).not.toContainText(/LinkedIn|LeetCode/i);
  await expect(section.locator('a[href*="linkedin" i], a[href*="leetcode" i]')).toHaveCount(0);

  // Icons are decorative: aria-hidden, rose-tinted; adjacent labels carry meaning.
  const icons = left.locator('svg');
  await expect(icons).toHaveCount(4);
  for (let i = 0; i < 4; i += 1) {
    await expect(icons.nth(i)).toHaveAttribute('aria-hidden', 'true');
    const iconClass = (await icons.nth(i).getAttribute('class')) ?? '';
    expect(iconClass).toContain('text-rose-500');
    expect(iconClass).toContain('dark:text-rose-400');
  }

  // Honesty: no EmailJS, no backend action, no fake delivery claim.
  await expect(section).not.toContainText(/message sent|successfully sent|EmailJS/i);
  await expect(section.locator('iframe')).toHaveCount(0);
  await expect(section.locator('script[src*="emailjs" i]')).toHaveCount(0);
  const scriptSrcs = await page.locator('script[src]').evaluateAll((els) =>
    els.map((el) => el.getAttribute('src') ?? ''),
  );
  expect(scriptSrcs.join(' ').toLowerCase()).not.toContain('emailjs');
});

test('contact form: card shell, labelled required Name/Email/Message fields, keyboard order', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const contactForm = form(page);
  await expect(contactForm).toHaveCount(1);
  await expect(contactForm).toBeVisible();

  const formClass = (await contactForm.getAttribute('class')) ?? '';
  expect(formClass).toContain('rounded-lg');
  expect(formClass).toContain('shadow-md');
  expect(formClass).toContain('border');
  expect(formClass).toContain('border-gray-200');
  expect(formClass).toContain('dark:border-gray-700');
  expect(formClass).toContain('bg-gray-50');
  expect(formClass).toContain('dark:bg-gray-900');

  const name = contactForm.getByLabel('Name', { exact: true });
  const email = contactForm.getByLabel('Email', { exact: true });
  const message = contactForm.getByLabel('Message', { exact: true });
  await expect(name).toBeVisible();
  await expect(email).toBeVisible();
  await expect(message).toBeVisible();

  await expect(name).toHaveAttribute('type', 'text');
  await expect(name).toHaveAttribute('name', 'name');
  await expect(name).toHaveAttribute('autocomplete', 'name');
  await expect(name).toHaveAttribute('required', '');
  await expect(email).toHaveAttribute('type', 'email');
  await expect(email).toHaveAttribute('name', 'email');
  await expect(email).toHaveAttribute('autocomplete', 'email');
  await expect(email).toHaveAttribute('required', '');
  await expect(message).toHaveAttribute('name', 'message');
  await expect(message).toHaveAttribute('required', '');

  // Visible <label> elements bound to their fields.
  const labelFors = await contactForm.locator('label').evaluateAll((els) =>
    els.map((el) => ({ for: el.getAttribute('for'), text: el.textContent?.trim() })),
  );
  expect(labelFors).toEqual([
    { for: 'contact-name', text: 'Name' },
    { for: 'contact-email', text: 'Email' },
    { for: 'contact-message', text: 'Message' },
  ]);
  await expect(name).toHaveAttribute('id', 'contact-name');
  await expect(email).toHaveAttribute('id', 'contact-email');
  await expect(message).toHaveAttribute('id', 'contact-message');

  const submit = contactForm.getByRole('button', { name: 'Compose email' });
  await expect(submit).toBeVisible();
  await expect(submit).toHaveAttribute('type', 'submit');
  expect((await submit.getAttribute('class')) ?? '').toContain('btn-rose');
  await expect(contactForm).toContainText('opens your email app');
  await expect(contactForm).toContainText('nothing is sent from this page');

  // Fully keyboard operable in DOM order: Name -> Email -> Message -> submit.
  await name.focus();
  await expect(name).toBeFocused();
  await page.keyboard.type('Ada Lovelace');
  await page.keyboard.press('Tab');
  await expect(email).toBeFocused();
  await page.keyboard.type('ada@example.com');
  await page.keyboard.press('Tab');
  await expect(message).toBeFocused();
  await page.keyboard.type('Hello there');
  await page.keyboard.press('Tab');
  await expect(submit).toBeFocused();
});

test('contact form: empty or invalid-email submit is blocked by native validation, no mailto', async ({
  page,
}) => {
  const mailtos: string[] = [];
  page.on('request', (request) => {
    if (request.url().startsWith('mailto:')) mailtos.push(request.url());
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const contactForm = form(page);
  const name = contactForm.getByLabel('Name', { exact: true });
  const email = contactForm.getByLabel('Email', { exact: true });
  const message = contactForm.getByLabel('Message', { exact: true });
  const submit = contactForm.getByRole('button', { name: 'Compose email' });

  // Empty required fields: submission is blocked, focus lands on Name.
  await submit.click();
  await expect(name).toBeFocused();
  expect(mailtos).toEqual([]);
  await expect(page.locator('#contact')).toBeVisible();
  await expect(page).toHaveURL(/\/$/);

  // Invalid email: submission is blocked, focus lands on Email.
  await name.fill('Ada Lovelace');
  await email.fill('not-an-email');
  await message.fill('Hello there');
  await submit.click();
  await expect(email).toBeFocused();
  expect(mailtos).toEqual([]);
});

test('contact form: submit preventDefaults and opens mailto with encoded subject/body, no fake success', async ({
  page,
}) => {
  const mailtos: string[] = [];
  page.on('request', (request) => {
    if (request.url().startsWith('mailto:')) mailtos.push(request.url());
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const contactForm = form(page);
  await contactForm.getByLabel('Name', { exact: true }).fill('Ada Lovelace');
  await contactForm.getByLabel('Email', { exact: true }).fill('ada@example.com');
  await contactForm
    .getByLabel('Message', { exact: true })
    .fill('Hello there & welcome?\nSecond line');

  await contactForm.getByRole('button', { name: 'Compose email' }).click();

  await expect.poll(() => mailtos.length, { timeout: 5_000 }).toBe(1);
  const href = mailtos[0]!;
  expect(href.startsWith(`mailto:${EMAIL}?`)).toBe(true);

  const url = new URL(href);
  expect(url.protocol).toBe('mailto:');
  expect(url.pathname).toBe(EMAIL);
  expect(url.searchParams.get('subject')).toBe('Portfolio contact from Ada Lovelace');
  const body = url.searchParams.get('body') ?? '';
  expect(body).toContain('Name: Ada Lovelace');
  expect(body).toContain('Email: ada@example.com');
  expect(body).toContain('Hello there & welcome?\nSecond line');

  // Special characters are percent-encoded, never spliced raw into the URL.
  expect(href).not.toContain('Hello there & welcome?');
  expect(href).toContain('%26');

  // No navigation away, no fake "sent" state: the page and form stay put.
  await expect(page).toHaveURL(/\/$/);
  await expect(contactForm).toBeVisible();
  await expect(contact(page)).not.toContainText(/message sent|successfully sent/i);
});

test('contact: stacks on mobile without overflow; dark tokens; readable under reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  const section = contact(page);
  await expect(section).toBeVisible();
  await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(form(page)).toBeVisible();

  // Mobile: the form stacks below the details (single grid column).
  const detailsBox = await details(page).boundingBox();
  const formBox = await form(page).boundingBox();
  expect(detailsBox).not.toBeNull();
  expect(formBox).not.toBeNull();
  expect(formBox!.y).toBeGreaterThan(detailsBox!.y + detailsBox!.height / 2);

  // The long email address wraps instead of forcing horizontal scrolling.
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

  // Dark tokens: gray-950 section, gray-900 form card.
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect
    .poll(
      () =>
        section.evaluate((el) => getComputedStyle(el).backgroundColor),
      { timeout: 5_000 },
    )
    .toBe('rgb(3, 7, 18)');
  const darkFormBackground = await form(page).evaluate((el) =>
    getComputedStyle(el).backgroundColor,
  );
  expect(darkFormBackground).toBe('rgb(17, 24, 39)');

  // Reduced motion: content fully present, transitions collapsed.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(form(page).getByLabel('Name', { exact: true })).toBeVisible();
  const transitionDuration = await form(page).evaluate((el) => {
    const submit = el.querySelector('button[type="submit"]');
    return submit ? getComputedStyle(submit).transitionDuration : null;
  });
  expect(Number.parseFloat(transitionDuration ?? '1')).toBeLessThan(0.01);
});
