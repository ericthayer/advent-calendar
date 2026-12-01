import { PARK_PALETTE } from './park-palette.js';
import { h } from './dom.js';
import { pixelSvg } from './pixel.js';
import { SURFER } from './sprites-santa-cruz.js';

/**
 * A big curling pixel wave with a surfer on its face, for the SURF easter
 * egg. Generated on a grid so it stays crisp: navy body with blue swell
 * bands, white foam on the crest, and a lip that pitches over a hollow.
 */
const W = 44;
const H = 26;
const FACE = 34;

function waveGrid(): string[] {
  const rows: string[][] = Array.from({ length: H }, () => Array<string>(W).fill('.'));
  const set = (x: number, y: number, c: string): void => {
    const row = rows[y];
    if (row && x >= 0 && x < W) row[x] = c;
  };
  for (let x = 0; x <= FACE; x += 1) {
    const height = Math.round(4 + 18 * (x / FACE) ** 1.7);
    const top = H - height;
    for (let y = top; y < H; y += 1) {
      const depth = y - top;
      if (depth === 0) set(x, y, 'k');
      else if (depth <= 2) set(x, y, 'w');
      else if (depth === 3) set(x, y, 'l');
      else set(x, y, (y + Math.floor(x / 3)) % 6 === 0 ? 'b' : 'n');
    }
  }
  /* Lip pitching forward and down over the barrel, breaking into spray */
  for (let x = FACE + 1; x < W; x += 1) {
    const reach = x - FACE;
    const top = H - 22 + Math.floor((reach * reach) / 8);
    const thick = Math.max(1, 3 - Math.floor(reach / 4));
    set(x, top, 'k');
    for (let y = top + 1; y <= top + thick; y += 1) set(x, y, 'w');
    if (reach > 4 && reach % 2 === 0) set(x - 1, top + thick + 2, 'w');
  }
  return rows.map((r) => r.join(''));
}

/** Overlay that rolls across the world when the egg fires. */
export function bigWave(): HTMLElement {
  return h(
    'span',
    { class: 'bw-wave', 'aria-hidden': 'true' },
    pixelSvg(waveGrid(), { scale: 8, palette: PARK_PALETTE, className: 'bw-wave__art' }),
    h('span', { class: 'bw-wave__surfer' }, pixelSvg(SURFER, { scale: 4, palette: PARK_PALETTE })),
    h('span', { class: 'bw-wave__shout' }, 'SURF’S UP!'),
  );
}
