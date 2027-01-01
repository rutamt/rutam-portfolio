import { describe, expect, test } from 'vitest';
import {
  collectTags, featured, matchesTag, nextProject, parseTagParam, pickTags, sortByDateDesc, statusLabel,
  fileLanguage, statusesPresent, tagSlug, treeFileName, treeOrder, visible, type ProjectData, type ProjectLike, childrenOf, parentId, topLevel } from '../../src/lib/projects';

const project = (id: string, data: Partial<ProjectData> = {}): ProjectLike => ({
  id,
  data: {
    title: id, date: new Date('2026-01-01'), summary: 's', highlight: 'h', tags: ['Verilog'],
    role: 'Solo', status: 'simulation', featured: false, draft: false, ...data,
  },
});
const ids = (items: ProjectLike[]) => items.map((p) => p.id);

test('statusLabel uses the default, or the override', () => {
  expect(statusLabel({ status: 'hardware' })).toBe('runs on hardware');
  expect(statusLabel({ status: 'hardware', statusLabel: 'runs on FPGA' })).toBe('runs on FPGA');
  expect(statusLabel({ status: 'simulation' })).toBe('verified in sim');
  expect(statusLabel({ status: 'live' })).toBe('live');
  expect(statusLabel({ status: 'wip' })).toBe('in progress');
});

test('treeFileName picks .sv for SystemVerilog, .v otherwise, unless given a name', () => {
  expect(treeFileName('alu-8bit', undefined, ['Verilog', 'Datapath'])).toBe('alu_8bit.v');
  expect(treeFileName('simon-game', undefined, ['SystemVerilog', 'FPGA'])).toBe('simon_game.sv');
  expect(treeFileName('alu-8bit')).toBe('alu_8bit.v');
  expect(treeFileName('rtlmake', 'rtlmake.tsx', ['TypeScript'])).toBe('rtlmake.tsx');
});

test('pickTags keeps the wanted tags that exist, in the wanted order', () => {
  const all = collectTags([project('a', { tags: ['Verilog', 'Tcl', 'FPGA'] }), project('b', { tags: ['FPGA'] })]);
  expect(pickTags(all, ['FPGA', 'RISC-V', 'Verilog']).map((t) => [t.tag, t.count])).toEqual([['FPGA', 2], ['Verilog', 1]]);
});

test.each([
  ['RISC-V', 'risc-v'],
  ['SystemVerilog', 'systemverilog'],
  ['EDA Tools', 'eda-tools'],
  ['  C++ ', 'c-plus-plus'],
  ['TypeScript/React', 'typescript-react'],
])('tagSlug(%s) → %s', (tag, slug) => {
  expect(tagSlug(tag)).toBe(slug);
});

test('sortByDateDesc is newest first, ties by title, without mutating', () => {
  const input = [
    project('a', { date: new Date('2026-01-01') }),
    project('z', { date: new Date('2026-09-01'), title: 'Zed' }),
    project('m', { date: new Date('2026-07-01') }),
    project('b', { date: new Date('2026-09-01'), title: 'Alpha' }),
  ];
  expect(ids(sortByDateDesc(input))).toEqual(['b', 'z', 'm', 'a']);
  expect(ids(input)).toEqual(['a', 'z', 'm', 'b']);
});

test('visible drops drafts only in production', () => {
  const items = [project('a'), project('d', { draft: true })];
  expect(ids(visible(items, false))).toEqual(['a', 'd']);
  expect(ids(visible(items, true))).toEqual(['a']);
});

describe('featured and tree order', () => {
  const items = [
    project('A', { featured: true, date: new Date('2026-05-01') }),
    project('B', { date: new Date('2026-09-01') }),
    project('C', { featured: true, date: new Date('2026-09-01') }),
  ];
  test('featured is newest first', () => expect(ids(featured(items))).toEqual(['C', 'A']));
  test('tree lists featured before the rest', () => expect(ids(treeOrder(items))).toEqual(['C', 'A', 'B']));
  test('rank puts featured projects in a chosen order, unranked after', () => {
    const ranked = [
      project('A', { featured: true, date: new Date('2026-09-01') }),
      project('B', { featured: true, rank: 2, date: new Date('2026-01-01') }),
      project('C', { featured: true, rank: 1, date: new Date('2026-02-01') }),
    ];
    expect(ids(featured(ranked))).toEqual(['C', 'B', 'A']);
  });
});

test('statusesPresent follows the fixed order, deduped', () => {
  const items = (['simulation', 'live', 'simulation'] as const).map((status, i) => project(`${i}`, { status }));
  expect(statusesPresent(items)).toEqual(['live', 'simulation']);
});

test('collectTags merges by slug and sorts', () => {
  const items = [project('a', { tags: ['Verilog', 'FPGA'] }), project('b', { tags: ['verilog', 'Tcl'] })];
  expect(collectTags(items)).toEqual([
    { tag: 'FPGA', slug: 'fpga', count: 1 },
    { tag: 'Tcl', slug: 'tcl', count: 1 },
    { tag: 'Verilog', slug: 'verilog', count: 2 },
  ]);
});

test('matchesTag compares slugs; null matches all', () => {
  expect(matchesTag(['RISC-V'], 'risc-v')).toBe(true);
  expect(matchesTag(['Verilog'], 'fpga')).toBe(false);
  expect(matchesTag(['Verilog'], null)).toBe(true);
});

test('parseTagParam ignores unknown tags', () => {
  expect(parseTagParam('?tag=fpga', ['fpga'])).toBe('fpga');
  expect(parseTagParam('?tag=FPGA', ['fpga'])).toBe('fpga');
  expect(parseTagParam('?tag=nope', ['fpga'])).toBeNull();
  expect(parseTagParam('', ['fpga'])).toBeNull();
});

describe('nextProject', () => {
  const items = [
    project('a', { featured: true, date: new Date('2026-05-01') }),
    project('b', { date: new Date('2026-09-01') }),
    project('c', { date: new Date('2026-01-01') }),
  ];
  test('returns the next file in tree order', () => {
    expect(nextProject(items, 'a')?.id).toBe('b');
    expect(nextProject(items, 'b')?.id).toBe('c');
  });
  test('wraps from the last to the first', () => {
    expect(nextProject(items, 'c')?.id).toBe('a');
  });
  test('is null for an unknown id or a single project', () => {
    expect(nextProject(items, 'zzz')).toBeNull();
    expect(nextProject([project('only')], 'only')).toBeNull();
  });
});

test('fileLanguage names the language an editor would show for a file', () => {
  expect(fileLanguage('riscv_core.v')).toBe('Verilog');
  expect(fileLanguage('simon_game.sv')).toBe('SystemVerilog');
  expect(fileLanguage('rtlmake.tsx')).toBe('TypeScript React');
  expect(fileLanguage('notes')).toBe('Plain text');
});

test('add-ons are told apart by their folder', () => {
  const items = [{ id: 'a' }, { id: 'a/extra' }] as Parameters<typeof topLevel>[0];
  expect(parentId('a/extra')).toBe('a');
  expect(parentId('a')).toBeNull();
  expect(topLevel(items).map((p) => p.id)).toEqual(['a']);
  expect(childrenOf(items, 'a').map((p) => p.id)).toEqual(['a/extra']);
  expect(treeFileName('a/extra')).toBe('extra.v');
});
