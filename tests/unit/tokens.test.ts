import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const vars = (block: string) => [...block.matchAll(/(--[a-z-]+):\s*([^;]+);/g)].map((m) => `${m[1]}:${m[2]}`).sort();

test('the print colors are the light theme, so paper never gets dark colors', () => {
  const light = css.match(/\[data-theme='light'\] \{([^}]*)\}/)![1];
  const print = css.match(/@media print \{[^{]*\{([^}]*)\}/)![1];
  expect(vars(print)).toEqual(vars(light));
});
