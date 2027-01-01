import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const paths = ['/', '/resume', '/projects', '/projects/riscv-pipelined-core', '/projects/rtlmake', '/projects/rtlmake/connector', '/projects/rtlmake/share-links', '/projects/rtlmake/github-backup', '/projects/rtlmake/admin', '/projects/alu-8bit', '/projects/fpga-calculator', '/does-not-exist'];
const allSlugs = ['alu-8bit', 'binary-to-bcd', 'fpga-calculator', 'riscv-pipelined-core', 'rtlmake', 'simon-game', 'uart-controller'];

for (const theme of ['dark', 'light'] as const) {
  // every case study too: their code blocks have their own colors
  for (const path of [...new Set([...paths, ...allSlugs.map((s) => `/projects/${s}`)])]) {
    test(`${path} passes axe in ${theme}`, async ({ page }) => {
      // reduced motion so axe never samples a half-faded element
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      const bad = violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`);
      expect(bad).toEqual([]);
    });
  }
}

for (const path of paths) {
  test(`${path} fits 320px with one h1`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1:visible')).toHaveCount(1);
  });
}

test('reduced motion removes the load animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const names = await page.locator('.side-tree a').evaluateAll((links) => links.map((a) => getComputedStyle(a).animationName));
  expect(new Set(names)).toEqual(new Set(['none']));
});

test('the resume tab is fully on screen on a 375px phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Resume' })).toBeInViewport({ ratio: 1 });
});

test('experience dates share one right edge on desktop', async ({ page }) => {
  await page.goto('/');
  const edges = await page.locator('.exp .date').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().right)));
  expect(new Set(edges).size).toBe(1);
});

test('phones get a footer that does not scroll, no photo, and whole tables', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await expect(page.locator('.headshot')).toBeHidden();
  await expect(page.locator('footer .cmd')).toBeHidden();
  const tabs = page.locator('footer .panel-tabs .wrap');
  expect(await tabs.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  // the tabs that don't fit wrap below the one visible row
  await expect(tabs.getByText('Design Runs')).not.toBeInViewport();

  await page.goto('/projects/fpga-calculator');
  for (const table of await page.locator('.prose table').all()) {
    expect(await table.evaluate((el) => el.getBoundingClientRect().right <= window.innerWidth)).toBe(true);
  }
});
