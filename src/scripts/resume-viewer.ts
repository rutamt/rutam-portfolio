// The resume viewer: the PDF in a view window styled like the image viewer and video player
// (Vivado's tab strip, icon toolbar, gridded canvas and status bar), on every device.
// The window grows to the document's height, so the whole PDF shows at once and the page
// scrolls, not the window; full screen switches to a fitted page that scrolls inside.
// It does what a browser's PDF viewer does: pages and page numbers, zoom (buttons, ctrl +
// wheel, pinch, keys), rotation (keys), search (ctrl + f), thumbnails and bookmarks,
// selectable text, working links, print, download and full screen. Built on PDF.js's viewer
// components. Without JavaScript the page keeps its "Open in a new tab" link.

import { clampZoom, fileSize, matchesLabel, nextZoom, paperSize, parsePage } from '../lib/pdf';

const icon = (d: string) =>
  `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${d}" /></svg>`;
const lens = 'M7 2.5a4.5 4.5 0 1 1 0 9a4.5 4.5 0 1 1 0-9M10.3 10.3L14 14';
const ICONS = {
  side: icon('M2.5 3.5h11v9h-11zM6.5 3.5v9'),
  up: icon('M4 10l4-4 4 4'),
  down: icon('M4 6l4 4 4-4'),
  in: icon(`${lens}M7 5v4M5 7h4`),
  out: icon(`${lens}M5 7h4`),
  print: icon('M4.5 6V2.5h7V6M4.5 11.5h-2V6h11v5.5h-2M4.5 9.5h7v4h-7z'),
  download: icon('M8 2.5v8M4.5 7L8 10.5L11.5 7M3 13.5h10'),
  full: icon('M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10'),
  exit: icon('M6 2.5V6H2.5M13.5 6H10V2.5M10 13.5V10h3.5M2.5 10H6v3.5'),
  close: icon('M4.5 4.5l7 7M11.5 4.5l-7 7'),
};

// scales named by what they fit; these follow the window when it changes size
const PRESETS = ['auto', 'page-width', 'page-fit', 'page-actual'];
const PRINT_DPI = 150;

const root = document.querySelector<HTMLElement>('.pdfv')!;
const url = root.dataset.src!;
const fileName = decodeURIComponent(url.split('/').pop() ?? 'document.pdf');

