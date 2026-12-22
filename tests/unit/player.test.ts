import { expect, test } from 'vitest';
import { clockPath, formatTime, tickStep } from '../../src/lib/player';

test('formatTime shows seconds, then minutes past a minute', () => {
  expect(formatTime(0)).toBe('0.00 s');
  expect(formatTime(12.4)).toBe('12.40 s');
  expect(formatTime(62.4)).toBe('1:02.40');
  expect(formatTime(NaN)).toBe('0.00 s');
  expect(formatTime(-3)).toBe('0.00 s');
});

test('tickStep keeps ruler labels apart', () => {
  expect(tickStep(30, 600)).toBe(5); // 1 s = 20 px, so 5 s = 100 px is the first that fits
  expect(tickStep(10, 1000)).toBe(1);
  expect(tickStep(4, 1000)).toBe(0.5);
  expect(tickStep(0, 600)).toBe(1);
  expect(tickStep(10_000, 100)).toBe(300);
});

test('clockPath draws one high and one low half per cycle', () => {
  expect(clockPath(2)).toBe('M0 9V1H1V9H2V1H3V9H4');
});
