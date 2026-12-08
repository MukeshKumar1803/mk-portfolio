import { expect, test } from '@playwright/test';

test('home presents the featured Song case study', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Mukesh Kumar — Computer Science undergraduate');
  // Restyle hero: h1 is the rose greeting, h2 names the person, and the
  // evidenced role phrases live in the h3 typewriter line (see hero.spec.ts).
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    "Hello, I'm",
  );
  await expect(
    page.getByRole('heading', { level: 2 }).first(),
  ).toContainText('Mukesh Kumar');
  await expect(
    page.getByRole('link', { name: /read the song case study/i }),
  ).toHaveAttribute('href', '/projects/song/');
  await expect(page.getByText('320 kbps').first()).toBeVisible();
  // Restyle contact: the old "Email me" CTA is replaced by the Contact
  // section's details/socials (see contact.spec.ts); the real address
  // remains a mailto link on the home page.
  await expect(
    page.getByRole('link', { name: 'mukeshkumar924725@gmail.com' }),
  ).toHaveAttribute('href', 'mailto:mukeshkumar924725@gmail.com');
  for (const route of ['/', '/projects/', '/projects/song/', '/nope/']) {
    await page.goto(route);
    await expect(page.locator('body')).not.toContainText('9247259852');
  }
});
