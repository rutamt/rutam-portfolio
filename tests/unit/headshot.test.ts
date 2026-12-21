import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { findHeadshot } from '../../src/lib/headshot';

test('there is no headshot until a photo is added, then its file name is used', () => {
  const dir = mkdtempSync(join(tmpdir(), 'headshot-'));
  try {
    expect(findHeadshot(dir)).toBeUndefined();
    writeFileSync(join(dir, 'headshot.png'), '');
    expect(findHeadshot(dir)).toBe('headshot.png');
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('the real public folder has no headshot checked in yet, or it is a known name', () => {
  const found = findHeadshot();
  expect(found === undefined || /^headshot\.(jpe?g|png|webp)$/.test(found)).toBe(true);
});
