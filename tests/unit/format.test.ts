import { expect, test } from 'vitest';
import { formatMonth, formatRange } from '../../src/lib/format';

test('formatMonth is YYYY.MM in UTC', () => {
  expect(formatMonth(new Date('2026-07-01'))).toBe('2026.07');
});

test('formatRange handles current and past positions', () => {
  expect(formatRange('2026-08', null)).toBe('2026.08 – now');
  expect(formatRange('2025-08', '2026-05')).toBe('2025.08 – 2026.05');
});
