import { expect, test } from 'vitest';
import { MAX_ZOOM, MIN_ZOOM, clampZoom, fileSize, matchesLabel, nextZoom, paperSize, parsePage } from '../../src/lib/pdf';

test('zoom steps to the next level, even from a scale between levels', () => {
  expect(nextZoom(1, 1)).toBe(1.1);
  expect(nextZoom(1, -1)).toBe(0.9);
  expect(nextZoom(1.6, 1)).toBe(1.75);
  expect(nextZoom(1.6, -1)).toBe(1.5);
  expect(nextZoom(MAX_ZOOM, 1)).toBe(MAX_ZOOM);
  expect(nextZoom(MIN_ZOOM, -1)).toBe(MIN_ZOOM);
  expect(clampZoom(10)).toBe(MAX_ZOOM);
  expect(clampZoom(0.01)).toBe(MIN_ZOOM);
});

test('a typed page number lands in range, and nonsense puts the page back', () => {
  expect(parsePage('3', 5)).toBe(3);
  expect(parsePage(' 9 ', 5)).toBe(5);
  expect(parsePage('0', 5)).toBe(1);
  expect(parsePage('two', 5)).toBeNull();
  expect(parsePage('1.5', 5)).toBeNull();
  expect(parsePage('', 5)).toBeNull();
});

test('page sizes read as paper names', () => {
  expect(paperSize(612, 792)).toBe('Letter, 8.5 \u00d7 11 in');
  expect(paperSize(792, 612)).toBe('Letter, 11 \u00d7 8.5 in');
  expect(paperSize(595.28, 841.89)).toBe('A4, 210 \u00d7 297 mm');
  expect(paperSize(500, 700)).toBe('6.94 \u00d7 9.72 in');
});

test('file sizes and search results read as words', () => {
  expect(fileSize(106_000)).toBe('104 KB');
  expect(fileSize(1_468_006)).toBe('1.4 MB');
  expect(fileSize(0)).toBe('');
  expect(matchesLabel(0, 0)).toBe('No matches');
  expect(matchesLabel(1, 1)).toBe('1 match');
  expect(matchesLabel(2, 9)).toBe('2 of 9 matches');
});