root.innerHTML = `
  <div class="viewer-tabs mono">
    <span class="viewer-tab"><span class="viewer-file">${fileName}</span></span>
  </div>
  <div class="viewer-toolbar pdfv-toolbar" role="toolbar" aria-label="Document">
    <button type="button" data-act="side" class="pdfv-wide" aria-label="Pages and bookmarks" aria-pressed="false" title="Pages and bookmarks">${ICONS.side}</button>
    <span class="viewer-sep pdfv-wide" aria-hidden="true"></span>
    <button type="button" data-act="prev" aria-label="Previous page" title="Previous page (p)">${ICONS.up}</button>
    <button type="button" data-act="next" aria-label="Next page" title="Next page (n)">${ICONS.down}</button>
    <span class="pdfv-pages mono">
      <input class="pdfv-page" type="text" inputmode="numeric" value="1" aria-label="Page" autocomplete="off" />
      <span class="pdfv-count">of 1</span>
    </span>
    <span class="viewer-sep" aria-hidden="true"></span>
    <button type="button" data-act="out" aria-label="Zoom out" title="Zoom out (-)">${ICONS.out}</button>
    <button type="button" data-act="in" aria-label="Zoom in" title="Zoom in (+)">${ICONS.in}</button>
    <span class="pdfv-fill"></span>
    <button type="button" data-act="print" class="pdfv-wide" aria-label="Print" title="Print (ctrl + p)">${ICONS.print}</button>
    <button type="button" data-act="download" aria-label="Download" title="Download">${ICONS.download}</button>
    <button type="button" data-act="full" class="pdfv-full" aria-label="Full screen" title="Full screen">${ICONS.full}</button>
  </div>
  <div class="pdfv-find" role="search" hidden>
    <input class="pdfv-query" type="search" placeholder="Find in document" aria-label="Find in document" autocomplete="off" spellcheck="false" />
    <button type="button" data-act="find-prev" aria-label="Previous match" title="Previous match (shift + enter)">${ICONS.up}</button>
    <button type="button" data-act="find-next" aria-label="Next match" title="Next match (enter)">${ICONS.down}</button>
    <label><input type="checkbox" data-opt="highlightAll" checked /> Highlight all</label>
    <label><input type="checkbox" data-opt="caseSensitive" /> Match case</label>
    <label><input type="checkbox" data-opt="entireWord" /> Whole words</label>
    <output class="pdfv-matches mono" aria-live="polite"></output>
    <button type="button" data-act="find-close" class="pdfv-find-close" aria-label="Close find" title="Close (esc)">${ICONS.close}</button>
  </div>
  <div class="pdfv-body">
    <aside class="pdfv-side" aria-label="Pages and bookmarks" hidden>
      <div class="pdfv-side-tabs mono" role="tablist">
        <button type="button" role="tab" id="pdfv-tab-pages" aria-controls="pdfv-thumbs" aria-selected="true">pages</button>
        <button type="button" role="tab" id="pdfv-tab-outline" aria-controls="pdfv-outline" aria-selected="false" tabindex="-1">bookmarks</button>
      </div>
      <div class="pdfv-thumbs" id="pdfv-thumbs" role="tabpanel" aria-labelledby="pdfv-tab-pages"></div>
      <div class="pdfv-outline mono" id="pdfv-outline" role="tabpanel" aria-labelledby="pdfv-tab-outline" hidden></div>
    </aside>
    <div class="pdfv-stage">
      <svg class="viewer-grid" aria-hidden="true">
        <defs><pattern id="pdfv-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" /></pattern></defs>
        <rect width="100%" height="100%" fill="url(#pdfv-grid)" />
      </svg>
      <div class="pdfv-scroll" tabindex="0" role="document" aria-label="${fileName}">
        <div class="pdfViewer"></div>
      </div>
    </div>
  </div>
  <div class="viewer-status pdfv-status mono">
    <span class="pdfv-paper"></span>
    <span class="pdfv-size"></span>
    <span class="pdfv-zoomlevel" aria-live="polite"></span>
    <span class="pdfv-where" aria-hidden="true"></span>
  </div>
`;

const $ = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
const stage = $<HTMLElement>('.pdfv-stage');
const scroller = $<HTMLElement>('.pdfv-scroll');
const pagesBox = $<HTMLElement>('.pdfViewer');
const pageInput = $<HTMLInputElement>('.pdfv-page');
const pageCount = $<HTMLElement>('.pdfv-count');
const findBar = $<HTMLElement>('.pdfv-find');
const query = $<HTMLInputElement>('.pdfv-query');
const matches = $<HTMLOutputElement>('.pdfv-matches');
const side = $<HTMLElement>('.pdfv-side');
const thumbs = $<HTMLElement>('.pdfv-thumbs');
const outline = $<HTMLElement>('.pdfv-outline');
const paper = $<HTMLElement>('.pdfv-paper');
const size = $<HTMLElement>('.pdfv-size');
const zoomLevel = $<HTMLElement>('.pdfv-zoomlevel');
const where = $<HTMLElement>('.pdfv-where');
const button = (act: string) => $<HTMLButtonElement>(`[data-act="${act}"]`);

// full screen is missing on iPhones; the button only shows where it works
if (!document.fullscreenEnabled) button('full').hidden = true;

const isFull = () => document.fullscreenElement === root;

