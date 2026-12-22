// The image viewer: a case-study image opens in a view window styled after Vivado's (a tab
// strip, an icon toolbar, a gridded canvas, a world view and a status bar with the cursor's
// pixel). Zoom steps through fixed levels (buttons, + - 0 1, mouse wheel, double-click); a
// trackpad or touch pinch zooms smoothly. Drag, the arrow keys or the world view move it.
// Built on <dialog>, so Escape, the focus trap and the inert page come free.

// the levels the buttons, keys and wheel step through, as fractions of the natural size
const LEVELS = [0.1, 0.125, 0.25, 0.33, 0.5, 0.67, 0.75, 1, 1.25, 1.5, 2, 3, 4, 6, 8];
const MAX = LEVELS[LEVELS.length - 1];
const WHEEL_NOTCH = 80; // wheel distance (px) per zoom step; trackpads scroll in small deltas

const icon = (d: string) =>
  `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${d}" /></svg>`;
const lens = 'M7 2.5a4.5 4.5 0 1 1 0 9a4.5 4.5 0 1 1 0-9M10.3 10.3L14 14';
const ICONS = {
  in: icon(`${lens}M7 5v4M5 7h4`),
  out: icon(`${lens}M5 7h4`),
  fit: icon('M2 5V2h3M11 2h3v3M14 11v3h-3M5 14H2v-3M5.5 5.5h5v5h-5z'),
  actual: icon('M3.5 5L5 4v8M9 6.5v.01M9 10.5v.01M12 5l1.5-1v8'),
  close: icon('M4.5 4.5l7 7M11.5 4.5l-7 7'),
};

let dialog: HTMLDialogElement;
let stage: HTMLElement;
let picture: HTMLImageElement;
let grid: SVGPatternElement;
let world: HTMLElement;
let worldImage: HTMLImageElement;
let worldView: HTMLElement;
let fileLabel: HTMLElement;
let caption: HTMLElement;
let readout: HTMLElement;
let cursor: HTMLElement;
let size: HTMLElement;
let opener: HTMLElement | null = null;

