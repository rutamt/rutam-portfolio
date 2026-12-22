// Pure helpers for the video player (src/scripts/video-player.ts).

const TICK_STEPS = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300];

// 12.40 s, or 1:02.40 past a minute
export function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  if (seconds < 60) return `${seconds.toFixed(2)} s`;
  const m = Math.floor(seconds / 60);
  return `${m}:${(seconds - m * 60).toFixed(2).padStart(5, '0')}`;
}

// a tick spacing that keeps the ruler's labels at least `minGap` pixels apart
export function tickStep(duration: number, width: number, minGap = 64) {
  if (!(duration > 0) || !(width > 0)) return 1;
  return TICK_STEPS.find((step) => (step / duration) * width >= minGap) ?? TICK_STEPS[TICK_STEPS.length - 1];
}

// a square wave with `cycles` periods across a 0..cycles*2 by 0..10 box
export function clockPath(cycles: number) {
  let d = 'M0 9';
  for (let i = 0; i < cycles; i++) d += `V1H${i * 2 + 1}V9H${i * 2 + 2}`;
  return d;
}
