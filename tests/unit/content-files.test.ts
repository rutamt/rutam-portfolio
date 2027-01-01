import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parse } from 'yaml';
import { parseLineRanges } from '../../src/lib/code-frame';

const dir = new URL('../../content/projects/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.mdx') && !f.startsWith('_'));
const projects = files.map((file) => {
  const source = readFileSync(new URL(file, dir), 'utf8');
  const [, frontmatter, body] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
  return { slug: file.replace('.mdx', ''), data: parse(frontmatter), body, source };
});

test('has exactly the seven projects', () => {
  expect(projects.map((p) => p.slug).sort()).toEqual([
    'alu-8bit', 'binary-to-bcd', 'fpga-calculator', 'riscv-pipelined-core', 'rtlmake', 'simon-game', 'uart-controller',
  ]);
});

test('features three of them', () => {
  expect(projects.filter((p) => p.data.featured).map((p) => p.slug).sort()).toEqual([
    'riscv-pipelined-core', 'rtlmake', 'simon-game',
  ]);
});

const addOns = ['rtlmake/admin', 'rtlmake/connector', 'rtlmake/github-backup', 'rtlmake/share-links'].map((slug) => {
  const source = readFileSync(new URL(`${slug}.mdx`, dir), 'utf8');
  const [, frontmatter, body] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
  return { slug, data: parse(frontmatter), body, source };
});

// public pages must not give away the private panel
test.each(addOns)('$slug never names the admin panel address', ({ source }) => {
  expect(source).not.toMatch(/admin\.rtlmake|reports@/);
});

test.each([...projects, ...addOns])('$slug is complete and publishable', ({ data, body, source }) => {
  expect(data.highlight.length).toBeLessThanOrEqual(40);
  expect(data.summary.length).toBeLessThanOrEqual(200);
  for (const heading of ['## Problem', '## Architecture', '## Solution', '## Results']) {
    expect(body).toContain(heading);
  }
  expect(source).not.toMatch(/\(\d{3}\)\s?\d{3}-\d{4}/);
  expect(source).not.toMatch(/GPA|3\.76|Class of|2029/);
});

// claims that are in neither the spec §6 facts nor the public code
test('case studies make no unbacked authorship or reuse claims', () => {
  const body = (slug: string) => projects.find((p) => p.slug === slug)!.body;
  expect(body('rtlmake')).not.toMatch(/myself/);
  expect(body('alu-8bit')).not.toMatch(/calculator/);
});

test.each([...projects, ...addOns])('$slug has a short run summary', ({ data }) => {
  expect(Array.isArray(data.runSummary)).toBe(true);
  expect(data.runSummary.length).toBeGreaterThanOrEqual(1);
  expect(data.runSummary.length).toBeLessThanOrEqual(4);
  for (const row of data.runSummary) {
    expect(row.label.length).toBeLessThanOrEqual(16);
    expect(row.value.length).toBeLessThanOrEqual(90);
  }
});

test.each(projects)('$slug code blocks name their file and source', ({ body }) => {
  const fences = body.match(/^```\S+.*$/gm) ?? [];
  for (const fence of fences) expect(fence).toMatch(/^```[\w-]+ title="[^"]+" source="https:\/\/[^"]+"( highlight="[\d,-]+")?( caption="[^"]+")?$/);
  expect(body).not.toMatch(/^Source: \[/m);
});

test.each(projects)('$slug highlights point at real lines and are explained by a caption', ({ body }) => {
  for (const [, open, code] of body.matchAll(/^(```[\w-]+ [^\n]*)\n([\s\S]*?)^```$/gm)) {
    const highlight = open.match(/highlight="([^"]+)"/)?.[1];
    if (!highlight) continue;
    const lineCount = code.replace(/\n$/, '').split('\n').length;
    for (const n of parseLineRanges(highlight)) expect(n).toBeLessThanOrEqual(lineCount);
    expect(open).toMatch(/caption="Highlighted: /);
  }
});

test.each(projects)('$slug does not repeat its toolchain in the body', ({ body }) => {
  expect(body).not.toMatch(/^Toolchain:/m);
});
