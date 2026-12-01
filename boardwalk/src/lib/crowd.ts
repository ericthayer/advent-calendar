import { config } from '../config.js';
import { h } from './dom.js';
import { PARK_PALETTE } from './park-palette.js';
import { paintVisitor } from './park-visitors.js';
import { grid } from './grid.js';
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

function group(seed: number): string[] {
  const r = rand(seed + 1);
  const g = grid(W, H);
  const count = 2 + Math.floor(r() * 3);
  let x = 1 + Math.floor(r() * 3);
  for (let i = 0; i < count && x < W - 3; i += 1) {
    const kid = r() < 0.3;
    const pose = kid ? 'child' : r() < 0.5 ? 'cap' : 'coat';
    paintVisitor(g, x, pose, pick(SHIRTS, r), pick(HAIR, r), pick(['s', 'o', 'x'] as const, r));
    if (kid && r() < 0.6) {
      /* Balloon on a string, a kid's favorite souvenir */
      const top = H - 4;
      g.rect(x + 4, 4, x + 4, top, 'l');
      const ink = pick(BALLOONS, r);
      g.rect(x + 3, top, x + 5, top + 2, ink);
      g.set(x + 4, top + 3, ink);
      g.set(x + 3, top + 2, 'w');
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
    const spot = h('span', { class: 'bw-crowd__group' }, pixelSvg(group(gap), { scale: 4, palette: PARK_PALETTE }));
    spot.style.setProperty('--g', String(gap));
    el.append(spot);
  }
  return el;
}
