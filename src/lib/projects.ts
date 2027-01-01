// Pure project logic: no astro: imports, so Vitest can load it.
export type Status = 'live' | 'hardware' | 'simulation' | 'wip';

export interface Fact {
  label: string;
  value: string;
}

export interface ProjectData {
  title: string;
  date: Date;
  summary: string;
  highlight: string;
  tags: string[];
  role: string;
  runSummary?: Fact[];
  status: Status;
  statusLabel?: string;
  fileName?: string;
  githubUrl?: string;
  liveUrl?: string;
  liveLabel?: string;
  featured: boolean;
  /** order among featured projects or a project's add-ons, 1 first; unranked ones follow, newest first */
  rank?: number;
  draft: boolean;
}

export interface ProjectLike {
  id: string;
  data: ProjectData;
}

export interface TagInfo {
  tag: string;
  slug: string;
  count: number;
}

export const STATUS_ORDER: Status[] = ['live', 'hardware', 'simulation', 'wip'];

const STATUS_LABELS: Record<Status, string> = {
  live: 'live',
  hardware: 'runs on hardware',
  simulation: 'verified in sim',
  wip: 'in progress',
};

export function statusLabel(d: { status: Status; statusLabel?: string }): string {
  return d.statusLabel ?? STATUS_LABELS[d.status];
}

export function treeFileName(id: string, fileName?: string, tags: string[] = []): string {
  if (fileName) return fileName;
  const name = id.split('/').pop()!;
  const ext = tags.some((t) => tagSlug(t) === 'systemverilog') ? 'sv' : 'v';
  return `${name.replaceAll('-', '_')}.${ext}`;
}

const LANGUAGES: Record<string, string> = {
  v: 'Verilog',
  sv: 'SystemVerilog',
  tsx: 'TypeScript React',
  ts: 'TypeScript',
  py: 'Python',
  tcl: 'Tcl',
  c: 'C',
  md: 'Markdown',
};

/** the language name an editor's status bar would show for a file name */
export function fileLanguage(fileName: string): string {
  return LANGUAGES[fileName.split('.').pop()?.toLowerCase() ?? ''] ?? 'Plain text';
}

export function tagSlug(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replaceAll('+', '-plus-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function sortByDateDesc<T extends ProjectLike>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.title.localeCompare(b.data.title),
  );
}

export function visible<T extends ProjectLike>(items: T[], isProd: boolean): T[] {
  return isProd ? items.filter((p) => !p.data.draft) : items;
}

/** an add-on lives in its parent's folder, so its id is `<parent>/<name>` */
export function parentId(id: string): string | null {
  return id.includes('/') ? id.slice(0, id.lastIndexOf('/')) : null;
}

/** the projects proper: what lists, counts and "next" links show */
export function topLevel<T extends ProjectLike>(items: T[]): T[] {
  return items.filter((p) => parentId(p.id) === null);
}

export function childrenOf<T extends ProjectLike>(items: T[], id: string): T[] {
  const ranked = (p: T) => p.data?.rank ?? Number.MAX_SAFE_INTEGER;
  return items.filter((p) => parentId(p.id) === id).sort((a, b) => ranked(a) - ranked(b));
}

export function featured<T extends ProjectLike>(items: T[]): T[] {
  const ranked = (p: T) => p.data.rank ?? Infinity;
  return sortByDateDesc(items.filter((p) => p.data.featured)).sort((a, b) => {
    const ra = ranked(a);
    const rb = ranked(b);
    return ra === rb ? 0 : ra < rb ? -1 : 1;
  });
}

export function treeOrder<T extends ProjectLike>(items: T[]): T[] {
  return [...featured(items), ...sortByDateDesc(items.filter((p) => !p.data.featured))];
}

/** the project after `id` in tree order, wrapping last to first */
export function nextProject<T extends ProjectLike>(items: T[], id: string): T | null {
  const ordered = treeOrder(topLevel(items));
  const i = ordered.findIndex((p) => p.id === id);
  if (i === -1 || ordered.length < 2) return null;
  return ordered[(i + 1) % ordered.length];
}

export function statusesPresent(items: ProjectLike[]): Status[] {
  return STATUS_ORDER.filter((status) => items.some((p) => p.data.status === status));
}

export function collectTags(items: ProjectLike[]): TagInfo[] {
  const bySlug = new Map<string, TagInfo>();
  for (const project of items) {
    for (const tag of project.data.tags) {
      const slug = tagSlug(tag);
      const info = bySlug.get(slug);
      if (info) info.count += 1;
      else bySlug.set(slug, { tag, slug, count: 1 });
    }
  }
  return [...bySlug.values()].sort((a, b) => a.slug.localeCompare(b.slug));
}

export function pickTags(all: TagInfo[], wanted: string[]): TagInfo[] {
  return wanted.flatMap((w) => all.filter((t) => t.slug === tagSlug(w)));
}

export function matchesTag(tags: string[], activeSlug: string | null): boolean {
  return activeSlug === null || tags.some((t) => tagSlug(t) === activeSlug);
}

export function parseTagParam(search: string, knownSlugs: string[]): string | null {
  const tag = new URLSearchParams(search).get('tag')?.toLowerCase();
  return tag && knownSlugs.includes(tag) ? tag : null;
}
