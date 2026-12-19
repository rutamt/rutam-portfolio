// Shows the resume on the page. Desktop browsers have a PDF viewer that works in a
// frame; phones mostly don't (Android shows nothing, iOS crops), so they get PDF.js.
const viewer = document.querySelector<HTMLElement>('.viewer')!;
const url = viewer.dataset.resume!;

function embed() {
  const frame = document.createElement('iframe');
  frame.title = 'Resume';
  frame.src = `${url}#view=FitH&navpanes=0`;
  viewer.append(frame);
}

async function draw() {
  // loaded only when needed; the legacy build covers older phones
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdfjs.getDocument({ url }).promise;
  for (let number = 1; number <= doc.numPages; number++) {
    const page = await doc.getPage(number);
    // twice the layout width, so pinch-zoom stays readable
    const scale = (viewer.clientWidth * Math.max(devicePixelRatio, 2)) / page.getViewport({ scale: 1 }).width;
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `Resume, page ${number} of ${doc.numPages}`);
    viewer.append(canvas);
    await page.render({ canvas, viewport }).promise;
  }
}

if (navigator.pdfViewerEnabled && matchMedia('(pointer: fine)').matches) embed();
else {
  draw().catch(() => {
    viewer.textContent = 'The preview could not load. Use the links above to read the PDF.';
  });
}
