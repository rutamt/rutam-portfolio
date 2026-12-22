// Pure helpers for the PDF viewer (src/scripts/resume-viewer.ts).

// the levels the zoom buttons and keys step through, as fractions of actual size
export const ZOOM_LEVELS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4];
export const MIN_ZOOM = ZOOM_LEVELS[0];
export const MAX_ZOOM = ZOOM_LEVELS[ZOOM_LEVELS.length - 1];

// the next level up (1) or down (-1) from any scale, even one between levels
export function nextZoom(scale: number, direction: 1 | -1) {
  if (direction > 0) return ZOOM_LEVELS.find((level) => level > scale * 1.001) ?? MAX_ZOOM;
  return [...ZOOM_LEVELS].reverse().find((level) => level < scale * 0.999) ?? MIN_ZOOM;
}

export function clampZoom(scale: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale));
}

// what a typed page number means: a page in range, or null to put the current one back
export function parsePage(text: string, total: number) {
  const page = Number(text.trim());
  if (!text.trim() || !Number.isInteger(page) || total < 1) return null;
  return Math.min(total, Math.max(1, page));
}

const PAPERS: [string, number, number, 'in' | 'mm'][] = [
  ['Letter', 612, 792, 'in'],
  ['Legal', 612, 1008, 'in'],
  ['Tabloid', 792, 1224, 'in'],
  ['A3', 842, 1191, 'mm'],
  ['A4', 595, 842, 'mm'],
  ['A5', 420, 595, 'mm'],
];

// a page size in PDF points (1/72 in) as words: "Letter, 8.5 × 11 in", "A4, 210 × 297 mm"
export function paperSize(width: number, height: number) {
  const [w, h] = [Math.min(width, height), Math.max(width, height)];
  const paper = PAPERS.find(([, pw, ph]) => Math.abs(pw - w) <= 2 && Math.abs(ph - h) <= 2);
  const unit = paper ? paper[3] : 'in';
  const fmt = (pt: number) => (unit === 'mm' ? String(Math.round((pt / 72) * 25.4)) : String(Math.round((pt / 72) * 100) / 100));
  // the orientation as the page stands, not as the paper is named
  const size = `${fmt(width)} \u00d7 ${fmt(height)} ${unit}`;
  return paper ? `${paper[0]}, ${size}` : size;
}

// 52 KB, 1.4 MB
export function fileSize(bytes: number) {
  if (!(bytes > 0)) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// the search result line: "2 of 5 matches", "1 match", "No matches"
export function matchesLabel(current: number, total: number) {
  if (total < 1) return 'No matches';
  if (total === 1) return '1 match';
  return current > 0 ? `${current} of ${total} matches` : `${total} matches`;
}
