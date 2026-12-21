// Shiki transformer: wraps a code fence that has title="…" in a frame with a file-name header.
import type { ShikiTransformer } from 'shiki';

export function parseCodeMeta(meta: string): { title?: string; source?: string } {
  const out: { title?: string; source?: string } = {};
  for (const [, key, value] of meta.matchAll(/(\w+)="([^"]*)"/g)) {
    if (key === 'title' || key === 'source') out[key] = value;
  }
  return out;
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
  root(root) {
    const { title, source } = parseCodeMeta(this.options.meta?.__raw ?? '');
    if (!title) return;
    const head = el('div', { class: 'code-head' }, [
      el('span', {}, [text(title)]),
      ...(source ? [el('a', { href: source, target: '_blank', rel: 'noopener' }, [text('Source')])] : []),
    ]);
    root.children = [el('div', { class: 'code-frame' }, [head, ...root.children])] as typeof root.children;
  },
};
