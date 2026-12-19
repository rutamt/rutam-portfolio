import { expect, test } from '@playwright/test';

const tree = 'nav[aria-label="Projects"].side-tree';

test('lists projects by name, each with its status in words', async ({ page }) => {
  await page.goto('/');
  // three share a date: ties go by title, A to Z
  await expect(page.locator(`${tree} a[data-slug] .name`)).toHaveText([
    'RTLMake', '5-Stage Pipelined RISC-V Core', 'UART Controller',
    '8-Bit ALU', 'Basys 3 FPGA Calculator', 'Binary-to-BCD Converter',
  ]);
  await expect(page.locator(`${tree} a[data-slug] .status`)).toHaveText([
    'live', 'runs on FPGA', 'verified in sim', 'verified in sim', 'runs on FPGA', 'verified in sim',
  ]);
});

test('the sidebar holds projects only, with no file names or legend', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`${tree} a`)).toHaveCount(6);
  await expect(page.locator(tree)).not.toContainText(/\.(sv|tsx|md|pdf)|more/);
});

test('header tabs are plain words', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('nav[aria-label="Main"] a')).toHaveText(['Home', 'Projects', 'About', 'Resume']);
});

test('uses the width of a laptop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 800 });
  await page.goto('/resume');
  expect((await page.locator('.ws').boundingBox())!.width).toBeGreaterThan(1300);
  expect((await page.locator('.viewer').boundingBox())!.width).toBeGreaterThan(900);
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
