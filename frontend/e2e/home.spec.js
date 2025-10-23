import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('should load home page', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/AI Meeting/);
  });

  test('should display hero section', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/Capture Every Word/i)).toBeVisible();
  });

  test('should navigate to features page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /features/i }).click();
    await expect(page).toHaveURL(/\/features/);
  });

  test('should navigate to pricing page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /pricing/i }).click();
    await expect(page).toHaveURL(/\/pricing/);
  });

  test('should show beta badge', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/beta/i)).toBeVisible();
  });
});
