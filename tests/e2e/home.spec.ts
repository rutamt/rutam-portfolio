import { expect, test } from '@playwright/test';

const treeLink = (slug: string) => `nav.side-tree a[data-slug="${slug}"]`;

test('answers who, what and contact', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rutam Tasgaonkar');
  await expect(page.getByText('RTL design & EDA tooling').first()).toBeVisible();
  const readme = page.locator('#readme');
  await expect(readme.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/rutamt');
  await expect(readme.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', /linkedin\.com\/in\/rutam-tasgaonkar/);
  await expect(readme.getByRole('link', { name: 'tasgaonkar.rutam@gmail.com' })).toHaveAttribute('href', 'mailto:tasgaonkar.rutam@gmail.com');
});

test('features three projects with proof', async ({ page }) => {
  await page.goto('/');
  const items = page.locator('#readme .feat > li');
  await expect(items.locator('a')).toHaveText(['RTLMake', 'FPGA Simon Game', '5-Stage Pipelined RISC-V Core']);
  await expect(items).toContainText(['1,000+ visitors', '16-state FSM, runs on a Basys 3', '5-stage pipeline on a Basys 3']);
});

test('tree opens a preview and the crumb returns', async ({ page }) => {
  await page.goto('/');
  await page.locator(treeLink('riscv-pipelined-core')).click();
  await expect(page).toHaveURL(/\/#riscv-pipelined-core$/);
  await expect(page.getByRole('heading', { name: '5-Stage Pipelined RISC-V Core' })).toBeFocused();
  await expect(page.getByRole('link', { name: 'Read the case study' })).toHaveAttribute('href', '/projects/riscv-pipelined-core');
  await expect(page.locator('h1')).toBeHidden();
  await expect(page.locator(treeLink('riscv-pipelined-core'))).toHaveAttribute('aria-current', 'true');
  await page.getByRole('button', { name: 'readme.md' }).click();
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.evaluate(() => location.hash)).toBe('');
  await expect(page.locator(treeLink('riscv-pipelined-core'))).not.toHaveAttribute('aria-current');
});

test('a hash opens its preview; an unknown one does not', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (e) => errors.push(e));
  await page.goto('/#uart-controller');
  await expect(page.getByRole('heading', { name: 'UART Controller' })).toBeVisible();
  await page.goto('about:blank');
  await page.goto('/#nope');
  await expect(page.locator('h1')).toBeVisible();
  expect(errors).toEqual([]);
});

test('editing the hash in place follows it', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => (location.hash = 'rtlmake'));
  await expect(page.getByRole('heading', { name: 'RTLMake' })).toBeVisible();
});

test('without JavaScript the tree navigates', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator(treeLink('uart-controller')).click();
  await expect(page).toHaveURL(/\/projects\/uart-controller$/);
  await context.close();
});

test('publishes no GPA or graduation year, and lists experience', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).not.toContainText(/GPA|3\.76|2029/);
  const exp = page.locator('section', { has: page.getByRole('heading', { name: 'Experience' }) });
  for (const role of ['SoC Design Engineer', 'Electrical Subteam Lead', 'Programmer']) {
    await expect(exp).toContainText(role);
  }
});

test('loading a preview URL does not steal focus', async ({ page }) => {
  await page.goto('/#uart-controller');
  await expect(page.getByRole('heading', { name: 'UART Controller' })).not.toBeFocused();
});

test('Back and Forward move between the readme and a preview', async ({ page }) => {
  await page.goto('/about');
  await page.goto('/');
  await page.locator(treeLink('rtlmake')).click();
  await expect(page.getByRole('heading', { name: 'RTLMake' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('h1')).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'RTLMake' })).toBeVisible();
});

test('every project in the tree opens a preview, featured or not', async ({ page }) => {
  await page.goto('/');
  for (const [slug, title] of [
    ['rtlmake', 'RTLMake'], ['riscv-pipelined-core', '5-Stage Pipelined RISC-V Core'], ['uart-controller', 'UART Controller'],
    ['alu-8bit', '8-Bit ALU'], ['fpga-calculator', 'Basys 3 FPGA Calculator'], ['binary-to-bcd', 'Binary-to-BCD Converter'],
  ]) {
    await page.locator(treeLink(slug)).click();
    await expect(page).toHaveURL(new RegExp(`/#${slug}$`));
    await expect(page.getByRole('heading', { name: title })).toBeFocused();
    await expect(page.getByRole('link', { name: 'Read the case study' })).toHaveAttribute('href', `/projects/${slug}`);
  }
});
