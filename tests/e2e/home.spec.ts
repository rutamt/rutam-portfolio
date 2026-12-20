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

test('a project in the tree or the featured list opens its page', async ({ page }) => {
  await page.goto('/');
  await page.locator(treeLink('uart-controller')).click();
  await expect(page).toHaveURL(/\/projects\/uart-controller$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('UART Controller');
  await page.goto('/');
  await page.locator('#readme .feat').getByRole('link', { name: 'RTLMake' }).click();
  await expect(page).toHaveURL(/\/projects\/rtlmake$/);
});

test('a featured row highlights and opens from anywhere on it', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('#readme .feat > li').first();
  const background = () => row.evaluate((li) => getComputedStyle(li).backgroundColor);
  const before = await background();
  const proof = (await row.locator('p').boundingBox())!;
  await page.mouse.move(proof.x + 2, proof.y + 2);
  await expect.poll(background).not.toBe(before);
  await page.mouse.click(proof.x + 2, proof.y + 2);
  await expect(page).toHaveURL(/\/projects\/rtlmake$/);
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
