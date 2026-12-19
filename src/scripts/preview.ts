// Swaps the home pane between the readme and a featured project's preview.
import { slugFromHash } from '../lib/nav';

const readme = document.querySelector<HTMLElement>('#readme')!;
const previews = [...document.querySelectorAll<HTMLElement>('.pv')];
const slugs = previews.map((p) => p.dataset.slug!);
const treeLinks = document.querySelectorAll<HTMLAnchorElement>('.side-tree a[data-slug]');
const readmeLink = document.querySelector('.side-tree a[data-close]')!;

function show(slug: string | null) {
  readme.hidden = slug !== null;
  for (const preview of previews) preview.hidden = preview.dataset.slug !== slug;
  if (slug) readmeLink.removeAttribute('aria-current');
  else readmeLink.setAttribute('aria-current', 'page');
  for (const link of treeLinks) {
    if (link.dataset.slug === slug) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

function open(slug: string) {
  show(slug);
  document.querySelector<HTMLElement>(`#pv-title-${slug}`)!.focus();
}

document.addEventListener('click', (event) => {
  // leave open-in-new-tab and friends to the browser
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = event.target as Element;
  const link = target.closest<HTMLAnchorElement>('a[data-preview]');
  if (link) {
    const slug = link.pathname.split('/').pop()!;
    event.preventDefault();
    // a history entry, so Back returns to the readme instead of leaving the site
    if (location.hash !== `#${slug}`) history.pushState(null, '', `#${slug}`);
    open(slug);
  } else if (target.closest('[data-close]')) {
    // the tree's readme.md is a link to "/"; we are already there
    event.preventDefault();
    if (location.hash) history.pushState(null, '', location.pathname + location.search);
    readme.classList.add('swapped');
    show(null);
    readme.querySelector<HTMLElement>('h1')!.focus();
  }
});

window.addEventListener('hashchange', () => {
  const slug = slugFromHash(location.hash, slugs);
  if (slug) open(slug);
  // other hashes (#main from the skip link) must not close anything
  else if (!location.hash) show(null);
});

// on load, show without moving focus
const initial = slugFromHash(location.hash, slugs);
if (initial) show(initial);