async function start() {
  // loaded only on this page; the legacy builds cover older phones
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
    import('pdfjs-dist/legacy/web/pdf_viewer.css'),
  ]);
  // the viewer components read PDF.js from the global, so it has to be there first
  (globalThis as { pdfjsLib?: unknown }).pdfjsLib = pdfjs;
  const viewerLib = await import('pdfjs-dist/legacy/web/pdf_viewer.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const { EventBus, PDFLinkService, PDFFindController, PDFViewer, LinkTarget } = viewerLib;

  const eventBus = new EventBus();
  const linkService = new PDFLinkService({ eventBus, externalLinkTarget: LinkTarget.BLANK, externalLinkRel: 'noopener' });
  const findController = new PDFFindController({ eventBus, linkService });
  const viewer = new PDFViewer({
    container: scroller as HTMLDivElement,
    eventBus,
    linkService,
    findController,
    annotationEditorMode: pdfjs.AnnotationEditorType.DISABLE,
    removePageBorders: true,
  });
  linkService.setViewer(viewer);

  const doc = await pdfjs.getDocument({ url }).promise;
  viewer.setDocument(doc);
  linkService.setDocument(doc, null);
  root.classList.add('ready');

  const total = doc.numPages;
  pageCount.textContent = `of ${total}`;
  const pageDiv = (number: number) => viewer.getPageView(number - 1)?.div as HTMLElement | undefined;

  // the status bar: the paper, the file's size, the zoom, and where the reader is
  const first = await doc.getPage(1);
  const { width, height } = first.getViewport({ scale: 1 });
  paper.textContent = paperSize(width, height);
  doc.getDownloadInfo().then(({ length }) => (size.textContent = fileSize(length)));

  // an email link opens the mail app, not a blank tab first
  eventBus.on('annotationlayerrendered', ({ source }: { source: { div: HTMLElement } }) => {
    source.div.querySelectorAll('a[href^="mailto:"]').forEach((link) => link.removeAttribute('target'));
  });

  // ---- the window's height: the whole document, except in full screen ----
  const fitHeight = () => {
    if (isFull()) return void (stage.style.height = '');
    // the pages, plus a horizontal scrollbar when zoomed past the window's width
    const bar = scroller.offsetHeight - scroller.clientHeight;
    stage.style.height = `${pagesBox.offsetHeight + bar}px`;
  };
  new ResizeObserver(fitHeight).observe(pagesBox);

  // ---- pages ----
  let current = 1;
  const showPage = (number: number) => {
    current = number;
    if (document.activeElement !== pageInput) pageInput.value = String(number);
    button('prev').disabled = number <= 1;
    button('next').disabled = number >= total;
    thumbs.querySelectorAll('button').forEach((thumb, i) => {
      if (i + 1 === number) thumb.setAttribute('aria-current', 'page');
      else thumb.removeAttribute('aria-current');
    });
    where.textContent = `page ${number} of ${total}`;
  };
  showPage(1);

  // in full screen PDF.js scrolls and tracks the page; on the page, the browser window does
  eventBus.on('pagechanging', ({ pageNumber }: { pageNumber: number }) => {
    if (isFull()) showPage(pageNumber);
  });
  let tracking = 0;
  addEventListener(
    'scroll',
    () => {
      if (isFull() || tracking) return;
      tracking = requestAnimationFrame(() => {
        tracking = 0;
        // the page across the middle of the screen
        const middle = innerHeight / 2;
        let best = current;
        let distance = Infinity;
        for (let number = 1; number <= total; number++) {
          const box = pageDiv(number)?.getBoundingClientRect();
          if (!box) continue;
          const d = box.top > middle ? box.top - middle : box.bottom < middle ? middle - box.bottom : 0;
          if (d < distance) [best, distance] = [number, d];
        }
        if (best !== current) showPage(best);
      });
    },
    { passive: true },
  );

  // scrolls the page so a spot (CSS pixels down a page) sits near the top of the screen
  const reveal = (number: number, offset = 0) => {
    const div = pageDiv(number);
    if (!div) return;
    const top = div.getBoundingClientRect().top + scrollY + offset - 16;
    scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const goTo = (page: number) => {
    page = Math.min(total, Math.max(1, page));
    if (isFull()) viewer.currentPageNumber = page;
    else {
      reveal(page);
      showPage(page);
    }
  };
  pageInput.addEventListener('change', () => {
    const page = parsePage(pageInput.value, total);
    if (page) goTo(page);
    pageInput.value = String(current);
  });
  pageInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') pageInput.dispatchEvent(new Event('change'));
  });
  pageInput.addEventListener('focus', () => pageInput.select());

  // ---- zoom ----
  const setScale = (value: string | number) => {
    if (typeof value === 'number') viewer.currentScale = clampZoom(value);
    else viewer.currentScaleValue = value;
  };
  eventBus.on('scalechanging', ({ scale }: { scale: number }) => {
    zoomLevel.textContent = `${Math.round(scale * 100)}%`;
    button('in').disabled = scale >= nextZoom(scale, 1) - 0.001;
    button('out').disabled = scale <= nextZoom(scale, -1) + 0.001;
  });
  const step = (direction: 1 | -1) => setScale(nextZoom(viewer.currentScale, direction));

  eventBus.on('pagesinit', () => {
    viewer.currentScaleValue = 'page-width';
  });

  // ctrl + wheel and a trackpad pinch zoom around the pointer
  scroller.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * (event.deltaMode === 1 ? 0.05 : 0.01));
      const scaleFactor = clampZoom(viewer.currentScale * factor) / viewer.currentScale;
      viewer.updateScale({ scaleFactor, origin: [event.clientX, event.clientY], drawingDelay: 300 });
    },
    { passive: false },
  );

  // two fingers pinch on touch screens, instead of zooming the whole page
  let pinch = 0;
  const spread = (touches: TouchList) =>
    Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
  scroller.addEventListener('touchstart', (event) => {
    pinch = event.touches.length === 2 ? spread(event.touches) : 0;
  }, { passive: true });
  scroller.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length !== 2 || !pinch) return;
      event.preventDefault();
      const distance = spread(event.touches);
      const scaleFactor = clampZoom((viewer.currentScale * distance) / pinch) / viewer.currentScale;
      const origin: [number, number] = [
        (event.touches[0].clientX + event.touches[1].clientX) / 2,
        (event.touches[0].clientY + event.touches[1].clientY) / 2,
      ];
      viewer.updateScale({ scaleFactor, origin, drawingDelay: 300 });
      pinch = distance;
    },
    { passive: false },
  );
  scroller.addEventListener('touchend', () => (pinch = 0));

  // a preset (page width, page fit) follows the window's width
  let lastWidth = 0;
  new ResizeObserver(() => {
    if (scroller.clientWidth === lastWidth) return;
    lastWidth = scroller.clientWidth;
    const value = viewer.currentScaleValue;
    if (PRESETS.includes(value)) viewer.currentScaleValue = value;
  }).observe(scroller);

  // ---- rotation (r, shift + r) ----
  const rotate = (by: number) => {
    viewer.pagesRotation = (viewer.pagesRotation + by + 360) % 360;
  };
  eventBus.on('rotationchanging', () => drawThumbs());

  // ---- search (ctrl + f) ----
  const findOptions = () => {
    const opt = (name: string) => $<HTMLInputElement>(`[data-opt="${name}"]`).checked;
    return { highlightAll: opt('highlightAll'), caseSensitive: opt('caseSensitive'), entireWord: opt('entireWord') };
  };
  const find = (type: string, findPrevious = false) => {
    if (!query.value) matches.textContent = '';
    eventBus.dispatch('find', {
      source: root,
      type,
      query: query.value,
      ...findOptions(),
      matchDiacritics: false,
      findPrevious,
    });
  };
  const openFind = () => {
    findBar.hidden = false;
    query.focus();
    query.select();
  };
  const closeFind = () => {
    findBar.hidden = true;
    eventBus.dispatch('findbarclose', { source: root });
    scroller.focus({ preventScroll: true });
  };
  query.addEventListener('input', () => find(''));
  query.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      find('again', event.shiftKey);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeFind();
    }
  });
  findBar.addEventListener('change', (event) => {
    const option = (event.target as HTMLInputElement).dataset.opt;
    if (option === 'highlightAll') find('highlightallchange');
    else if (option === 'caseSensitive') find('casesensitivitychange');
    else if (option === 'entireWord') find('entirewordchange');
  });
  const showMatches = ({ matchesCount }: { matchesCount?: { current: number; total: number } }) => {
    if (!query.value) return (matches.textContent = '');
    if (matchesCount) matches.textContent = matchesLabel(matchesCount.current, matchesCount.total);
  };
  eventBus.on('updatefindmatchescount', showMatches);
  eventBus.on('updatefindcontrolstate', showMatches);
  // PDF.js scrolls its own window to a match; on the page, the browser window has to move instead
  eventBus.on('updatetextlayermatches', () => {
    if (isFull() || findBar.hidden) return;
    requestAnimationFrame(() => {
      const hit = root.querySelector('.textLayer .highlight.selected');
      if (!hit) return;
      const box = hit.getBoundingClientRect();
      if (box.top < 80 || box.bottom > innerHeight - 40) hit.scrollIntoView({ block: 'center' });
    });
  });

  // ---- sidebar: thumbnails and bookmarks ----
  let thumbsDrawn = -1;
  async function drawThumbs() {
    if (side.hidden || thumbsDrawn === viewer.pagesRotation) return;
    thumbsDrawn = viewer.pagesRotation;
    thumbs.replaceChildren();
    for (let number = 1; number <= total; number++) {
      const page = await doc.getPage(number);
      const base = page.getViewport({ scale: 1, rotation: viewer.pagesRotation });
      const scale = (120 * Math.max(devicePixelRatio, 1)) / base.width;
      const viewport = page.getViewport({ scale, rotation: viewer.pagesRotation });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'pdfv-thumb';
      thumb.setAttribute('aria-label', `Page ${number}`);
      if (number === current) thumb.setAttribute('aria-current', 'page');
      thumb.append(canvas, Object.assign(document.createElement('span'), { className: 'mono', textContent: String(number) }));
      thumb.addEventListener('click', () => goTo(number));
      thumbs.append(thumb);
      await page.render({ canvas, viewport }).promise;
    }
  }

  // a bookmark's target: its page, and how far down that page (in CSS pixels at this zoom)
  type Dest = string | unknown[] | null;
  async function jumpTo(dest: Dest) {
    const explicit = typeof dest === 'string' ? await doc.getDestination(dest) : dest;
    if (!Array.isArray(explicit)) return;
    if (isFull()) return void linkService.goToDestination(explicit);
    const [ref, kind, ...args] = explicit as [unknown, { name: string }, ...(number | null)[]];
    const index = typeof ref === 'number' ? ref : await doc.getPageIndex(ref as never);
    const view = viewer.getPageView(index);
    if (!view) return;
    const top = kind?.name === 'XYZ' ? args[1] : ['FitH', 'FitBH'].includes(kind?.name) ? args[0] : null;
    const offset = typeof top === 'number' ? view.viewport.convertToViewportPoint(0, top)[1] : 0;
    reveal(index + 1, offset);
    showPage(index + 1);
  }

  const items = await doc.getOutline();
  const list = (entries: NonNullable<typeof items>): HTMLUListElement => {
    const ul = document.createElement('ul');
    for (const entry of entries) {
      const li = document.createElement('li');
      const link = document.createElement('button');
      link.type = 'button';
      link.textContent = entry.title;
      link.addEventListener('click', () => {
        if (entry.dest) void jumpTo(entry.dest as Dest);
        else if (entry.url) window.open(entry.url, '_blank', 'noopener');
      });
      li.append(link);
      if (entry.items?.length) li.append(list(entry.items));
      ul.append(li);
    }
    return ul;
  };
  if (items?.length) outline.append(list(items));
  else outline.textContent = 'This document has no bookmarks.';

  const toggleSide = () => {
    side.hidden = !side.hidden;
    button('side').setAttribute('aria-pressed', String(!side.hidden));
    drawThumbs();
  };
  side.querySelector('[role="tablist"]')!.addEventListener('click', (event) => {
    const tab = (event.target as Element).closest<HTMLButtonElement>('[role="tab"]');
    if (!tab) return;
    side.querySelectorAll<HTMLButtonElement>('[role="tab"]').forEach((other) => {
      const selected = other === tab;
      other.setAttribute('aria-selected', String(selected));
      other.tabIndex = selected ? 0 : -1;
      $<HTMLElement>(`#${other.getAttribute('aria-controls')}`).hidden = !selected;
    });
  });

  // ---- print, download, full screen ----
  async function print() {
    button('print').disabled = true;
    const sheet = document.createElement('div');
    sheet.className = 'pdfv-print';
    try {
      for (let number = 1; number <= total; number++) {
        const page = await doc.getPage(number);
        const viewport = page.getViewport({ scale: PRINT_DPI / 72 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, viewport, intent: 'print' }).promise;
        const img = new Image();
        img.src = canvas.toDataURL('image/png');
        img.alt = '';
        await img.decode();
        sheet.append(img);
      }
      document.body.append(sheet);
      document.documentElement.classList.add('pdfv-printing');
      const done = () => {
        document.documentElement.classList.remove('pdfv-printing');
        sheet.remove();
      };
      addEventListener('afterprint', done, { once: true });
      window.print();
    } finally {
      button('print').disabled = false;
    }
  }

  function download() {
    const link = Object.assign(document.createElement('a'), { href: url, download: fileName });
    document.body.append(link);
    link.click();
    link.remove();
  }

  let beforeFull = 'page-width';
  function toggleFull() {
    if (isFull()) document.exitFullscreen();
    else root.requestFullscreen().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => {
    const full = isFull();
    const toggle = button('full');
    toggle.innerHTML = full ? ICONS.exit : ICONS.full;
    toggle.setAttribute('aria-label', full ? 'Exit full screen' : 'Full screen');
    toggle.title = full ? 'Exit full screen' : 'Full screen';
    // a whole page on screen while presenting, and the reader's zoom back afterwards
    if (full) {
      beforeFull = viewer.currentScaleValue;
      fitHeight();
      viewer.currentScaleValue = 'page-fit';
      viewer.currentPageNumber = current;
    } else {
      viewer.currentScaleValue = beforeFull;
      scroller.scrollTop = 0;
      fitHeight();
    }
  });

  // ---- buttons and keys ----
  root.addEventListener('click', (event) => {
    const act = (event.target as Element).closest<HTMLButtonElement>('button[data-act]')?.dataset.act;
    const actions: Record<string, () => void> = {
      side: toggleSide,
      prev: () => goTo(current - 1),
      next: () => goTo(current + 1),
      in: () => step(1),
      out: () => step(-1),
      'find-prev': () => find('again', true),
      'find-next': () => find('again'),
      'find-close': closeFind,
      print: () => void print(),
      download,
      full: toggleFull,
    };
    if (act) actions[act]?.();
  });

  // shortcuts work while the viewer has focus, so they never take over the rest of the page
  root.addEventListener('keydown', (event) => {
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    if (mod && key === 'f') {
      event.preventDefault();
      return openFind();
    }
    if (mod && key === 'p') {
      event.preventDefault();
      return void print();
    }
    if (mod && (key === '+' || key === '=')) return event.preventDefault(), step(1);
    if (mod && key === '-') return event.preventDefault(), step(-1);
    if (mod && key === '0') return event.preventDefault(), setScale('page-width');
    if (mod || event.altKey) return;

    // single keys only where typing isn't happening
    const target = event.target as HTMLElement;
    if (target.closest('input, select, textarea')) return;
    const keys: Record<string, () => void> = {
      n: () => goTo(current + 1),
      j: () => goTo(current + 1),
      p: () => goTo(current - 1),
      k: () => goTo(current - 1),
      r: () => rotate(event.shiftKey ? -90 : 90),
      '+': () => step(1),
      '=': () => step(1),
      '-': () => step(-1),
      '0': () => setScale('page-width'),
    };
    const run = keys[key];
    if (run) {
      event.preventDefault();
      run();
    }
  });
}

start().catch((error) => {
  console.error(error);
  root.classList.add('failed');
  root.querySelector('.pdfv-stage')!.insertAdjacentHTML(
    'beforeend',
    '<p class="pdfv-error">The preview could not load. Use the link above to open the PDF.</p>',
  );
});
