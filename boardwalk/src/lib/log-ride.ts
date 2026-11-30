import { h } from './dom.js';
import { grid, profileAt } from './grid.js';
import { reducedMotion } from './motion.js';
import { pixelSvg } from './pixel.js';
import { LOG_BOAT } from './sprites-santa-cruz.js';

/**
 * Log flume in the spirit of the Boardwalk's Cave Train corner: a green
 * trough on green steel pillars climbs out past a low rock outcrop with a
 * cave mouth (it fills the gap after the Dec 2 shop) and a pinwheel sign, runs high over the shops, then
 * drops behind the Dec 5 shop into a splash pool. Original pixel art.
 */
const W = 270;
const H = 118;
/** [x, height] of the trough floor, in cells from the ground. */
const FLUME: readonly (readonly [number, number])[] = [
  [0, 30],
  [14, 30],
  [44, 106],
  [120, 106],
  [138, 98],
  [160, 106],
  [204, 106],
  [246, 8],
  [W - 1, 8],
];
/** Where the boat waits at the top, and where the big drop starts. */
const TOP_START = 50;
const DROP_START = 204;
const POOL_X = 244;
/** Rock outcrop and pinwheel, centred in the gap after the Dec 2 shop. */
const ROCK_X = 75;
const WHEEL: readonly [number, number, number] = [ROCK_X, 94, 11];

const rockTop = (x: number): number => {
  const d = x - ROCK_X;
  if (Math.abs(d) > 26) return 0;
  return Math.max(0, Math.round(64 - (d * d) / 11 + (Math.floor(x / 4) % 2)));
};

