// The video player: a case-study video gets controls in the style of Vivado's simulator.
// A toolbar has restart, run and break, the time sits where the cursor value would, and the
// seek bar is a waveform window: a time ruler, a clock trace that turns green as it plays,
// and the yellow time cursor. Without this script the browser's own controls stay.

import { clockPath, formatTime, tickStep } from '../lib/player';

const icon = (d: string, filled = false) =>
  `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"${filled ? ' class="filled"' : ''}><path d="${d}" /></svg>`;
const ICONS = {
  restart: icon('M3.5 3v10M13 3.5v9L6 8z', true),
  run: icon('M4.5 3v10l8.5-5z', true),
  brk: icon('M5 3.5v9M11 3.5v9'),
  full: icon('M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10'),
  exit: icon('M6 2.5V6H2.5M13.5 6H10V2.5M10 13.5V10h3.5M2.5 10H6v3.5'),
};
const SPEEDS = [1, 2, 0.5];

function enhance(player: HTMLElement) {
  const found = player.querySelector('video');
  if (!found || player.classList.contains('ready')) return;
  const video: HTMLVideoElement = found;
  video.controls = false;
  player.classList.add('ready');
  player.setAttribute('role', 'group');
  player.setAttribute('aria-label', 'Video player');
  const file = new URL(video.currentSrc || video.src, location.href).pathname.split('/').pop() ?? 'video';

  player.insertAdjacentHTML(
    'beforeend',
    `<button type="button" class="player-start mono" data-act="toggle" tabindex="-1" aria-hidden="true">${ICONS.run}run</button>
    <div class="player-toolbar">
      <button type="button" data-act="restart" aria-label="Restart" title="Restart">${ICONS.restart}</button>
      <button type="button" data-act="toggle" class="player-toggle" aria-label="Run" title="Run">${ICONS.run}</button>
      <span class="player-sep" aria-hidden="true"></span>
      <span class="player-time mono"><span class="player-now">0.00 s</span><span class="player-total"></span></span>
      <span class="player-file mono" aria-hidden="true">${file}</span>
      <button type="button" data-act="speed" class="player-speed mono" aria-label="Playback speed, 1 times" title="Playback speed">1\u00d7</button>
      <button type="button" data-act="full" class="player-full" aria-label="Full screen" title="Full screen">${ICONS.full}</button>
    </div>
    <div class="player-wave mono">
      <span class="player-name" aria-hidden="true"></span>
      <div class="player-ruler" aria-hidden="true"></div>
      <span class="player-name" aria-hidden="true">clk</span>
      <div class="player-track" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0">
        <svg class="player-trace" viewBox="0 0 1 10" preserveAspectRatio="none" aria-hidden="true"><path /></svg>
        <svg class="player-trace played" viewBox="0 0 1 10" preserveAspectRatio="none" aria-hidden="true"><path /></svg>
      </div>
      <div class="player-cursor" aria-hidden="true"><span class="player-flag"></span></div>
    </div>`,
  );

  const $ = <T extends Element>(selector: string) => player.querySelector<T>(selector)!;
  const toggle = $<HTMLButtonElement>('.player-toggle');
  const now = $<HTMLElement>('.player-now');
  const total = $<HTMLElement>('.player-total');
  const speed = $<HTMLButtonElement>('.player-speed');
  const full = $<HTMLButtonElement>('.player-full');
  const ruler = $<HTMLElement>('.player-ruler');
  const track = $<HTMLElement>('.player-track');
  const traces = player.querySelectorAll<SVGSVGElement>('.player-trace');
  const played = $<SVGSVGElement>('.player-trace.played');
  const cursor = $<HTMLElement>('.player-cursor');
  const flag = $<HTMLElement>('.player-flag');

  const duration = () => (Number.isFinite(video.duration) ? video.duration : 0);

  function draw() {
    const d = duration();
    const t = video.currentTime;
    const p = d ? Math.min(1, t / d) : 0;
    now.textContent = formatTime(t);
    flag.textContent = formatTime(t);
    cursor.style.setProperty('--p', String(p));
    played.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`;
    track.setAttribute('aria-valuenow', t.toFixed(1));
    track.setAttribute('aria-valuetext', `${Math.round(t)} of ${Math.round(d)} seconds`);
  }

  // the ruler and the clock are redrawn when the duration is known and when the width changes
  function layout() {
    const d = duration();
    const width = track.clientWidth;
    if (!d || !width) return;
    total.textContent = ` / ${formatTime(d)}`;
    track.setAttribute('aria-valuemax', d.toFixed(1));

    const step = tickStep(d, width);
    const ticks: string[] = [];
    for (let s = 0; s <= d + 1e-6; s += step) {
      const label = step < 1 ? s.toFixed(1) : String(Math.round(s));
      ticks.push(`<span style="left: ${(s / d) * 100}%">${label} s</span>`);
    }
    ruler.innerHTML = ticks.join('');

    const cycles = Math.max(8, Math.round(width / 28));
    traces.forEach((svg) => {
      svg.setAttribute('viewBox', `0 0 ${cycles * 2} 10`);
      svg.querySelector('path')!.setAttribute('d', clockPath(cycles));
    });
    draw();
  }

  function sync() {
    const running = !video.paused;
    player.classList.toggle('running', running);
    toggle.innerHTML = running ? ICONS.brk : ICONS.run;
    toggle.setAttribute('aria-label', running ? 'Break' : 'Run');
    toggle.title = running ? 'Break' : 'Run';
  }

  let frame = 0;
  const tick = () => {
    draw();
    if (!video.paused) frame = requestAnimationFrame(tick);
  };

  video.addEventListener('play', () => {
    sync();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  });
  video.addEventListener('pause', sync);
  video.addEventListener('ended', sync);
  video.addEventListener('seeked', draw);
  video.addEventListener('loadedmetadata', layout);
  video.addEventListener('durationchange', layout);
  new ResizeObserver(layout).observe(track);
  if (video.readyState >= 1) layout();

  const play = () => {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  video.addEventListener('click', play);

  player.addEventListener('click', (event) => {
    const act = (event.target as Element).closest<HTMLButtonElement>('button')?.dataset.act;
    if (act === 'toggle') play();
    else if (act === 'restart') {
      video.currentTime = 0;
      draw();
    } else if (act === 'speed') {
      const next = SPEEDS[(SPEEDS.indexOf(video.playbackRate) + 1) % SPEEDS.length];
      video.playbackRate = next;
      speed.textContent = `${next}\u00d7`;
      speed.setAttribute('aria-label', `Playback speed, ${next} times`);
    } else if (act === 'full') fullscreen();
  });

  function fullscreen() {
    if (document.fullscreenElement) return void document.exitFullscreen();
    if (player.requestFullscreen) return void player.requestFullscreen().catch(() => {});
    // iPhone Safari can only put the video itself full screen
    (video as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.();
  }

  document.addEventListener('fullscreenchange', () => {
    const on = document.fullscreenElement === player;
    full.innerHTML = on ? ICONS.exit : ICONS.full;
    full.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    full.title = on ? 'Exit full screen' : 'Full screen';
  });

  // seeking: press or drag on the waveform, like moving the time cursor
  const seekTo = (clientX: number) => {
    const box = track.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    video.currentTime = p * duration();
    draw();
  };
  track.addEventListener('pointerdown', (event) => {
    track.setPointerCapture(event.pointerId);
    player.classList.add('scrubbing');
    seekTo(event.clientX);
  });
  track.addEventListener('pointermove', (event) => {
    if (track.hasPointerCapture(event.pointerId)) seekTo(event.clientX);
  });
  const release = () => player.classList.remove('scrubbing');
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);

  // keys work anywhere in the player (clicking the video or a button focuses it); the seek bar
  // keeps its finer 1 s steps, elsewhere the arrows jump 2 s (5 s with Shift); videos here are short
  player.tabIndex = -1;
  video.addEventListener('click', () => player.focus({ preventScroll: true }));
  player.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as Element;
    // buttons keep their own Space and Enter
    if (target.closest('button') && (event.key === ' ' || event.key === 'Enter')) return;
    const d = duration();
    const onTrack = target === track;
    const step = event.shiftKey ? 5 : onTrack ? 1 : 2;
    let next: number | undefined;
    if (event.key === 'ArrowLeft') next = video.currentTime - step;
    else if (event.key === 'ArrowRight') next = video.currentTime + step;
    else if (onTrack && (event.key === 'ArrowDown' || event.key === 'PageDown')) next = video.currentTime - (event.key === 'PageDown' ? 5 : 1);
    else if (onTrack && (event.key === 'ArrowUp' || event.key === 'PageUp')) next = video.currentTime + (event.key === 'PageUp' ? 5 : 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = d;
    else if (event.key === ' ' || event.key === 'k') {
      event.preventDefault();
      return play();
    }
    if (next === undefined) return;
    event.preventDefault();
    video.currentTime = Math.min(d, Math.max(0, next));
    draw();
  });

  sync();
  draw();
}

document.querySelectorAll<HTMLElement>('[data-player]').forEach(enhance);
