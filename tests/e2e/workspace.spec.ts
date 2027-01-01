import { expect, test } from '@playwright/test';

const tree = 'nav.side-tree';

test('lists projects as files, in tree order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`${tree} a[data-slug]`)).toHaveText([
    'rtlmake.tsx', 'mcp_connector.tsx', 'share_links.tsx', 'github_backup.tsx', 'admin_panel.tsx', 'riscv_core.v', 'simon_game.sv', 'binary_to_bcd.v', 'fpga_calculator.v', 'uart.v', 'alu_8bit.v',
  ]);
  await expect(page.locator(`${tree} a`)).toHaveCount(13);
});

test('pages have no breadcrumb line', async ({ page }) => {
  for (const path of ['/', '/projects', '/projects/uart-controller', '/resume']) {
    await page.goto(path);
    await expect(page.locator('.crumb')).toHaveCount(0);
  }
});

test('the window title bar follows the visitor\'s OS', async ({ page }) => {
  // the test browser's default user agent claims to be Windows, so say Mac outright
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgentData', { get: () => ({ platform: 'macOS' }) });
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-os', 'mac');
  await expect(page.locator('.titlebar .lights')).toBeVisible();
  await expect(page.locator('.titlebar .caps')).toBeHidden();
});

test('on Windows the title bar has caption buttons instead of lights', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgentData', { get: () => ({ platform: 'Windows' }) });
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-os', 'win');
  await expect(page.locator('.titlebar .caps')).toBeVisible();
  await expect(page.locator('.titlebar .lights')).toBeHidden();
});

test('the header is a logo and plain links', async ({ page }) => {
  await page.goto('/projects');
  const header = page.locator('header');
  await expect(header.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveText(['Home', 'Projects', 'Resume']);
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
  await expect(page.locator(`${tree} details.tree`)).not.toHaveAttribute('open', '');
  const link = page.locator(`${tree} a[data-slug="rtlmake"]`);
  await expect(link).toBeHidden();
  await page.locator(`${tree} .tree > summary`).click();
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
  await page.goto('/resume');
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
  const slugs = ['alu-8bit', 'binary-to-bcd', 'fpga-calculator', 'riscv-pipelined-core', 'rtlmake', 'rtlmake/connector', 'rtlmake/share-links', 'rtlmake/github-backup', 'rtlmake/admin', 'simon-game', 'uart-controller'];
  for (const path of ['/', '/projects', '/resume', ...slugs.map((s) => `/projects/${s}`)]) {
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

test('the title bar names the open file, and home has a status bar', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.titlebar .title')).toHaveText('readme.md');
  await expect(page.locator('.pane .statusbar span')).toHaveText(['Part: Basys 3 (Artix-7)', '7 projects', 'West Lafayette, IN']);
  await page.goto('/projects/riscv-pipelined-core');
  await expect(page.locator('.titlebar .title')).toHaveText('riscv_core.v');
  await expect(page.locator('.pane .statusbar span')).toHaveText(['Ln 1, Col 1', 'UTF-8', 'Verilog']);
  await page.goto('/resume');
  await expect(page.locator('.pane .statusbar')).toHaveCount(0);
});

test('the tree lists file names without status dots', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator(`${tree} a[data-slug]`)).toHaveCount(11);
  await expect(page.locator(`${tree} .dot`)).toHaveCount(0);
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
  await page.goto('/projects');
  for (const theme of ['dark', 'light']) {
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    const color = (status: string) =>
      page.locator(`.pane .status.${status}`).first().evaluate((e) => getComputedStyle(e, '::before').backgroundColor);
    expect(await color('live')).not.toBe(await color('hardware'));
  }
});

test('the header shows the name everywhere except home, where the h1 already does', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.brand span')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Rutam Tasgaonkar, home' })).toBeVisible();
  await page.goto('/resume');
  await expect(page.locator('.brand span')).toHaveText('Rutam Tasgaonkar');
});

test('there are no file tabs', async ({ page }) => {
  await page.goto('/projects/uart-controller');
  await expect(page.locator('.tabs, .tab-item')).toHaveCount(0);
});

test('printing drops the editor chrome and uses the light colors', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
  await page.emulateMedia({ media: 'print' });
  for (const sel of ['.site-header', '.titlebar', 'nav.side-tree', '.statusbar', '.actions']) {
    await expect(page.locator(sel)).toBeHidden();
  }
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const ink = await page.evaluate(() => getComputedStyle(document.querySelector('h1')!).color);
  expect(ink).toBe('rgb(28, 35, 48)');
});

test('a phone has no status bar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/projects/riscv-pipelined-core']) {
    await page.goto(path);
    await expect(page.locator('.statusbar')).toBeHidden();
  }
});

test('add-on lists start open only on their parent and add-on pages, and toggle everywhere', async ({ page }) => {
  const child = page.locator(`${tree} a[data-slug="rtlmake/share-links"]`);
  const toggle = page.locator(`${tree} .add-ons summary`);
  for (const [path, open] of [['/', false], ['/resume', false], ['/projects', false], ['/projects/simon-game', false], ['/projects/rtlmake', true], ['/projects/rtlmake/admin', true]] as const) {
    await page.goto(path);
    // forget the last click, to see the page's own default
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(child, path).toBeVisible({ visible: open });
    await toggle.click();
    await expect(child, path).toBeVisible({ visible: !open });
  }
});

test('an add-on list stays as the visitor left it on later pages', async ({ page }) => {
  const child = page.locator(`${tree} a[data-slug="rtlmake/share-links"]`);
  const toggle = page.locator(`${tree} .add-ons summary`);
  await page.goto('/');
  await toggle.click();
  await page.goto('/projects/simon-game');
  await expect(child).toBeVisible();
  await toggle.click();
  await page.goto('/projects/rtlmake');
  await expect(child).toBeHidden();
});
