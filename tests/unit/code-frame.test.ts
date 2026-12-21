import { expect, test } from 'vitest';
import { parseCodeMeta } from '../../src/lib/code-frame';

test('reads title and source from fence meta', () => {
  expect(parseCodeMeta('title="alu.v" source="https://github.com/rutamt/x/blob/main/alu.v"'))
    .toEqual({ title: 'alu.v', source: 'https://github.com/rutamt/x/blob/main/alu.v' });
});
test('empty or unrelated meta gives nothing, so the block renders plain', () => {
  expect(parseCodeMeta('')).toEqual({});
  expect(parseCodeMeta('{1,3} showLineNumbers')).toEqual({});
});
