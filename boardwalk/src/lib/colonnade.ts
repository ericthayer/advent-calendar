import { h } from './dom.js';
import { pixelSvg } from './pixel.js';

/**
 * The colonnade at the end of the boardwalk, a nod to the Santa Cruz
 * Casino arcade: a yellow corner tower with a brown dome and spire, then a
 * cream two-storey arcade with teal trim, a red band and warm-lit arches.
 * Original pixel art drawn on a grid.
 */
const W = 200;
const H = 84;
const TOWER = 34;
const ARCH = 12;

/** Extra keys for this piece only. */
const COLORS = { m: '#F8E8C0', t: '#00A8A8', z: '#F8A050', u: '#AC4000' } as const;

function build(): string[] {
  const rows: string[][] = Array.from({ length: H }, () => Array<string>(W).fill('.'));
  const set = (x: number, y: number, c: string): void => {
    const row = rows[H - 1 - y];
    if (row && x >= 0 && x < W) row[x] = c;
  };
  const rect = (x0: number, y0: number, x1: number, y1: number, c: string): void => {
    for (let x = x0; x <= x1; x += 1) for (let y = y0; y <= y1; y += 1) set(x, y, c);
  };

  /* Arcade block: ground arches (0-17), red band, upper storey (20-37), roof. */
  const ax0 = TOWER - 2;
  rect(ax0, 0, W - 1, 40, 'm');
  rect(ax0, 38, W - 1, 40, 't');
  rect(ax0, 41, W - 1, 43, 'h');
  rect(ax0, 18, W - 1, 20, 'r');
  rect(ax0, 21, W - 1, 21, 't');
  for (let x = ax0 + 4; x < W - 4; x += 6) rect(x, 26, x + 2, 33, 'n');
  for (let x = ax0 + 2; x + ARCH <= W; x += ARCH) {
    /* Arch opening: lit inside, rounded top, cream pier between */
    for (let dx = 2; dx < ARCH - 2; dx += 1) {
      const edge = Math.min(dx - 2, ARCH - 3 - dx);
      const top = 15 - (edge === 0 ? 3 : edge === 1 ? 1 : 0);
      rect(x + dx, 0, x + dx, top, dx === 2 || dx === ARCH - 3 ? 'u' : 'z');
    }
    rect(x + 3, 0, x + ARCH - 4, 2, 'u');
  }
  for (let x = ax0; x < W; x += 1) set(x, 41, 'k');
  rect(ax0, 0, W - 1, 0, 'k');
  rect(ax0, 44, W - 1, 44, 'k');
  rect(W - 1, 0, W - 1, 44, 'k');

  /* Corner tower with pilasters and dark window bands */
  rect(0, 0, TOWER, 50, 'y');
  for (const px of [0, 8, 17, 26, TOWER]) rect(px, 0, px + 1, 50, 'x');
  for (const wy of [6, 22, 36]) {
    for (const px of [3, 11, 20, 29]) rect(px, wy, px + 3, wy + 7, 'h');
  }
  rect(0, 47, TOWER, 48, 't');
  rect(0, 51, TOWER, 51, 'k');

  /* Dome, finial and spire */
  const cx = TOWER / 2;
  for (let y = 0; y <= 13; y += 1) {
    const half = Math.round(Math.sqrt(1 - (y / 14) ** 2) * 14);
    rect(cx - half, 52 + y, cx + half, 52 + y, y === 13 ? 'k' : 'h');
    set(cx - half - 1, 52 + y, 'k');
    set(cx + half + 1, 52 + y, 'k');
  }
  rect(cx - 1, 66, cx + 1, 70, 'g');
  rect(cx, 71, cx, H - 1, 'k');
  return rows.map((r) => r.join(''));
}

export function colonnade(cell = 5): HTMLElement {
  const el = h('span', { class: 'bw-colonnade', 'aria-hidden': 'true' }, pixelSvg(build(), { scale: cell, palette: COLORS }));
  el.style.setProperty('--colonnade-cells', String(W));
  el.style.setProperty('--colonnade-cell', `${cell}px`);
  return el;
}
