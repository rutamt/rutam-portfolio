import { describe, expect, test } from 'vitest';
import { activeTab, slugFromHash } from '../../src/lib/nav';

describe('activeTab', () => {
  test.each([
    ['/', 'top'],
    ['/projects', 'projects'],
    ['/projects/rtlmake', 'projects'],
    ['/about', 'about'],
    ['/about/', 'about'],
    ['/projects.html', 'projects'],
    ['/index.html', 'top'],
    ['/resume', 'resume'],
    ['/404', null],
  ])('%s → %s', (path, tab) => {
    expect(activeTab(path)).toBe(tab);
  });
});

test('slugFromHash only accepts known slugs', () => {
  expect(slugFromHash('#rtlmake', ['rtlmake'])).toBe('rtlmake');
  expect(slugFromHash('#x', ['rtlmake'])).toBeNull();
  expect(slugFromHash('', ['rtlmake'])).toBeNull();
});
