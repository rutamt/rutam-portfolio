import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const resume = '/resume/Rutam_Tasgaonkar_Resume.pdf';

test('the resume PDF is served, and the site shows no private details', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('body')).not.toContainText(/GPA|3\.76|2029/);
  const response = await request.get(resume);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('pdf');
});

test('unknown paths show the 404 page', async ({ page }) => {
  await page.goto('/does-not-exist');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('File not found');
  // the failed synthesis log names the missing address as the missing module
  await expect(page.getByRole('log', { name: 'Synthesis log' })).toContainText("module '/does-not-exist' not found");
  await expect(page.locator('.pane').getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await expect(page.locator('.pane').getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects');
});

test('search engines get a sitemap and robots file', async ({ request }) => {
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  expect(await (await request.get('/robots.txt')).text()).toMatch(/Sitemap: https:\/\/\S+\/sitemap-index\.xml/);
  for (const icon of ['/favicon.svg', '/favicon.ico', '/favicon-96.png', '/apple-touch-icon.png']) {
    expect((await request.get(icon)).status(), icon).toBe(200);
  }
});

test('the old About page is gone, and its address redirects home', async ({ page }) => {
  expect(readFileSync('public/_redirects', 'utf8')).toMatch(/^\/about \/ 301$/m);
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveText(['Home', 'Projects', 'Resume']);
});
