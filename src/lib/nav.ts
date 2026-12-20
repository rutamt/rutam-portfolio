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
