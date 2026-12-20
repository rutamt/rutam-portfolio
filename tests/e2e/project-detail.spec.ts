import { expect, test } from '@playwright/test';

test('case study shows meta, links and sections', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  const pane = page.locator('.pane');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('5-Stage Pipelined RISC-V Core');
  for (const text of ['runs on FPGA', '2026.07', 'Solo']) await expect(pane.locator('.meta')).toContainText(text);
  await expect(pane.getByRole('link', { name: 'Repository' })).toHaveAttribute('href', 'https://github.com/rutamt/basic-riscv-processor');
  for (const name of ['Problem', 'Architecture', 'Solution', 'Results']) {
    await expect(pane.getByRole('heading', { level: 2, name })).toBeVisible();
  }
  await expect(page.locator('nav.side-tree a[data-slug="riscv-pipelined-core"]')).toHaveAttribute('aria-current', 'page');
  await expect(pane.getByRole('link', { name: 'All projects' })).toHaveAttribute('href', '/projects');
  await expect(page).toHaveTitle('5-Stage Pipelined RISC-V Core, Rutam Tasgaonkar');
});

test('missing optional fields leave no empty slots', async ({ page }) => {
  await page.goto('/projects/rtlmake');
  const pane = page.locator('.pane');
  await expect(pane.getByRole('link', { name: 'Live site' })).toHaveAttribute('href', 'https://rtlmake.com');
  await expect(pane.getByRole('link', { name: 'Repository' })).toHaveCount(0);
  await expect(pane.locator('a[href=""]')).toHaveCount(0);
});

test('case studies open on Problem, and diagrams credit RTLMake', async ({ page }) => {
  for (const [slug, credits] of [
    ['alu-8bit', 1], ['binary-to-bcd', 0], ['fpga-calculator', 0], ['riscv-pipelined-core', 1],
    ['rtlmake', 0], ['simon-game', 2], ['uart-controller', 1],
  ] as const) {
    await page.goto(`/projects/${slug}`);
    await expect(page.locator('.prose > :first-child')).toHaveText('Problem');
    await expect(page.locator('.pane figure:not(:has(figcaption))')).toHaveCount(0);
    await expect(page.locator('.pane :is(img, video):not(figure *)')).toHaveCount(0);
    await expect(page.locator('figcaption a[href="https://rtlmake.com"]')).toHaveCount(credits);
  }
});

test('code colors follow the theme', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  const token = page.locator('pre.astro-code span span').first();
  const color = async (theme: string) => {
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    return token.evaluate((el) => getComputedStyle(el).color);
  };
  expect(await color('light')).not.toBe(await color('dark'));
});
