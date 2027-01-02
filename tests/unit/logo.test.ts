import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const paths = (svg: string) => [...svg.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => m[1]);

// a clock edge standing in for the "r", then a straight-edged "t"
const mark = ['M4 24H9.5V10H15.5', 'M21.5 5.5V24H27.5M18.5 10H27.5'];

test('the header logo and the browser-tab icon are the clock-edge mark', () => {
  expect(paths(read('public/favicon.svg'))).toEqual(mark);
  expect(paths(read('src/components/Header.astro'))).toEqual(mark);
});

// XML forbids "--" inside a comment; strict SVG renderers then reject the whole file
test('the favicon has no double hyphen inside a comment', () => {
  const comments = [...read('public/favicon.svg').matchAll(/<!--([\s\S]*?)-->/g)];
  expect(comments.filter(([, body]) => body.includes('--'))).toEqual([]);
});
