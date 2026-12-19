import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// The preview server ignores _headers, so only this catches Cloudflare blocking the viewer.
test('the site may frame its own resume, and nobody else may', () => {
  const headers = readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8');
  expect(headers).toContain('X-Frame-Options: SAMEORIGIN');
  expect(headers).not.toContain('DENY');
});
