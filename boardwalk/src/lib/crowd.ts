import { config } from '../config.js';
import { h } from './dom.js';
import { grid, type Grid } from './grid.js';
import { pixelSvg } from './pixel.js';

/**
 * Background crowd: small groups of park-goers standing in the gaps between
 * the shops, drawn at the same distance scale as the log ride queue. Groups
 * are wider than the gap, so the outer figures tuck behind the shops.
 * Decorative only (aria-hidden, no hit testing).
 */
const W = 26;
const H = 15;
const SHIRTS = ['r', 'b', 'y', 'e', 'p', 'v', 'w', 'f'] as const;
const HAIR = ['k', 'h', 'y', 'x'] as const;
const BALLOONS = ['r', 'p', 'b', 'y'] as const;

/** Small deterministic hash so the crowd is the same on every visit. */
function rand(seed: number): () => number {
  let t = seed * 2654435761;
  return () => {
    t = Math.imul(t ^ (t >>> 15), 2246822507) ^ Math.imul(t ^ (t >>> 13), 3266489909);
    return ((t ^= t >>> 16) >>> 0) / 4294967296;
  };
}

function pick<T>(list: readonly T[], r: () => number): T {
  return list[Math.floor(r() * list.length)] as T;
}

/** One figure, 3 cells wide; kids are 2 rows shorter. Returns hand height. */
function person(g: Grid, x: number, kid: boolean, r: () => number): number {
  const leg = kid ? 1 : 2;
  const top = leg + (kid ? 3 : 4);
  g.rect(x, 0, x, leg, 'n');
  g.rect(x + 2, 0, x + 2, leg, 'n');
  g.rect(x, leg + 1, x + 2, top, pick(SHIRTS, r));
  g.rect(x, top + 1, x + 2, top + 2, 's');
  g.rect(x, top + 3, x + 2, top + 3, pick(HAIR, r));
  if (r() < 0.25) g.rect(x - 1, top + 4, x + 3, top + 4, pick(['r', 'b', 'w'] as const, r));
  return top - 1;
}

function group(seed: number): string[] {
  const r = rand(seed + 1);
  const g = grid(W, H);
  const count = 2 + Math.floor(r() * 3);
  let x = 1 + Math.floor(r() * 3);
  for (let i = 0; i < count && x < W - 3; i += 1) {
    const kid = r() < 0.3;
    const hand = person(g, x, kid, r);
    if (kid && r() < 0.6) {
      /* Balloon on a string, a kid's favorite souvenir */
      const top = H - 4;
      g.rect(x + 3, hand, x + 3, top - 1, 'l');
      g.rect(x + 2, top, x + 4, top + 2, pick(BALLOONS, r));
    }
    x += 5 + Math.floor(r() * 3);
  }
  return g.rows();
}

/** Gaps that already hold a set piece in front of the sea. */
function busy(gap: number): boolean {
  const sc = config.santaCruz;
  return gap === sc.logRideAt - 1 || gap === sc.waveJammerAt || gap === sc.pirateAt || (sc.gliderTowers as readonly number[]).includes(gap);
}

export function crowd(): HTMLElement {
  const el = h('div', { class: 'bw-crowd', 'aria-hidden': 'true' });
  for (let gap = 0; gap < config.days - 1; gap += 1) {
    if (busy(gap)) continue;
    const spot = h('span', { class: 'bw-crowd__group' }, pixelSvg(group(gap), { scale: 4 }));
    spot.style.setProperty('--g', String(gap));
    el.append(spot);
  }
  return el;
}
