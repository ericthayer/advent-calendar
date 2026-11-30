import { h } from './dom.js';
import { grid, profileAt } from './grid.js';
import { reducedMotion } from './motion.js';
import { pixelSvg } from './pixel.js';
import { LOG_BOAT } from './sprites-santa-cruz.js';

/**
 * Log flume in the spirit of the Boardwalk's Cave Train corner: a covered
 * loading station with a line of riders waiting, perched above the Dec 1
 * shop, then a green trough on green steel pillars climbs past a low rock
 * outcrop with a cave mouth (the gap after the Dec 2 shop), runs high over
 * the shops, and drops behind the Dec 5 shop into a splash pool. Original
 * pixel art.
 */
const W = 330;
const H = 118;
/** Loading station: trough height and length, high enough to peek over the Dec 1 awning. */
const STATION_Y = 66;
const STATION_END = 50;
/** [x, height] of the trough floor, in cells from the ground. */
const FLUME: readonly (readonly [number, number])[] = [
  [0, STATION_Y],
  [STATION_END, STATION_Y],
  [104, 106],
  [180, 106],
  [198, 98],
  [220, 106],
  [264, 106],
  [306, 8],
  [W - 1, 8],
];
/** Where the boat waits at the top, and where the big drop starts. */
const TOP_START = 110;
const DROP_START = 264;
const POOL_X = 304;
/** Rock outcrop, centred in the gap after the Dec 2 shop. */
const ROCK_X = 135;

const rockTop = (x: number): number => {
  const d = x - ROCK_X;
  if (Math.abs(d) > 26) return 0;
  return Math.max(0, Math.round(64 - (d * d) / 11 + (Math.floor(x / 4) % 2)));
};

/** Shirt colours for the riders waiting in line. */
const QUEUE = ['r', 'b', 'y', 'e', 'p', 'v', 'r', 'w'] as const;

/** Covered loading platform with riders lined up beside the trough. */
function station(g: ReturnType<typeof grid>): void {
  const deck = STATION_Y + 5;
  const roof = deck + 16;
  /* Deck, posts and a striped roof */
  g.rect(0, deck - 1, STATION_END + 2, deck - 1, 'h');
  for (const x of [1, Math.floor(STATION_END / 2), STATION_END]) g.rect(x, deck, x, roof - 1, 'k');
  for (let x = -1; x <= STATION_END + 3; x += 1) {
    g.set(x, roof, 'k');
    g.set(x, roof + 1, Math.floor(x / 4) % 2 ? 'w' : 'e');
    g.set(x, roof + 2, Math.floor(x / 4) % 2 ? 'w' : 'e');
    g.set(x, roof + 3, 'k');
  }
  /* Riders in line, facing the loading end */
  QUEUE.forEach((shirt, i) => {
    const x = 4 + i * 5;
    const hair = i % 3 === 0 ? 'y' : i % 3 === 1 ? 'h' : 'k';
    g.rect(x, deck, x, deck + 2, 'n');
    g.rect(x + 2, deck, x + 2, deck + 2, 'n');
    g.rect(x, deck + 3, x + 2, deck + 6, shirt);
    g.rect(x, deck + 7, x + 2, deck + 8, 's');
    g.rect(x, deck + 9, x + 2, deck + 9, hair);
    if (i % 4 === 1) g.set(x + 3, deck + 6, 's');
  });
  /* Stair down the back for the line to climb */
  for (let i = 0; i < STATION_Y; i += 3) g.rect(-1, i, 0, i, 'h');
}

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
  /* Green steel pillars wherever the trough is above the ground */
  for (let x = 6; x < W; x += 18) {
    const floor = profileAt(FLUME, x);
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
  station(g);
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
    h('span', { class: 'bw-logride__sign' }, 'LOGGER’S REVENGE'),
  );
  el.style.setProperty('--logride-w', `${W * cell}px`);
  el.style.setProperty('--logride-h', `${H * cell}px`);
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
