import { expect, test } from '@playwright/test';

test('case study shows meta, links and sections', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  const pane = page.locator('.pane');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('5-Stage Pipelined RISC-V Core');
  for (const text of ['runs on FPGA', '2026.07', 'Solo']) await expect(pane.locator('.meta')).toContainText(text);
  await expect(pane.getByRole('link', { name: 'Repository' })).toHaveAttribute('href', 'https://github.com/rutamt/riscv-pipelined-core');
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
    ['rtlmake', 0], ['rtlmake/connector', 0], ['rtlmake/share-links', 0], ['rtlmake/github-backup', 0], ['rtlmake/admin', 0], ['simon-game', 2], ['uart-controller', 1],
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
  await expect(pane.locator('.lede')).toHaveText(/^RV32I subset processor/);
  await expect(pane.locator('.facts caption')).toHaveText('run summary');
  await expect(pane.locator('.facts th')).toHaveText(['result', 'verification', 'toolchain']);
});

test('the outline links each section, and next leads on in tree order', async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 900 });
  await page.goto('/projects/riscv-pipelined-core');
  const outline = page.getByRole('navigation', { name: 'Outline' });
  await expect(outline.getByRole('link')).toHaveText(['Problem', 'Architecture', 'Solution', 'Results']);
  await expect(outline.getByRole('link', { name: 'Results' })).toHaveAttribute('href', '#results');
  await expect(page.locator('.next-link')).toHaveAttribute('href', '/projects/simon-game');
  await page.goto('/projects/alu-8bit');
  await expect(page.locator('.next-link')).toHaveAttribute('href', '/projects/rtlmake');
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
  await expect(frame.locator('.code-head span')).toHaveText('control_unit.v');
  await expect(frame.getByRole('link', { name: 'Source' }))
    .toHaveAttribute('href', 'https://github.com/rutamt/riscv-pipelined-core/blob/main/rtl/control_unit.v');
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

test('case-study images open in a zoomable viewer, and videos and the headshot do not', async ({ page }) => {
  await page.goto('/projects/simon-game');
  await expect(page.locator('figure video')).toHaveCount(1);
  await expect(page.locator('figure:has(video) [data-zoom]')).toHaveCount(0);

  await page.locator('[data-zoom]').first().click();
  const viewer = page.getByRole('dialog', { name: 'Image viewer' });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator('.viewer-file')).toHaveText('architecture.png');
  await expect(viewer.locator('.viewer-caption')).toContainText('Block diagram of the game.');
  await expect(viewer.getByRole('img')).toHaveAttribute('alt', /Simon game block diagram/);

  const zoom = viewer.locator('.viewer-zoom');
  const fitted = await zoom.textContent();
  // zoom steps land on fixed levels, whatever size the image fits at
  const levels = /^(10|13|25|33|50|67|75|100|125|150|200|300|400|600|800)%$/;
  await viewer.getByRole('button', { name: 'Zoom in' }).click();
  await expect(zoom).toHaveText(levels);
  await viewer.getByRole('button', { name: 'Zoom in' }).click();
  await expect(zoom).toHaveText(levels);
  await viewer.getByRole('button', { name: 'Actual size' }).click();
  await expect(zoom).toHaveText('100%');
  await viewer.getByRole('button', { name: 'Zoom fit' }).click();
  await expect(zoom).toHaveText(fitted!);
  await page.keyboard.press('+');
  await expect(zoom).not.toHaveText(fitted!);

  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(page.locator('[data-zoom]').first()).toBeFocused();

  await page.goto('/');
  await expect(page.locator('.headshot [data-zoom]')).toHaveCount(0);
});

test('case-study videos get the waveform player, with keyboard seeking', async ({ page }) => {
  await page.goto('/projects/rtlmake');
  const player = page.getByRole('group', { name: 'Video player' });
  const video = player.locator('video');
  await expect(video).not.toHaveAttribute('controls', /.*/);
  for (const name of ['Restart', 'Run', 'Playback speed, 1 times', 'Full screen']) {
    await expect(player.getByRole('button', { name, exact: true })).toBeVisible();
  }

  const seek = player.getByRole('slider', { name: 'Seek' });
  await expect(seek).toHaveAttribute('aria-valuemax', /^\d+\.\d$/);
  await seek.focus();
  await page.keyboard.press('ArrowRight');
  await expect(seek).toHaveAttribute('aria-valuenow', '1.0');
  await expect(player.locator('.player-now')).toHaveText('1.00 s');
  await page.keyboard.press('Home');
  await expect(seek).toHaveAttribute('aria-valuenow', '0.0');

  // after pressing Run, Space and the arrows work without focusing the seek bar
  await player.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(video).toHaveJSProperty('paused', false);
  await page.keyboard.press('Space');
  await expect(video).toHaveJSProperty('paused', true);
  await video.evaluate((v: HTMLVideoElement) => { v.currentTime = 0; });
  await page.keyboard.press('ArrowRight');
  await expect(seek).toHaveAttribute('aria-valuenow', '2.0');
  await page.keyboard.press('Shift+ArrowRight');
  await expect(seek).toHaveAttribute('aria-valuenow', '7.0');
  await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(seek).toHaveAttribute('aria-valuenow', '0.0');

  await player.getByRole('button', { name: 'Playback speed, 1 times' }).click();
  await expect(player.getByRole('button', { name: 'Playback speed, 2 times' })).toBeVisible();
  expect(await video.evaluate((v: HTMLVideoElement) => v.playbackRate)).toBe(2);
});

test('an add-on and its parent link to each other, and lists leave the add-on out', async ({ page }) => {
  await page.goto('/projects/rtlmake');
  await page.locator('.pane').getByRole('link', { name: 'Share links' }).click();
  await expect(page).toHaveURL(/\/projects\/rtlmake\/share-links$/);
  await expect(page.locator('h1')).toHaveText('RTLMake share links');
  await expect(page.locator('.pane').getByRole('link', { name: 'Part of RTLMake' })).toHaveAttribute('href', '/projects/rtlmake');
  await page.goto('/projects');
  await expect(page.locator('.proj a[href^="/projects/rtlmake/"]')).toHaveCount(0);
});
