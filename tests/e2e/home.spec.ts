import { expect, test, type Page } from '@playwright/test';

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

const rows = (page: Page) => page.locator('#readme .runs tbody tr');

test('features three projects with proof', async ({ page }) => {
  await page.goto('/');
  await expect(rows(page).locator('td:first-child a')).toHaveText(['5-Stage Pipelined RISC-V Core', 'RTLMake', 'FPGA Simon Game']);
  await expect(rows(page).locator('.proof')).toHaveText(['61 unit checks pass, 9 testbenches', '1,000+ visitors since Oct 2026', '10 testbenches, all passing']);
  await expect(page.locator('#readme .runs').getByRole('link', { name: 'All 7 projects' })).toHaveAttribute('href', '/projects');
});

test('experience names what was built, not what was planned', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.exp li').first()).toContainText('16-state Moore FSM');
  await expect(page.locator('.exp li').first()).not.toContainText('Architected');
});

test('the hero leads with projects, not the resume', async ({ page }) => {
  await page.goto('/');
  const cta = page.locator('#readme .cta a');
  await expect(cta).toHaveText(['See all projects']);
  await expect(cta).toHaveAttribute('href', '/projects');
  await expect(page.locator('#readme .facts caption')).toHaveText('whoami');
  await expect(page.locator('#readme .facts th')).toHaveText(['focus', 'school', 'languages', 'leads']);
  await expect(page.locator('#readme .facts td').last()).toContainText('15');
});

test('design runs stack on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  for (const proof of await rows(page).locator('.proof').all()) await expect(proof).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('a project in the tree or the featured list opens its page', async ({ page }) => {
  await page.goto('/');
  await page.locator(treeLink('uart-controller')).click();
  await expect(page).toHaveURL(/\/projects\/uart-controller$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('UART Controller');
  await page.goto('/');
  await page.locator('#readme .runs').getByRole('link', { name: 'RTLMake' }).click();
  await expect(page).toHaveURL(/\/projects\/rtlmake$/);
});

test('a featured row highlights and opens from anywhere on it', async ({ page }) => {
  await page.goto('/');
  const row = rows(page).first();
  const background = () => row.evaluate((tr) => getComputedStyle(tr).backgroundColor);
  await row.scrollIntoViewIfNeeded();
  const before = await background();
  const proof = (await row.locator('.proof').boundingBox())!;
  await page.mouse.move(proof.x + 2, proof.y + 2);
  await expect.poll(background).not.toBe(before);
  await page.mouse.click(proof.x + 2, proof.y + 2);
  await expect(page).toHaveURL(/\/projects\/riscv-pipelined-core$/);
});

test('the window fills the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 900 });
  await page.goto('/');
  const box = (await page.locator('.ws').boundingBox())!;
  expect(box.y + box.height).toBeGreaterThan(860);
  await expect(page.getByRole('heading', { name: 'Experience' })).not.toBeInViewport();
});

test('publishes no GPA or graduation year, and lists experience', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).not.toContainText(/GPA|3\.76|2029/);
  const exp = page.locator('section', { has: page.getByRole('heading', { name: 'Experience' }) });
  for (const role of ['SoC Design Engineer', 'Electrical Subteam Lead', 'Programmer']) {
    await expect(exp).toContainText(role);
  }
});

test('on a phone the featured projects come before the whoami table, and the file list closes the window', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const runs = (await page.locator('#readme .runs').boundingBox())!;
  const facts = (await page.locator('#readme .facts').boundingBox())!;
  expect(runs.y).toBeLessThan(facts.y);
  // the first featured project is in the first screen
  const first = (await page.locator('#readme .runs tbody tr').first().boundingBox())!;
  expect(first.y + first.height).toBeLessThanOrEqual(844);
  const tree = (await page.locator('nav.side-tree').boundingBox())!;
  const pane = (await page.locator('.pane').boundingBox())!;
  expect(tree.y).toBeGreaterThan(pane.y);
  // button and contact icons share a row
  const cta = (await page.locator('#readme .cta a').boundingBox())!;
  const icon = (await page.locator('#readme .contact a').first().boundingBox())!;
  expect(Math.abs(cta.y + cta.height / 2 - (icon.y + icon.height / 2))).toBeLessThan(cta.height);
});
