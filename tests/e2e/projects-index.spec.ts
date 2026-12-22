import { expect, test } from '@playwright/test';

const rows = 'ul.proj > li:not([hidden])';

test('lists all projects newest first', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projects');
  await expect(page.locator(rows)).toHaveCount(7);
  await expect(page.locator(rows).first().getByRole('heading')).toHaveText('RTLMake');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
});

test('filters by tag and records it in the URL', async ({ page }) => {
  await page.goto('/projects');
  const verilog = page.getByRole('button', { name: /^Verilog/ });
  await verilog.click();
  await expect(page.locator(rows)).toHaveCount(5);
  await expect(verilog).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/\?tag=verilog$/);
  await expect(page.locator('[data-count]')).toHaveText('5 projects');
  await page.getByRole('button', { name: /^All/ }).click();
  await expect(page.locator(rows)).toHaveCount(7);
  await expect(page).toHaveURL(/\/projects$/);
});

test('reads the tag from the URL, ignoring stale ones', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (e) => errors.push(e));
  await page.goto('/projects?tag=risc-v');
  await expect(page.locator(rows)).toHaveCount(1);
  await expect(page.locator('[data-count]')).toHaveText('1 project');
  await page.goto('/projects?tag=does-not-exist');
  await expect(page.locator(rows)).toHaveCount(7);
  await expect(page.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('without JavaScript shows every row and no filter', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/projects');
  await expect(page.locator(rows)).toHaveCount(7);
  await expect(page.locator('[data-filter]')).toBeHidden();
  await context.close();
});

test('a row never repeats its highlight in its summary', async ({ page }) => {
  await page.goto('/projects');
  for (const row of await page.locator('.proj > li').all()) {
    const highlight = (await row.locator('p b').innerText()).replace(/\.$/, '');
    const summary = (await row.locator('p').innerText()).slice(highlight.length + 1);
    expect(summary).not.toContain(highlight);
  }
});

test('offers a short list of tag filters', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.locator('[data-filter] button')).toHaveText([
    'All (7)', 'Verilog (5)', 'SystemVerilog (1)', 'FPGA (3)', 'RISC-V (1)', 'Verification (3)', 'EDA (1)',
  ]);
});

test('an old tag link that is no longer a filter shows everything', async ({ page }) => {
  await page.goto('/projects?tag=tcl');
  await expect(page.locator('[data-count]')).toHaveText('7 projects');
  await expect(page.locator('[data-filter] button[aria-pressed="true"]')).toHaveText('All (7)');
});

test('a click anywhere on a row opens the project, but its repository link stays separate', async ({ page }) => {
  await page.goto('/projects');
  const row = page.locator(rows).nth(1);
  const slug = (await row.getByRole('heading').getByRole('link').getAttribute('href'))!;
  const summary = (await row.locator('p').boundingBox())!;
  await page.mouse.click(summary.x + summary.width - 4, summary.y + 4);
  await expect(page).toHaveURL(new RegExp(`${slug}$`));
  await page.goBack();
  const repo = page.locator(rows).nth(1).getByRole('link', { name: /^Repository for/ });
  await expect(repo).toHaveAttribute('target', '_blank');
});
