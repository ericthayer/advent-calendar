import { h } from './dom.js';
import { grid, profileAt } from './grid.js';
import { reducedMotion } from './motion.js';
import { pixelSvg } from './pixel.js';
import { LOG_BOAT } from './sprites-santa-cruz.js';

/**
 * Log flume, a nod to the Boardwalk's log ride: a green trough on timber
 * trestles climbs to a rocky mountain, runs across the top, then drops into
 * a splash pool. A log boat rides it now and then. Original pixel art.
 */
const W = 220;
const H = 112;
/** [x, height] of the trough floor, in cells from the ground. */
const FLUME: readonly (readonly [number, number])[] = [
  [0, 34],
  [24, 34],
  [64, 96],
  [118, 96],
  [148, 10],
  [196, 8],
  [W - 1, 8],
];
const TOP_START = 64;
const POOL_X = 150;

const mountainTop = (x: number): number => (x < 44 || x > 140 ? 0 : Math.round(90 - ((x - 92) ** 2) / 26));

function art(): string[] {
  const g = grid(W, H);
  /* Rocky mountain under the top run */
  for (let x = 44; x <= 140; x += 1) {
    const top = mountainTop(x);
    if (top <= 0) continue;
    for (let y = 0; y <= top; y += 1) {
      const edge = y === top || x === 44 || x === 140;
      const crack = (x * 7 + y * 3) % 23 === 0 || (x + y * 2) % 31 === 0;
      g.set(x, y, edge ? 'k' : crack ? 'h' : (x + y) % 9 < 2 ? 'l' : 'g');
    }
  }
  /* Timber trestles where the trough is off the mountain */
  for (let x = 2; x < W; x += 10) {
    const floor = profileAt(FLUME, x);
    for (let y = Math.max(0, mountainTop(x), mountainTop(x + 1)); y < floor; y += 1) {
      g.set(x, y, 'x');
      g.set(x + 1, y, 'h');
    }
  }
  /* Splash pool */
  for (let x = POOL_X - 6; x < W; x += 1) {
    for (let y = 0; y <= 7; y += 1) g.set(x, y, y === 7 ? 'w' : y === 6 ? 'l' : (x + y) % 7 === 0 ? 'b' : 'n');
  }
  /* The trough itself */
  for (let x = 0; x < W; x += 1) {
    const y = profileAt(FLUME, x);
    g.set(x, y, 'k');
    g.set(x, y + 1, 'e');
    g.set(x, y + 2, 'e');
    g.set(x, y + 3, 'f');
    g.set(x, y + 4, 'k');
  }
  return g.rows();
}

function flumePath(cell: number): { d: string; top: number } {
  const pts: [number, number][] = [];
  for (let x = 0; x < W; x += 2) pts.push([x * cell, (H - 1 - (profileAt(FLUME, x) + 4)) * cell]);
  let total = 0;
  let topLen = 0;
  pts.forEach(([x, y], i) => {
    const prev = pts[i - 1];
    if (prev) total += Math.hypot(x - prev[0], y - prev[1]);
    if (x <= TOP_START * cell) topLen = total;
  });
  return { d: `M${pts.map(([x, y]) => `${x} ${y}`).join(' L')}`, top: topLen / total };
}

export interface LogRide {
  el: HTMLElement;
  /** Sends a log down the flume once. */
  ride(): Promise<void>;
}

export function logRide(cell = 4): LogRide {
  const { d, top } = flumePath(cell);
  const boat = h('span', { class: 'bw-logride__boat' }, pixelSvg(LOG_BOAT, { scale: 3 }));
  boat.style.setProperty('offset-path', `path('${d}')`);
  boat.style.setProperty('--top', `${(top * 100 + 6).toFixed(2)}%`);
  const splash = h('span', { class: 'bw-logride__splash' });
  splash.style.setProperty('--pool-x', `${POOL_X * cell}px`);
  const el = h(
    'div',
    { class: 'bw-logride', 'aria-hidden': 'true' },
    pixelSvg(art(), { scale: cell, className: 'bw-logride__art' }),
    boat,
    splash,
    h('span', { class: 'bw-logride__sign' }, 'LOGGER’S REVENGE'),
  );
  el.style.setProperty('--logride-w', `${W * cell}px`);
  el.style.setProperty('--logride-h', `${H * cell}px`);

  let running: Promise<void> | null = null;
  const ride = (): Promise<void> => {
    if (running) return running;
    if (reducedMotion() || typeof boat.animate !== 'function') return Promise.resolve();
    boat.toggleAttribute('riding', true);
    const lap = boat.animate(
      [
        { offsetDistance: '0%' },
        { offsetDistance: `${(top * 100).toFixed(2)}%`, offset: 0.45 },
        { offsetDistance: `${(top * 100 + 18).toFixed(2)}%`, offset: 0.72, easing: 'ease-in' },
        { offsetDistance: '100%' },
      ],
      { duration: 8000, easing: 'linear' },
    );
    window.setTimeout(() => {
      splash.toggleAttribute('splashing', true);
      window.setTimeout(() => splash.toggleAttribute('splashing', false), 900);
    }, 8000 * 0.83);
    running = lap.finished
      .catch(() => undefined)
      .then(() => {
        boat.toggleAttribute('riding', false);
        running = null;
      });
    return running;
  };
  return { el, ride };
}
