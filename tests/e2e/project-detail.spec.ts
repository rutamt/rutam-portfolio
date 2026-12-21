import { expect, test } from '@playwright/test';

test('case study shows meta, links and sections', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  const pane = page.locator('.pane');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('5-Stage Pipelined RISC-V Core');
  for (const text of ['runs on FPGA', '2026.08', 'Solo']) await expect(pane.locator('.meta')).toContainText(text);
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

test('case study opens with its outcome: lede and run summary', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  const pane = page.locator('.pane');
  await expect(pane.locator('.lede')).toHaveText(/^Synthesizable RV32I subset core/);
  await expect(pane.locator('.facts caption')).toHaveText('run summary');
  await expect(pane.locator('.facts th')).toHaveText(['result', 'verification', 'toolchain']);
});

test('the outline links each section, and next leads on in tree order', async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 900 });
  await page.goto('/projects/riscv-pipelined-core');
  const outline = page.getByRole('navigation', { name: 'Outline' });
  await expect(outline.getByRole('link')).toHaveText(['Problem', 'Architecture', 'Solution', 'Results']);
  await expect(outline.getByRole('link', { name: 'Results' })).toHaveAttribute('href', '#results');
  await expect(page.locator('.next-link')).toHaveAttribute('href', '/projects/rtlmake');
  await page.goto('/projects/alu-8bit');
  await expect(page.locator('.next-link')).toHaveAttribute('href', '/projects/riscv-pipelined-core');
});

test('section headings are numbered without changing their names', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  await expect(page.getByRole('heading', { level: 2, name: 'Problem', exact: true })).toBeVisible();
  const marker = await page.locator('.prose h2').first().evaluate((h) => getComputedStyle(h, '::before').content);
  expect(marker).not.toBe('none');
});

test('code blocks show their file, a source link and line numbers', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  const frame = page.locator('.code-frame').first();
  await expect(frame.locator('.code-head span')).toHaveText('forwarding_unit.v');
  await expect(frame.getByRole('link', { name: 'Source' }))
    .toHaveAttribute('href', 'https://github.com/rutamt/basic-riscv-processor/blob/main/rtl/forwarding_unit.v');
  const n = await frame.locator('.line').first().evaluate((l) => getComputedStyle(l, '::before').content);
  expect(n).not.toBe('none');
});

test('a code block sits flush under its file-name header', async ({ page }) => {
  await page.goto('/projects/uart-controller');
  const head = (await page.locator('.code-head').first().boundingBox())!;
  const code = (await page.locator('.code-frame > pre').first().boundingBox())!;
  expect(code.y).toBeCloseTo(head.y + head.height, 0);
});

test('on a phone the outline is a collapsed list above the text', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/riscv-pipelined-core');
  const details = page.locator('details.outline-m');
  await expect(details).toBeVisible();
  await expect(details).not.toHaveAttribute('open');
  await details.locator('summary').click();
  await expect(details.getByRole('link')).toHaveText(['Problem', 'Architecture', 'Solution', 'Results']);
  await details.getByRole('link', { name: 'Results' }).click();
  await expect(page).toHaveURL(/#results$/);
  await expect(page.getByRole('navigation', { name: 'Outline' })).toBeHidden();
});

test('on a wide screen only the side outline shows', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/riscv-pipelined-core');
  await expect(page.locator('details.outline-m')).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Outline' })).toBeVisible();
});
