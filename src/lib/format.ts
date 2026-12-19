export function formatMonth(d: Date): string {
  return `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Takes 'YYYY-MM' strings; a null end means the position is current. */
export function formatRange(start: string, end: string | null): string {
  const dotted = (ym: string) => ym.replace('-', '.');
  return `${dotted(start)} – ${end ? dotted(end) : 'now'}`;
}
