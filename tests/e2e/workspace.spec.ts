import { expect, test } from '@playwright/test';

const tree = 'nav.side-tree';

test('lists projects as files, in tree order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`${tree} a[data-slug]`)).toHaveText([
    'rtlmake.tsx', 'riscv_core.v', 'simon_game.sv', 'uart.v', 'binary_to_bcd.v', 'fpga_calculator.v', 'alu_8bit.v',
  ]);
  await expect(page.locator(`${tree} a`)).toHaveCount(9);
});

test('pages are labelled with their file path', async ({ page }) => {
  for (const [path, crumb] of [
    ['/', 'about / readme.md'],
    ['/projects', 'projects/'],
    ['/projects/uart-controller', 'projects / uart.v'],
    ['/about', 'about.md'],
    ['/resume', 'about / resume.pdf'],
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
  await expect(page).toHaveURL(/\/$/);
  await expect(readme).toHaveAttribute('aria-current', 'page');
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

test('about/ holds the resume, which opens the viewer', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`${tree} ul`).first().getByRole('link')).toHaveText(['readme.md', 'resume.pdf']);
  const resume = page.locator(tree).getByRole('link', { name: 'resume.pdf' });
  await resume.click();
  await expect(page).toHaveURL(/\/resume$/);
  await expect(resume).toHaveAttribute('aria-current', 'page');
});

test('links that leave the site open a new tab; links within it do not', async ({ page }) => {
  const slugs = ['alu-8bit', 'binary-to-bcd', 'fpga-calculator', 'riscv-pipelined-core', 'rtlmake', 'simon-game', 'uart-controller'];
  for (const path of ['/', '/projects', '/about', '/resume', ...slugs.map((s) => `/projects/${s}`)]) {
    await page.goto(path);
    const wrong = await page.locator('a[href]').evaluateAll((links) =>
      links
        .filter((a) => {
          const href = a.getAttribute('href')!;
          const leaves = /^(https?:|mailto:)/.test(href) || (href.endsWith('.pdf') && !a.hasAttribute('download'));
          return leaves !== (a.getAttribute('target') === '_blank');
        })
        .map((a) => a.getAttribute('href')),
    );
    expect(wrong, path).toEqual([]);
  }
});

test('the pane has a file tab, and home has a status bar', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.pane .tabs .tab[aria-current]')).toHaveText('readme.md · project summary');
  await expect(page.locator('.pane .statusbar span')).toHaveText(['Part: Basys 3 (Artix-7)', '7 projects', 'West Lafayette, IN']);
  await page.goto('/projects/riscv-pipelined-core');
  await expect(page.locator('.pane .tabs .tab[aria-current]')).toHaveText('riscv_core.v');
  await expect(page.locator('.pane .statusbar span')).toHaveText(['riscv_core.v', 'runs on FPGA']);
  await page.goto('/about');
  await expect(page.locator('.pane .statusbar')).toHaveCount(0);
});

test('the tree is headed sources and marks each project with its status dot', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator(`${tree} .tree-head`)).toHaveText('sources');
  await expect(page.locator(`${tree} a[data-slug="rtlmake"] .dot.live`)).toHaveCount(1);
  await expect(page.locator(`${tree} a[data-slug] .dot`)).toHaveCount(7);
});

test('opened projects stay as tabs, colored like their status dot, and can be closed', async ({ page }) => {
  await page.goto('/');
  await page.locator(`${tree} a[data-slug="simon-game"]`).click();
  const tabs = page.locator('.pane .tabs .tab');
  await expect(tabs).toHaveText(['readme.md', 'simon_game.sv']);
  const item = page.locator('.pane .tab-item.current');
  await expect(item).toHaveClass(/hardware/);
  const edge = await item.evaluate((e) => getComputedStyle(e).boxShadow);
  const dot = await page.locator(`${tree} a[data-slug="simon-game"] .dot`).evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(edge).toContain(dot);
  await page.locator(`${tree} a[data-slug="rtlmake"]`).click();
  await expect(tabs).toHaveText(['readme.md', 'simon_game.sv', 'rtlmake.tsx']);
  await page.getByRole('button', { name: 'Close simon_game.sv' }).click();
  await expect(tabs).toHaveText(['readme.md', 'rtlmake.tsx']);
  await page.getByRole('button', { name: 'Close rtlmake.tsx' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('the tree head lines up with the tab bar', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const head = (await page.locator(`${tree} .tree-head`).boundingBox())!;
  const bar = (await page.locator('.pane .tabs').boundingBox())!;
  expect(head.y + head.height).toBeCloseTo(bar.y + bar.height, 0);
});

test('the home window is not cut off on a laptop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 800 });
  await page.goto('/');
  const bottom = async (sel: string) => (await page.locator(sel).last().boundingBox())!;
  const row = await bottom('#readme .runs tbody tr');
  expect(row.y + row.height).toBeLessThanOrEqual(800);
  const status = await bottom('.pane .statusbar');
  expect(status.y + status.height).toBeLessThanOrEqual(800);
});

test('live and hardware dots use different colors in both themes', async ({ page }) => {
  await page.goto('/');
  for (const theme of ['dark', 'light']) {
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    const color = (slug: string) => page.locator(`${tree} a[data-slug="${slug}"] .dot`).evaluate((e) => getComputedStyle(e).backgroundColor);
    const clock = await page.locator(tree).evaluate((el) => {
      const probe = el.appendChild(document.createElement('i'));
      probe.style.color = 'var(--clock)';
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    });
    expect(await color('rtlmake')).toBe(clock);
    expect(await color('rtlmake')).not.toBe(await color('simon-game'));
  }
});

test('readme.md is always the first tab and cannot be closed', async ({ page }) => {
  await page.goto('/projects/uart-controller');
  const tabs = page.locator('.pane .tabs .tab');
  await expect(tabs).toHaveText(['readme.md', 'uart.v']);
  await expect(page.getByRole('button', { name: 'Close readme.md' })).toHaveCount(0);
  await tabs.first().click();
  await expect(page).toHaveURL(/\/$/);
});

test('keeps at most five tabs, dropping the oldest project', async ({ page }) => {
  await page.goto('/');
  for (const slug of ['simon-game', 'riscv-pipelined-core', 'binary-to-bcd', 'fpga-calculator', 'alu-8bit']) {
    await page.locator(`${tree} a[data-slug="${slug}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/projects/${slug}$`));
  }
  await expect(page.locator('.pane .tabs .tab')).toHaveText(['readme.md', 'riscv_core.v', 'binary_to_bcd.v', 'fpga_calculator.v', 'alu_8bit.v']);
});

test('on a phone the current tab is in view', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const slug of ['simon-game', 'riscv-pipelined-core', 'fpga-calculator', 'binary-to-bcd']) await page.goto(`/projects/${slug}`);
  const bar = (await page.locator('.pane .tabs').boundingBox())!;
  const cur = (await page.locator('.pane .tab-item.current').boundingBox())!;
  expect(cur.x + cur.width).toBeLessThanOrEqual(bar.x + bar.width + 1);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});
