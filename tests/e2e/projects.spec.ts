import { expect, test } from '@playwright/test';

test('projects index lists Song and filters by stack', async ({ page }) => {
  await page.goto('/projects/');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Projects' }),
  ).toBeVisible();
  await expect(page.locator('[data-project-card]')).toHaveCount(2);
  await expect(
    page.getByRole('link', { name: /read the song case study/i }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /read the codebase assistant case study/i }),
  ).toBeVisible();

  const react = page.getByRole('button', { name: 'React 19' });
  await react.click();

  await expect(react).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/tag=React(\+|%20)19/);
  await expect(
    page.locator('[data-project-card]:not([hidden])'),
  ).toHaveCount(1);
  await expect(page.locator('[data-project-count]')).toHaveText('1 project');
});

test('projects index preserves a shared tag URL', async ({ page }) => {
  await page.goto('/projects/?tag=Supabase');

  await expect(
    page.getByRole('button', { name: 'Supabase' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.locator('[data-project-card]:not([hidden])'),
  ).toHaveCount(1);
});
