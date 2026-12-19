import { expect, test } from '@playwright/test';

const resume = '/resume/Rutam_Tasgaonkar_Resume.pdf';

test('about page offers the resume and no private details', async ({ page, request }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'View resume' })).toHaveAttribute('href', '/resume');
  await expect(page.locator('.pane')).toContainText('Purdue University');
  await expect(page.locator('body')).not.toContainText(/GPA|3\.76|2029/);
  const response = await request.get(resume);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('pdf');
});

test('unknown paths show the 404 page', async ({ page }) => {
  await page.goto('/does-not-exist');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('File not found');
  await expect(page.locator('.pane').getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await expect(page.locator('.pane').getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects');
});

test('search engines get a sitemap and robots file', async ({ request }) => {
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  expect(await (await request.get('/robots.txt')).text()).toMatch(/Sitemap: https:\/\/\S+\/sitemap-index\.xml/);
  expect((await request.get('/favicon.svg')).status()).toBe(200);
});
