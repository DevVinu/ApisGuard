import { expect, test } from '@playwright/test';

test('loads auth or setup screen without uncaught errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');
  await expect(page.getByText(/ApisGuard/i)).toBeVisible();
  expect(errors).toEqual([]);
});
