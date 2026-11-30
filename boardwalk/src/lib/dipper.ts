import { h } from './dom.js';
import { reducedMotion } from './motion.js';
import { pixelSvg } from './pixel.js';
import { COASTER_CAR } from './sprites-santa-cruz.js';

/**
 * Wooden coaster, a nod to the Santa Cruz Giant Dipper (1924). Drawn
 * procedurally on a pixel grid: white bents and ledgers, silver cross
 * bracing, a red top rail. Original art, no park assets.
 */

const W = 300;
const H = 118;
/** [x, height] keypoints of the top rail, in grid cells from the ground. */
const PROFILE: readonly (readonly [number, number])[] = [
  [0, 22],
  [18, 22],
  [70, 108],
  [96, 14],
  [134, 78],
  [164, 16],
  [200, 60],
  [226, 18],
  [256, 42],
  [280, 20],
  [W - 1, 20],
];
/** Index into PROFILE of the lift hill crest, where the lap speeds up. */
const CREST = 2;

function railAt(x: number): number {
  for (let i = 1; i < PROFILE.length; i += 1) {
    const [x1, y1] = PROFILE[i] as readonly [number, number];
    const [x0, y0] = PROFILE[i - 1] as readonly [number, number];
    if (x <= x1) {
      const t = (x - x0) / (x1 - x0 || 1);
      return Math.round(y0 + (y1 - y0) * (1 - Math.cos(t * Math.PI)) / 2);
    }
  }
  return PROFILE[PROFILE.length - 1]?.[1] ?? 0;
}

function lattice(x: number, y: number): string {
  const lx = x % 6;
  const ly = y % 10;
  if (lx === 0) return 'w';
  if (lx === 1) return 'l';
  if (ly === 0) return 'w';
  if (ly === 1) return 'g';
  const flip = (Math.floor(x / 6) + Math.floor(y / 10)) % 2 === 0;
  const d = Math.round((flip ? ly : 9 - ly) * 0.6);
  return d === lx ? 'l' : '.';
}

let cachedGrid: string[] | null = null;

function grid(): string[] {
  if (cachedGrid) return cachedGrid;
  const rows: string[][] = Array.from({ length: H }, () => Array<string>(W).fill('.'));
  for (let x = 0; x < W; x += 1) {
    const top = railAt(x);
    for (let y = 0; y <= top + 1; y += 1) {
      const row = rows[H - 1 - y];
      if (!row) continue;
      if (y === top + 1) row[x] = 'k';
      else if (y >= top - 1) row[x] = 'r';
      else if (y === top - 2) row[x] = 'k';
      else row[x] = lattice(x, y);
    }
  }
  cachedGrid = rows.map((r) => r.join(''));
  return cachedGrid;
}

/** The rail as an SVG path in px at the given cell size, for offset-path. */
function railPath(cell: number): { d: string; crest: number } {
  const pts: [number, number][] = [];
  for (let x = 0; x < W; x += 2) pts.push([x * cell, (H - 1 - railAt(x)) * cell]);
  let total = 0;
  let crestLen = 0;
  const crestX = (PROFILE[CREST]?.[0] ?? 0) * cell;
  pts.forEach(([x, y], i) => {
    const prev = pts[i - 1];
    if (prev) total += Math.hypot(x - prev[0], y - prev[1]);
    if (x <= crestX) crestLen = total;
  });
  return { d: `M${pts.map(([x, y]) => `${x} ${y}`).join(' L')}`, crest: crestLen / total };
}

export interface Dipper {
  el: HTMLElement;
  /** Sends the train around once; `scream` shows the riders' bubble. */
  ride(scream?: boolean): Promise<void>;
}

/**
 * Builds the coaster. `cell` is the CSS px per grid cell. With `sign`, a
 * clickable marquee sits on the lift hill and calls `onSign`.
 */
export function giantDipper(cell = 4, onSign?: () => void): Dipper {
  const art = pixelSvg(grid(), { scale: cell, className: 'bw-dipper__art' });
  const { d, crest } = railPath(cell);
  const cars = [0, 1, 2].map(() => pixelSvg(COASTER_CAR, { scale: Math.max(2, cell - 1) }));
  const train = h('span', { class: 'bw-dipper__train' }, ...cars, h('span', { class: 'bw-dipper__scream' }, 'AAAH!'));
  train.style.setProperty('offset-path', `path('${d}')`);

  const el = h('div', { class: 'bw-dipper', 'aria-hidden': 'true' }, art, train);
  el.style.setProperty('--dipper-w', `${W * cell}px`);
  el.style.setProperty('--dipper-h', `${H * cell}px`);
  el.style.setProperty('--crest-x', `${(PROFILE[CREST]?.[0] ?? 0) * cell}px`);
  train.style.setProperty('--crest', `${(crest * 100).toFixed(2)}%`);

  if (onSign) {
    /* Arched marquee: crown plate, chaser-bulb frame, sunburst board. */
    const sign = h(
      'button',
      { type: 'button', class: 'bw-dipper__sign bw-marquee', tabindex: -1 },
      h('span', { class: 'bw-marquee__crown' }, 'SANTA CRUZ'),
      h(
        'span',
        { class: 'bw-marquee__frame' },
        h(
          'span',
          { class: 'bw-marquee__board' },
          h('span', { class: 'bw-marquee__giant' }, 'GIANT'),
          h('span', { class: 'bw-marquee__dipper' }, 'DIPPER'),
        ),
      ),
    );
    sign.addEventListener('click', onSign);
    el.append(sign);
  }

  let running: Promise<void> | null = null;
  const ride = (scream = true): Promise<void> => {
    if (scream) train.toggleAttribute('screaming', true);
    if (running) return running;
    if (reducedMotion() || typeof train.animate !== 'function') {
      window.setTimeout(() => train.toggleAttribute('screaming', false), 1800);
      return Promise.resolve();
    }
    train.toggleAttribute('riding', true);
    const lap = train.animate(
      [
        { offsetDistance: '0%', opacity: 1 },
        { offsetDistance: `${(crest * 100).toFixed(2)}%`, opacity: 1, offset: 0.42, easing: 'ease-in' },
        { offsetDistance: '96%', opacity: 1, offset: 0.94 },
        { offsetDistance: '100%', opacity: 0 },
      ],
      { duration: 7200, easing: 'linear' },
    );
    running = lap.finished
      .catch(() => undefined)
      .then(() => {
        train.toggleAttribute('riding', false);
        train.toggleAttribute('screaming', false);
        running = null;
      });
    return running;
  };

  return { el, ride };
}
