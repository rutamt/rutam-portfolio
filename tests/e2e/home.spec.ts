import { expect, test, type Page } from '@playwright/test';

const treeLink = (slug: string) => `nav.side-tree a[data-slug="${slug}"]`;

test('answers who, what and contact', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rutam Tasgaonkar');
  await expect(page.getByText('RTL design & EDA tooling').first()).toBeVisible();
  // one set of contact icons, in the footer
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveCount(1);
  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/rutamt');
  await expect(footer.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', /linkedin\.com\/in\/rutam-tasgaonkar/);
  await expect(footer.getByRole('link', { name: 'tasgaonkar.rutam@gmail.com' })).toHaveAttribute('href', 'mailto:tasgaonkar.rutam@gmail.com');
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Rutam Tasgaonkar`);
});

const rows = (page: Page) => page.locator('#readme .runs tbody tr');

test('features three projects with proof', async ({ page }) => {
  await page.goto('/');
  await expect(rows(page).locator('td:first-child a')).toHaveText(['RTLMake', '5-Stage Pipelined RISC-V Core', 'FPGA Simon Game']);
  await expect(rows(page).locator('.proof')).toHaveText(['1,000+ visitors since Oct 2026', '9 testbenches pass; works on real FPGA', 'Playable on real FPGA; Very addictive!']);
  await expect(page.locator('#readme .runs').getByRole('link', { name: /^All \d+ projects$/ })).toHaveCount(0);
});

test('experience names what was built, not what was planned', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.exp > li').first()).toContainText('16-state Moore FSM');
  await expect(page.locator('.exp > li').first()).not.toContainText('Architected');
});

test('the hero leads with projects, not the resume', async ({ page }) => {
  await page.goto('/');
  const cta = page.locator('#readme .cta a');
  await expect(cta).toHaveText(['See all projects']);
  await expect(cta).toHaveAttribute('href', '/projects');
  await expect(page.locator('#readme .facts')).toHaveCount(0);
  await expect(page.locator('#readme .bio')).toContainText('15-engineer electrical subteam');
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

test('on a phone the featured projects are in the first screen, and the file list closes the window', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const first = (await page.locator('#readme .runs tbody tr').first().boundingBox())!;
  expect(first.y + first.height).toBeLessThanOrEqual(844);
  const tree = (await page.locator('nav.side-tree').boundingBox())!;
  const pane = (await page.locator('.pane').boundingBox())!;
  expect(tree.y).toBeGreaterThan(pane.y);
  await expect(page.locator('#readme .contact')).toHaveCount(0);
});

test('experience lists what was done, and Education and Outside class sit by Skills', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.exp > li')).toHaveCount(3);
  await expect(page.locator('.exp > li').first().locator('.pts li')).toHaveCount(4);
  const side = page.locator('section', { has: page.getByRole('heading', { name: 'Skills' }) });
  await expect(side.getByRole('heading')).toHaveText(['Skills', 'Education', 'Outside class']);
  await expect(side).toContainText('Purdue University');
  await expect(side).toContainText('Richmond, VA');
});

test('the headshot follows the theme: one photo is shown, and it has loaded', async ({ page }) => {
  await page.goto('/');
  const photo = (theme: 'dark' | 'light') => page.locator(`.headshot img.${theme === 'dark' ? 'dark' : 'light'}`);
  for (const theme of ['dark', 'light'] as const) {
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    const other = theme === 'dark' ? 'light' : 'dark';
    await expect(photo(theme)).toBeVisible();
    await expect(photo(other)).toBeHidden();
    await expect(page.locator('.headshot .title')).toHaveText('headshot.jpg');
    await expect.poll(() => photo(theme).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(800);
  }
});

test('the headshot cannot be dragged, clicked or saved from a menu', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('.headshot img:visible');
  await expect(img).toHaveAttribute('draggable', 'false');
  await expect(img).toHaveCSS('pointer-events', 'none');
  await expect(page.locator('.headshot')).toHaveCSS('user-select', 'none');
  expect(await page.locator('.headshot').evaluate((figure) => {
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    figure.dispatchEvent(event);
    return event.defaultPrevented;
  })).toBe(true);
  // a click lands on the frame behind it, not on the image
  const box = (await img.boundingBox())!;
  const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)!.tagName, [box.x + box.width / 2, box.y + box.height / 2]);
  expect(hit).not.toBe('IMG');
});
