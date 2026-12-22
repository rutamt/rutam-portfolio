import { expect, test } from 'vitest';
import { parseCodeMeta, parseLineRanges } from '../../src/lib/code-frame';

test('reads title and source from fence meta', () => {
  expect(parseCodeMeta('title="alu.v" source="https://github.com/rutamt/x/blob/main/alu.v"'))
    .toEqual({ title: 'alu.v', source: 'https://github.com/rutamt/x/blob/main/alu.v' });
});
test('empty or unrelated meta gives nothing, so the block renders plain', () => {
  expect(parseCodeMeta('')).toEqual({});
  expect(parseCodeMeta('{1,3} showLineNumbers')).toEqual({});
});

test('reads highlight and caption from fence meta', () => {
  expect(parseCodeMeta('title="a.v" highlight="3-4,9" caption="The key step."'))
    .toEqual({ title: 'a.v', highlight: '3-4,9', caption: 'The key step.' });
});
test('line ranges expand, and junk is ignored', () => {
  expect(parseLineRanges('3-5,9')).toEqual([3, 4, 5, 9]);
  expect(parseLineRanges(' 2 , 7-7 ')).toEqual([2, 7]);
  expect(parseLineRanges('x,-3,4-')).toEqual([]);
});
