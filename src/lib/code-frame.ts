// Shiki transformer: wraps a code fence that has title="…" in a frame with a file-name header.
import type { ShikiTransformer } from 'shiki';

type Meta = { title?: string; source?: string; highlight?: string; caption?: string };

export function parseCodeMeta(meta: string): Meta {
  const out: Meta = {};
  for (const [, key, value] of meta.matchAll(/(\w+)="([^"]*)"/g)) {
    if (key === 'title' || key === 'source' || key === 'highlight' || key === 'caption') out[key] = value;
  }
  return out;
}

/** "3-5,9" becomes [3, 4, 5, 9]; anything that is not a line number or range is ignored */
export function parseLineRanges(spec: string): number[] {
  const lines: number[] = [];
  for (const part of spec.split(',')) {
    const m = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!m) continue;
    const from = Number(m[1]);
    const to = m[2] ? Number(m[2]) : from;
    for (let n = from; n <= to && n - from < 1000; n++) lines.push(n);
  }
  return lines;
}

type El = {
  type: 'element';
  tagName: string;
  properties: Record<string, string>;
  children: unknown[];
};
const el = (tagName: string, properties: Record<string, string>, children: unknown[]): El => ({
  type: 'element', tagName, properties, children,
});
const text = (value: string) => ({ type: 'text', value });

export const codeFrame: ShikiTransformer = {
  // lines named in highlight="…" get a class; the page styles it like a selected line
  line(node, line) {
    const { highlight } = parseCodeMeta(this.options.meta?.__raw ?? '');
    if (highlight && parseLineRanges(highlight).includes(line)) this.addClassToHast(node, 'highlight');
  },
  root(root) {
    const { title, source, caption } = parseCodeMeta(this.options.meta?.__raw ?? '');
    if (!title) return;
    const head = el('div', { class: 'code-head' }, [
      el('span', {}, [text(title)]),
      ...(source ? [el('a', { href: source, target: '_blank', rel: 'noopener' }, [text('Source')])] : []),
    ]);
    // the caption is a footer inside the frame: Astro keeps only the first element this returns
    const foot = caption ? [el('div', { class: 'code-caption' }, [text(caption)])] : [];
    root.children = [el('div', { class: 'code-frame' }, [head, ...root.children, ...foot])] as typeof root.children;
  },
};
