import { expect, test } from '@playwright/test';

const tree = 'nav[aria-label="Project files"]';

test('lists projects in tree order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`${tree} a[data-slug]`)).toHaveText([
    'rtlmake.tsx', 'riscv_core.sv', 'uart.sv', // three share a date: ties go by title, A to Z
    'alu_8bit.sv', 'fpga_calculator.sv', 'binary_to_bcd.sv',
  ]);
});

test('legend explains the status colors', async ({ page }) => {
  await page.goto('/');
  const legend = page.locator(`${tree} .legend`);
  for (const label of ['live', 'runs on hardware', 'verified in sim']) await expect(legend).toContainText(label);
});

test('tree is a closed disclosure on phones', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await expect(page.locator(`${tree} details`)).not.toHaveAttribute('open', '');
  const link = page.locator(`${tree} a[data-slug="rtlmake"]`);
  await expect(link).toBeHidden();
  await page.locator(`${tree} summary`).click();
  await expect(link).toBeVisible();
});

test('tree reopens when the window grows past the breakpoint', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator(`${tree} a[data-slug="rtlmake"]`)).toBeVisible();
});

test('projects are above the fold on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const box = await page.locator(`${tree} a[data-slug="rtlmake"]`).boundingBox();
  expect(box!.y + box!.height).toBeLessThan(800);
});
