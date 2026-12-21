import { expect, test } from '@playwright/test';

test('follows a dark system scheme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('toggle persists across reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('blocked localStorage still toggles without errors', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (e) => errors.push(e));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(errors).toEqual([]);
});

test('first Tab focuses the skip link', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
});

test('the home tab is current', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
});

test('the theme button is an icon for the theme you would switch to', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Switch to light theme' });
  await expect(button).toHaveText('');
  await expect(button.locator('.sun')).toBeVisible();
  await expect(button.locator('.moon')).toBeHidden();
  await button.click();
  const back = page.getByRole('button', { name: 'Switch to dark theme' });
  await expect(back.locator('.moon')).toBeVisible();
  await expect(back.locator('.sun')).toBeHidden();
});

test('the name in the header is set in Space Grotesk', async ({ page }) => {
  await page.goto('/resume');
  await expect(page.locator('.brand span')).toHaveCSS('font-family', /Space Grotesk/);
});