// the image's position and scale inside the stage, in natural pixels
let scale = 1;
let fit = 1;
let x = 0;
let y = 0;
let wheel = 0;

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'viewer-dialog';
  dialog.setAttribute('aria-label', 'Image viewer');
  dialog.innerHTML = `
    <div class="viewer-tabs mono">
      <span class="viewer-tab"><span class="viewer-file"></span></span>
      <button type="button" class="viewer-close" data-act="close" aria-label="Close the viewer">${ICONS.close}</button>
    </div>
    <div class="viewer-toolbar" role="toolbar" aria-label="Zoom">
      <button type="button" data-act="in" aria-label="Zoom in" title="Zoom in (+)">${ICONS.in}</button>
      <button type="button" data-act="out" aria-label="Zoom out" title="Zoom out (-)">${ICONS.out}</button>
      <button type="button" data-act="fit" aria-label="Zoom fit" title="Zoom fit (0)">${ICONS.fit}</button>
      <button type="button" data-act="actual" aria-label="Actual size" title="Actual size (1)">${ICONS.actual}</button>
      <span class="viewer-sep" aria-hidden="true"></span>
      <output class="viewer-zoom mono" aria-live="polite">100%</output>
    </div>
    <div class="viewer-stage">
      <svg class="viewer-grid" aria-hidden="true">
        <defs><pattern id="viewer-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" /></pattern></defs>
        <rect width="100%" height="100%" fill="url(#viewer-grid)" />
      </svg>
      <img class="viewer-picture" alt="" draggable="false" />
      <div class="viewer-world" aria-hidden="true">
        <span class="viewer-world-title mono">world view</span>
        <div class="viewer-world-map"><img alt="" draggable="false" /><span class="viewer-world-view"></span></div>
      </div>
    </div>
    <div class="viewer-status mono">
      <span class="viewer-caption"></span>
      <span class="viewer-cursor" aria-hidden="true"></span>
      <span class="viewer-size"></span>
    </div>
  `;
  document.body.append(dialog);

  const $ = <T extends Element>(selector: string) => dialog.querySelector<T>(selector)!;
  stage = $('.viewer-stage');
  picture = $('.viewer-picture');
  grid = $('pattern');
  world = $('.viewer-world');
  worldImage = $('.viewer-world-map img');
  worldView = $('.viewer-world-view');
  fileLabel = $('.viewer-file');
  caption = $('.viewer-caption');
  readout = $('.viewer-zoom');
  cursor = $('.viewer-cursor');
  size = $('.viewer-size');

  dialog.addEventListener('click', (event) => {
    // a click on the dim area around the window closes it
    if (event.target === dialog) return dialog.close();
    const act = (event.target as Element).closest<HTMLButtonElement>('button')?.dataset.act;
    if (act === 'in') step(1);
    else if (act === 'out') step(-1);
    else if (act === 'fit') reset(true);
    else if (act === 'actual') zoomCentre(1, true);
    else if (act === 'close') dialog.close();
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('viewer-open');
    opener?.focus();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const pan = 60;
    const keys: Record<string, () => void> = {
      '+': () => step(1),
      '=': () => step(1),
      '-': () => step(-1),
      '0': () => reset(true),
      '1': () => zoomCentre(1, true),
      ArrowLeft: () => panBy(pan, 0),
      ArrowRight: () => panBy(-pan, 0),
      ArrowUp: () => panBy(0, pan),
      ArrowDown: () => panBy(0, -pan),
    };
    // arrows still move between the buttons when the image fits
    if (event.key.startsWith('Arrow') && !zoomed()) return;
    const run = keys[event.key];
    if (run) {
      event.preventDefault();
      run();
    }
  });

  stage.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      const [px, py] = stagePoint(event);
      // a trackpad pinch arrives as ctrl+wheel: follow the fingers smoothly
      if (event.ctrlKey) return zoomAt(scale * Math.exp(-event.deltaY * 0.01), px, py);
      // a wheel steps one level per notch, however finely the device reports it
      wheel += event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY;
      if (Math.abs(wheel) < WHEEL_NOTCH) return;
      const direction = wheel < 0 ? 1 : -1;
      wheel = 0;
      zoomAt(nextLevel(direction), px, py, true);
    },
    { passive: false },
  );

  stage.addEventListener('dblclick', (event) => {
    const [px, py] = stagePoint(event);
    if (zoomed()) reset(true);
    else zoomAt(LEVELS.find((level) => level >= Math.max(1, fit * 2)) ?? MAX, px, py, true);
  });

  stage.addEventListener('mousemove', (event) => {
    const [px, py] = stagePoint(event);
    const ix = Math.floor((px - x) / scale);
    const iy = Math.floor((py - y) / scale);
    const inside = ix >= 0 && iy >= 0 && ix < picture.naturalWidth && iy < picture.naturalHeight;
    cursor.textContent = inside ? `x ${ix}, y ${iy}` : '';
  });
  stage.addEventListener('mouseleave', () => (cursor.textContent = ''));

  // drag to pan with one pointer, pinch to zoom with two
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch = 0;

  stage.addEventListener('pointerdown', (event) => {
    if (world.contains(event.target as Node)) return;
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) pinch = spread(pointers);
    stage.classList.add('dragging');
  });

  stage.addEventListener('pointermove', (event) => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    const now = { x: event.clientX, y: event.clientY };
    if (pointers.size === 1) {
      panBy(now.x - last.x, now.y - last.y);
      pointers.set(event.pointerId, now);
      return;
    }
    pointers.set(event.pointerId, now);
    const [a, b] = [...pointers.values()];
    const distance = spread(pointers);
    const box = stage.getBoundingClientRect();
    if (pinch > 0) zoomAt((scale * distance) / pinch, (a.x + b.x) / 2 - box.left, (a.y + b.y) / 2 - box.top);
    pinch = distance;
  });

  const lift = (event: PointerEvent) => {
    pointers.delete(event.pointerId);
    pinch = pointers.size === 2 ? spread(pointers) : 0;
    if (pointers.size === 0) stage.classList.remove('dragging');
  };
  stage.addEventListener('pointerup', lift);
  stage.addEventListener('pointercancel', lift);

  // the world view: press or drag in it to centre the view on that spot
  const map = $<HTMLElement>('.viewer-world-map');
  const jump = (event: PointerEvent) => {
    const box = map.getBoundingClientRect();
    const ix = ((event.clientX - box.left) / box.width) * picture.naturalWidth;
    const iy = ((event.clientY - box.top) / box.height) * picture.naturalHeight;
    x = stage.clientWidth / 2 - ix * scale;
    y = stage.clientHeight / 2 - iy * scale;
    place();
  };
  map.addEventListener('pointerdown', (event) => {
    map.setPointerCapture(event.pointerId);
    jump(event);
  });
  map.addEventListener('pointermove', (event) => {
    if (map.hasPointerCapture(event.pointerId)) jump(event);
  });

  new ResizeObserver(() => {
    if (!dialog.open) return;
    const wasFit = !zoomed();
    measureFit();
    if (wasFit) reset();
    else place();
  }).observe(stage);
}

