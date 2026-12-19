export type TabId = 'top' | 'projects' | 'about' | 'resume';

/** Which header tab owns a pathname. Tolerates `.html` and trailing slashes. */
export function activeTab(pathname: string): TabId | null {
  const path = pathname.replace(/\.html$/, '').replace(/\/+$/, '').replace(/^\/index$/, '');
  if (path === '') return 'top';
  if (path === '/about') return 'about';
  if (path === '/resume') return 'resume';
  if (path === '/projects' || path.startsWith('/projects/')) return 'projects';
  return null;
}

/** The slug in a location hash, if it is one we know. */
export function slugFromHash(hash: string, known: string[]): string | null {
  const slug = hash.replace(/^#/, '');
  return known.includes(slug) ? slug : null;
}
