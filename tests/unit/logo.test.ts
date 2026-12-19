import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('the header logo is the same mark as the browser-tab icon', () => {
  const paths = (svg: string) => [...svg.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => m[1]);
  expect(paths(read('src/components/Header.astro'))).toEqual(paths(read('public/favicon.svg')));
});
