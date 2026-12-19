import { expect, test, type Page } from '@playwright/test';

const pdf = '/resume/Rutam_Tasgaonkar_Resume.pdf';

// whether the browser can show a PDF inside a page decides which viewer is used
const inlinePdf = (page: Page, supported: boolean) =>
  page.addInitScript((value) => Object.defineProperty(navigator, 'pdfViewerEnabled', { get: () => value }), supported);

test('every resume link opens the viewer instead of downloading', async ({ page }) => {
  await page.goto('/about');
  const links = [
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'resume.pdf' }),
    page.getByRole('navigation', { name: 'Project files' }).getByRole('link', { name: 'resume.pdf' }),
    page.getByRole('link', { name: 'View resume' }),
  ];
  for (const link of links) {
    await expect(link).toHaveAttribute('href', '/resume');
    await expect(link).not.toHaveAttribute('download');
  }
  await links[0].click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Resume');
  await expect(links[0]).toHaveAttribute('aria-current', 'page');
  await expect(links[1]).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveAttribute('download', '');
  await expect(page.getByRole('link', { name: 'Open in a new tab' })).toHaveAttribute('href', pdf);
});

test('desktop uses the browser PDF viewer', async ({ page }) => {
  await inlinePdf(page, true);
  await page.goto('/resume');
  await expect(page.locator('iframe[title="Resume"]')).toHaveAttribute('src', new RegExp(`^${pdf}`));
});

test('browsers without one get the pages drawn in place', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (e) => errors.push(e));
  await inlinePdf(page, false);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/resume');
  const canvas = page.getByRole('img', { name: 'Resume, page 1 of 1' });
  await expect(canvas).toBeVisible();
  // something was actually painted
  expect(await canvas.evaluate((c: HTMLCanvasElement) => {
    const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
    return data.some((v, i) => i % 4 === 0 && v < 100 && data[i + 3] === 255);
  })).toBe(true);
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect(errors).toEqual([]);
});

test('without JavaScript the PDF links still work', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/resume');
  await expect(page.getByRole('link', { name: 'Open in a new tab' })).toBeVisible();
  await context.close();
});
