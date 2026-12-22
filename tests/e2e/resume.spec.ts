import { expect, test, type Page } from '@playwright/test';

const pdf = '/resume/Rutam_Tasgaonkar_Resume.pdf';

test('every resume link opens the viewer instead of downloading', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Resume' });
  await expect(link).toHaveAttribute('href', '/resume');
  await expect(link).not.toHaveAttribute('download');
  await link.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Resume');
  await expect(link).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Open in a new tab' })).toHaveAttribute('href', pdf);
  await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveCount(0);
});

const viewer = (page: Page) => page.getByRole('region', { name: 'Resume viewer' });
const zoom = (page: Page) => viewer(page).locator('.pdfv-zoomlevel');

test("the resume opens in the site's own viewer, painted, on desktop and phone", async ({ page }) => {
  for (const width of [1280, 375]) {
    const errors: Error[] = [];
    page.on('pageerror', (e) => errors.push(e));
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/resume');
    const canvas = viewer(page).locator('.page canvas').first();
    await expect(canvas).toBeVisible();
    await expect.poll(() => canvas.evaluate((c: HTMLCanvasElement) => {
      const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
      return data.some((v, i) => i % 4 === 0 && v < 100 && data[i + 3] === 255);
    })).toBe(true);
    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(viewer(page).locator('.pdfv-status')).toContainText('Letter, 8.5');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  }
});

test('the viewer shows the whole document, zooms, rotates and turns pages', async ({ page }) => {
  await page.goto('/resume');
  const v = viewer(page);
  await expect(v.locator('.page canvas').first()).toBeVisible();
  // the window is as tall as the pages: nothing is cut off, at any zoom
  const whole = () => v.locator('.pdfv-scroll').evaluate((s) => s.scrollHeight <= s.clientHeight + 1);
  await expect.poll(whole).toBe(true);
  // the zoom menu and rotate buttons are gone; their keys remain
  await expect(v.getByRole('combobox')).toHaveCount(0);
  await expect(v.getByRole('button', { name: /Rotate|Find in document/ })).toHaveCount(0);

  await v.locator('.pdfv-scroll').focus();
  await page.keyboard.press('0');
  const fitted = Number((await zoom(page).textContent())!.replace('%', ''));
  await v.getByRole('button', { name: 'Zoom in' }).click();
  await expect.poll(async () => Number((await zoom(page).textContent())!.replace('%', ''))).toBeGreaterThan(fitted);
  await expect.poll(whole).toBe(true);
  await v.getByRole('button', { name: 'Zoom out' }).click();
  await v.getByRole('button', { name: 'Zoom out' }).click();
  await expect.poll(async () => Number((await zoom(page).textContent())!.replace('%', ''))).toBeLessThan(fitted);

  const box = await v.locator('.page').first().boundingBox();
  await v.locator('.pdfv-scroll').focus();
  await page.keyboard.press('r');
  await expect.poll(async () => (await v.locator('.page').first().boundingBox())!.width).toBeGreaterThan(box!.width);
  await expect.poll(whole).toBe(true);
  await expect(v.getByRole('textbox', { name: 'Page' })).toHaveValue('1');
  await expect(v.getByRole('button', { name: 'Previous page' })).toBeDisabled();
});

test('the viewer finds text and keeps its links working', async ({ page }) => {
  await page.goto('/resume');
  const v = viewer(page);
  await expect(v.locator('.page canvas').first()).toBeVisible();
  await v.locator('.pdfv-scroll').focus();
  await page.keyboard.press('ControlOrMeta+f');
  const search = v.getByRole('searchbox', { name: 'Find in document' });
  await expect(search).toBeFocused();
  await search.fill('Verilog');
  await expect(v.locator('.pdfv-matches')).toHaveText(/of \d+ matches/);
  await expect(v.locator('.textLayer .highlight').first()).toBeVisible();
  await search.press('Escape');
  await expect(search).toBeHidden();
  // the PDF's own links, opening in a new tab like every link that leaves the site
  const link = v.locator('.annotationLayer a[href^="https://"]').first();
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
});

test('the viewer lists bookmarks and pages, downloads and prints', async ({ page }) => {
  await page.goto('/resume');
  const v = viewer(page);
  await expect(v.locator('.page canvas').first()).toBeVisible();
  await v.getByRole('button', { name: 'Pages and bookmarks' }).click();
  await expect(v.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  await v.getByRole('tab', { name: 'bookmarks' }).click();
  await expect(v.locator('.pdfv-outline button')).toContainText(['Education', 'Projects', 'Experience']);

  const [download] = await Promise.all([page.waitForEvent('download'), v.getByRole('button', { name: 'Download' }).click()]);
  expect(download.suggestedFilename()).toBe('Rutam_Tasgaonkar_Resume.pdf');

  // print renders the PDF's pages for paper; the stub stands in for the print dialog
  await page.evaluate(() => {
    window.print = () => {
      (window as unknown as { printed: number }).printed = document.querySelectorAll('.pdfv-print img').length;
      dispatchEvent(new Event('afterprint'));
    };
  });
  await v.getByRole('button', { name: 'Print' }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { printed?: number }).printed)).toBe(1);
  await expect(page.locator('.pdfv-print')).toHaveCount(0);
});

test('without JavaScript the PDF links still work', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/resume');
  await expect(page.getByRole('link', { name: 'Open in a new tab' })).toBeVisible();
  await context.close();
});

test('the resume sits high: the new-tab link sits beside the title', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/resume');
  const box = async (locator: ReturnType<Page['locator']>) => (await locator.boundingBox())!;
  const title = await box(page.locator('h1'));
  const newTab = await box(page.getByRole('link', { name: 'Open in a new tab' }));
  const viewer = await box(page.locator('.viewer'));
  expect(newTab.y).toBeLessThan(title.y + title.height);
  expect(newTab.x).toBeGreaterThan(title.x + title.width);
  expect(viewer.y).toBeLessThan(300);
});
