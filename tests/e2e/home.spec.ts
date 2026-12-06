import { expect, test } from '@playwright/test';

test('home presents the featured Song case study', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Mukesh Kumar — Full-stack developer');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Full-stack developer',
  );
  await expect(
    page.getByRole('link', { name: /explore the song case study/i }),
  ).toHaveAttribute('href', '/projects/song/');
  await expect(
    page.getByRole('link', { name: /read the song case study/i }),
  ).toHaveAttribute('href', '/projects/song/');
  await expect(page.getByText('320 kbps').first()).toBeVisible();
  await expect(
    page.getByRole('link', { name: /email me/i }),
  ).toHaveAttribute('href', 'mailto:mukeshkumar924725@gmail.com');
});
