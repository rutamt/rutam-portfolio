// Tag filtering on /projects. State lives in ?tag=.
import { matchesTag, parseTagParam } from '../lib/projects';

const group = document.querySelector<HTMLElement>('[data-filter]')!;
const buttons = [...group.querySelectorAll<HTMLButtonElement>('button')];
const rows = [...document.querySelectorAll<HTMLElement>('.proj > li')];
const count = group.querySelector<HTMLElement>('[data-count]')!;
const slugs = buttons.map((b) => b.dataset.slug!).filter(Boolean);

function apply(active: string | null) {
  let shown = 0;
  for (const row of rows) {
    // row tags are already slugs, and tagSlug is stable on them
    row.hidden = !matchesTag(row.dataset.tags!.split(' '), active);
    if (!row.hidden) shown += 1;
  }
  for (const button of buttons) button.setAttribute('aria-pressed', String((button.dataset.slug || null) === active));
  count.textContent = shown === 1 ? '1 project' : `${shown} projects`;
}

group.addEventListener('click', (event) => {
  const button = (event.target as Element).closest('button');
  if (!button) return;
  const active = button.dataset.slug || null;
  apply(active);
  history.replaceState(null, '', active ? `?tag=${active}` : location.pathname);
});

apply(parseTagParam(location.search, slugs));
group.hidden = false;