const zoomed = () => scale > fit * 1.001;

function spread(pointers: Map<number, { x: number; y: number }>) {
  const [a, b] = [...pointers.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function stagePoint(event: MouseEvent): [number, number] {
  const box = stage.getBoundingClientRect();
  return [event.clientX - box.left, event.clientY - box.top];
}

function measureFit() {
  const { naturalWidth: w, naturalHeight: h } = picture;
  if (!w || !h) return;
  // fits the window, and never blows a small image up past twice its size
  fit = Math.min(stage.clientWidth / w, stage.clientHeight / h, 2);
}

// the next level up (1) or down (-1) from the current scale; fit counts as a level
function nextLevel(direction: 1 | -1) {
  const stops = [...new Set([...LEVELS, fit])].filter((level) => level >= fit && level <= MAX).sort((a, b) => a - b);
  if (direction > 0) return stops.find((level) => level > scale * 1.001) ?? MAX;
  return [...stops].reverse().find((level) => level < scale * 0.999) ?? fit;
}

function step(direction: 1 | -1) {
  zoomCentre(nextLevel(direction), true);
}

function reset(animate = false) {
  scale = fit;
  x = (stage.clientWidth - picture.naturalWidth * scale) / 2;
  y = (stage.clientHeight - picture.naturalHeight * scale) / 2;
  place(animate);
}

// keeps the image on screen: centred on an axis where it is smaller than the stage, edge to edge where it is bigger
function clamp() {
  const w = picture.naturalWidth * scale;
  const h = picture.naturalHeight * scale;
  const sw = stage.clientWidth;
  const sh = stage.clientHeight;
  x = w <= sw ? (sw - w) / 2 : Math.min(0, Math.max(sw - w, x));
  y = h <= sh ? (sh - h) / 2 : Math.min(0, Math.max(sh - h, y));
}

let settle = 0;
function place(animate = false) {
  clamp();
  // a step glides; a drag or pinch follows the pointer exactly
  picture.classList.toggle('gliding', animate);
  clearTimeout(settle);
  if (animate) settle = window.setTimeout(() => picture.classList.remove('gliding'), 160);

  picture.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  readout.textContent = `${Math.round(scale * 100)}%`;
  stage.classList.toggle('zoomed', zoomed());
  world.classList.toggle('shown', zoomed());

  // the grid moves with the image, like a canvas under a schematic
  grid.setAttribute('patternTransform', `translate(${x % 24} ${y % 24})`);

  // the world view's box is the part of the image in the window
  const w = picture.naturalWidth * scale;
  const h = picture.naturalHeight * scale;
  const left = Math.max(0, -x / w);
  const top = Math.max(0, -y / h);
  worldView.style.left = `${left * 100}%`;
  worldView.style.top = `${top * 100}%`;
  worldView.style.width = `${Math.min(1, stage.clientWidth / w) * 100}%`;
  worldView.style.height = `${Math.min(1, stage.clientHeight / h) * 100}%`;
}

function zoomAt(next: number, px: number, py: number, animate = false) {
  next = Math.min(MAX, Math.max(fit, next));
  // the point under the cursor stays under the cursor
  x = px - ((px - x) * next) / scale;
  y = py - ((py - y) * next) / scale;
  scale = next;
  place(animate);
}

function panBy(dx: number, dy: number) {
  x += dx;
  y += dy;
  place();
}

function zoomCentre(next: number, animate = false) {
  zoomAt(next, stage.clientWidth / 2, stage.clientHeight / 2, animate);
}

function open(button: HTMLElement) {
  if (!dialog) build();
  const source = button.querySelector('img')!;
  const src = source.currentSrc || source.src;
  opener = button;
  wheel = 0;

  fileLabel.textContent = new URL(src, location.href).pathname.split('/').pop() ?? '';
  caption.textContent = button.closest('figure')?.querySelector('figcaption')?.textContent?.trim() ?? '';
  cursor.textContent = '';
  size.textContent = '';
  picture.alt = source.alt;
  picture.style.transform = '';

  document.documentElement.classList.add('viewer-open');
  dialog.showModal();
  dialog.querySelector<HTMLButtonElement>('[data-act="close"]')!.focus();

  const ready = () => {
    size.textContent = `${picture.naturalWidth} \u00d7 ${picture.naturalHeight} px`;
    measureFit();
    reset();
  };
  picture.onload = ready;
  picture.src = src;
  worldImage.src = src;
  if (picture.complete && picture.naturalWidth) ready();
}

document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-zoom]');
  if (button) open(button);
});

export {};
