import { expect, test } from '@playwright/test';

const tree = 'nav.side-tree';

test('lists projects as files, in tree order', async ({ page }) => {
  await page.goto('/');
  // three share a date: ties go by title, A to Z
  await expect(page.locator(`${tree} a[data-slug]`)).toHaveText([
    'rtlmake.tsx', 'riscv_core.sv', 'uart.sv', 'alu_8bit.sv', 'fpga_calculator.sv', 'binary_to_bcd.sv',
  ]);
  await expect(page.locator(`${tree} a`)).toHaveCount(7);
});

test('pages are labelled with their file path', async ({ page }) => {
  for (const [path, crumb] of [
    ['/', 'about / readme.md'],
    ['/projects', 'projects/'],
    ['/projects/uart-controller', 'projects / uart.sv'],
    ['/about', 'about.md'],
    ['/resume', 'resume.pdf'],
  ]) {
    await page.goto(path);
    await expect(page.locator('.crumb:visible')).toHaveText(crumb);
  }
});

test('the header is a logo and plain links', async ({ page }) => {
  await page.goto('/about');
  const header = page.locator('header');
  await expect(header.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveText(['Home', 'Projects', 'About', 'Resume']);
  const logo = header.getByRole('link', { name: 'Rutam Tasgaonkar, home' });
  await expect(logo.locator('svg')).toBeVisible();
  await logo.click();
  await expect(page).toHaveURL(/\/$/);
});

test('status words are never colored', async ({ page }) => {
  for (const path of ['/', '/projects', '/projects/rtlmake']) {
    await page.goto(path);
    const colors = await page.locator('.status').evaluateAll((els) => els.map((el) => getComputedStyle(el).color));
    const muted = await page.locator('.status').first().evaluate((el) => {
      const probe = el.appendChild(document.createElement('i'));
      probe.style.color = 'var(--muted)';
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    });
    expect(new Set(colors)).toEqual(new Set([muted]));
  }
});

test('about/readme.md sits above projects/ and is the home pane', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`${tree} .group:visible`)).toHaveText(['about/', 'projects/']);
  const readme = page.locator(tree).getByRole('link', { name: 'readme.md' });
  await expect(page.locator(`${tree} a`).first()).toHaveText('readme.md');
  await expect(readme).toHaveAttribute('aria-current', 'page');

  await page.locator(`${tree} a[data-slug="rtlmake"]`).click();
  await expect(readme).not.toHaveAttribute('aria-current');
  await readme.click();
  await expect(page.locator('h1')).toBeVisible();
  await expect(readme).toHaveAttribute('aria-current', 'page');
  expect(await page.evaluate(() => location.hash)).toBe('');
});

test('readme.md leads home from other pages', async ({ page }) => {
  await page.goto('/projects/uart-controller');
  await page.locator(tree).getByRole('link', { name: 'readme.md' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('the sidebar scrolls away with the page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/projects/riscv-pipelined-core');
  const link = page.locator(`${tree} a[data-slug="rtlmake"]`);
  const before = (await link.boundingBox())!.y;
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(400);
  expect((await link.boundingBox())!.y).toBeLessThan(before - 400);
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

test('the home page fades in; other pages do not', async ({ page }) => {
  const animation = () => page.locator('.side-tree a').first().evaluate((a) => getComputedStyle(a).animationName);
  await page.goto('/');
  expect(await animation()).toBe('fade-in');
  await page.goto('/about');
  expect(await animation()).toBe('none');
});
