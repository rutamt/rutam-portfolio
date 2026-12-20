// Open pages stay as tabs in the workspace window (this browser tab's session only).
interface Tab {
  href: string;
  label: string;
  status?: string;
}

const KEY = 'ws-tabs';
const bar = document.querySelector<HTMLElement>('.tabs');

function load(): Tab[] {
  try {
    const list = JSON.parse(sessionStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((t) => typeof t?.href === 'string' && typeof t?.label === 'string') : [];
  } catch {
    return [];
  }
}

function save(list: Tab[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage blocked: tabs just last one page */
  }
}

if (bar) {
  const here: Tab = {
    href: bar.dataset.href!,
    label: bar.dataset.short || bar.dataset.label!,
    status: bar.dataset.status || undefined,
  };
  const fullLabel = bar.dataset.label!;
  let list = load();
  if (!list.some((t) => t.href === here.href)) list.push(here);
  list = list.map((t) => (t.href === here.href ? here : t));
  save(list);

  const render = () => {
    bar.replaceChildren();
    for (const tab of list) {
      const current = tab.href === here.href;
      const item = document.createElement('span');
      item.className = `tab-item${current ? ' current' : ''}${tab.status ? ` ${tab.status}` : ''}`;
      const link = document.createElement('a');
      link.className = 'tab';
      link.href = tab.href;
      link.textContent = current ? fullLabel : tab.label;
      if (current) link.setAttribute('aria-current', 'page');
      item.append(link);
      if (list.length > 1) {
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'tab-close';
        close.setAttribute('aria-label', `Close ${tab.label}`);
        close.textContent = '×';
        close.addEventListener('click', () => {
          const i = list.indexOf(tab);
          list = list.filter((t) => t !== tab);
          save(list);
          if (current) location.href = (list[i] ?? list[i - 1] ?? { href: '/' }).href;
          else render();
        });
        item.append(close);
      }
      bar.append(item);
    }
  };
  render();
}