function art(): string[] {
  const g = grid(W, H);
  /* Low rock outcrop with a dark cave mouth and a little track coming out */
  for (let x = ROCK_X - 26; x <= ROCK_X + 26; x += 1) {
    const top = rockTop(x);
    for (let y = 0; y <= top; y += 1) {
      const crack = (x * 7 + y * 3) % 23 === 0 || (x + y * 2) % 31 === 0;
      const d = x - ROCK_X;
      const cave = Math.abs(d) <= 9 && y < 16 + Math.sqrt(Math.max(0, 81 - d * d)) * 1.1;
      const lip = Math.abs(d) <= 10 && !cave && y < 18 + Math.sqrt(Math.max(0, 100 - d * d)) * 1.1;
      g.set(x, y, y === top ? 'k' : cave ? 'k' : lip ? 'h' : crack ? 'h' : (x + y) % 9 < 2 ? 'l' : 'g');
    }
  }
  g.rect(ROCK_X - 16, 0, ROCK_X + 16, 1, 'h');
  for (let x = ROCK_X - 16; x <= ROCK_X + 16; x += 3) g.set(x, 1, 'k');
  /* Pinwheel sign on a post above the rock */
  const [wx, wy, wr] = WHEEL;
  g.rect(wx, rockTop(wx), wx + 1, wy, 'k');
  for (let x = wx - wr; x <= wx + wr; x += 1) {
    for (let y = wy - wr; y <= wy + wr; y += 1) {
      const r = Math.hypot(x - wx, y - wy);
      if (r > wr + 0.4) continue;
      const a = Math.atan2(y - wy, x - wx) + Math.PI;
      if (r > wr - 0.8) g.set(x, y, 'k');
      else if (r > wr - 2.2) g.set(x, y, Math.floor((a / (2 * Math.PI)) * 24) % 2 === 0 ? 'w' : 'y');
      else if (r < 1.6) g.set(x, y, 'y');
      else g.set(x, y, Math.floor(((a + r * 0.32) / (2 * Math.PI)) * 12) % 2 === 0 ? 'p' : 'v');
    }
  }
  /* Green steel pillars wherever the trough is above the ground */
  for (let x = 6; x < W; x += 18) {
    const floor = profileAt(FLUME, x);
    if (Math.abs(x - wx) < wr + 3) continue;
    for (let y = rockTop(x); y < floor; y += 1) {
      g.set(x, y, 'k');
      g.set(x + 1, y, 'e');
      g.set(x + 2, y, 'f');
      g.set(x + 3, y, 'k');
    }
    g.rect(x - 1, floor - 1, x + 4, floor - 1, 'k');
  }
  /* Splash pool */
  for (let x = POOL_X - 8; x < W; x += 1) {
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

function flumePath(cell: number): { d: string; top: number; drop: number } {
  const pts: [number, number][] = [];
  for (let x = 0; x < W; x += 2) pts.push([x * cell, (H - 1 - (profileAt(FLUME, x) + 4)) * cell]);
  let total = 0;
  let topLen = 0;
  let dropLen = 0;
  pts.forEach(([x, y], i) => {
    const prev = pts[i - 1];
    if (prev) total += Math.hypot(x - prev[0], y - prev[1]);
    if (x <= TOP_START * cell) topLen = total;
    if (x <= DROP_START * cell) dropLen = total;
  });
  return { d: `M${pts.map(([x, y]) => `${x} ${y}`).join(' L')}`, top: topLen / total, drop: dropLen / total };
}

export interface LogRide {
  el: HTMLElement;
  /** Sends a log down the flume once. */
  ride(): Promise<void>;
}

export function logRide(cell = 4): LogRide {
  const { d, top, drop } = flumePath(cell);
  const boat = h('span', { class: 'bw-logride__boat' }, pixelSvg(LOG_BOAT, { scale: 3 }));
  boat.style.setProperty('offset-path', `path('${d}')`);
  boat.style.setProperty('--top', `${(top * 100 + 6).toFixed(2)}%`);
  /* Spray column plus drops that arc up over the Dec 5 shop */
  const drops = Array.from({ length: 12 }, (_, i) => {
    const dropEl = h('span', { class: 'bw-logride__drop' });
    const side = i % 2 === 0 ? -1 : 1;
    dropEl.style.setProperty('--dx', `${side * (20 + ((i * 37) % 110))}px`);
    dropEl.style.setProperty('--dy', `${-(260 + ((i * 53) % 170))}px`);
    dropEl.style.setProperty('--t', `${(i % 4) * 60}ms`);
    return dropEl;
  });
  const splash = h('span', { class: 'bw-logride__splash' }, h('span', { class: 'bw-logride__spray' }), ...drops);
  splash.style.setProperty('--pool-x', `${POOL_X * cell}px`);
  const el = h(
    'div',
    { class: 'bw-logride', 'aria-hidden': 'true' },
    pixelSvg(art(), { scale: cell, className: 'bw-logride__art' }),
    boat,
    splash,
    h('span', { class: 'bw-logride__cave' }, 'CAVE TRAIN ADVENTURE'),
    h('span', { class: 'bw-logride__sign' }, 'LOGGER’S REVENGE'),
  );
  el.style.setProperty('--logride-w', `${W * cell}px`);
  el.style.setProperty('--logride-h', `${H * cell}px`);
  el.style.setProperty('--rock-x', `${ROCK_X * cell}px`);
  el.style.setProperty('--drop-x', `${DROP_START * cell}px`);

  let running: Promise<void> | null = null;
  const ride = (): Promise<void> => {
    if (running) return running;
    if (reducedMotion() || typeof boat.animate !== 'function') return Promise.resolve();
    boat.toggleAttribute('riding', true);
    const lap = boat.animate(
      [
        { offsetDistance: '0%' },
        { offsetDistance: `${(top * 100).toFixed(2)}%`, offset: 0.35 },
        { offsetDistance: `${(drop * 100).toFixed(2)}%`, offset: 0.8, easing: 'ease-in' },
        { offsetDistance: '100%' },
      ],
      { duration: 8000, easing: 'linear' },
    );
    window.setTimeout(() => {
      splash.toggleAttribute('splashing', true);
      window.setTimeout(() => splash.toggleAttribute('splashing', false), 1400);
    }, 8000 * 0.93);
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
