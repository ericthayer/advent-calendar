import { PALETTE } from './pixel.js';
import { SURFER } from './sprites-santa-cruz.js';

/**
 * Pixel art for the SURF round, drawn straight onto a small canvas (1 unit =
 * 1 art pixel; CSS scales it up with nearest-neighbour). Original art: a
 * dithered wave face, a chasing whitewater wall, kelp and sea stars.
 */
export const VIEW_W = 240;
export const VIEW_H = 136;
/** Crest line of the wave face and the flat water below it. */
export const LIP_Y = 34;
export const TROUGH_Y = 112;

const SKY = '#3CBCFC';
const FOAM = PALETTE.w ?? '#FCFCFC';
const SPRAY = PALETTE.l ?? '#BCBCBC';
/** Face colours from the lip down: deep tube, mid face, lit face, flats. */
const BANDS = ['#0000BC', '#0058F8', '#3CBCFC'] as const;

export const KELP: readonly string[] = [
  '..e..e..',
  '.ef.ef.e',
  '.efeef.f',
  'eeffeeff',
  '.hheehh.',
  'hh.hh.hh',
];

export const STAR: readonly string[] = [
  '...y...',
  '...y...',
  'yyyyyyy',
  '.yyryy.',
  '..yyy..',
  '.yy.yy.',
  'yy...yy',
];

export { SURFER };

export type Sprite = HTMLCanvasElement;

/** Rasterises a character grid at one canvas pixel per cell. */
export function sprite(grid: readonly string[]): Sprite {
  const c = document.createElement('canvas');
  c.width = Math.max(...grid.map((r) => r.length));
  c.height = grid.length;
  const g = c.getContext('2d');
  if (!g) return c;
  grid.forEach((row, y) => {
    [...row].forEach((key, x) => {
      const fill = PALETTE[key];
      if (!fill) return;
      g.fillStyle = fill;
      g.fillRect(x, y, 1, 1);
    });
  });
  return c;
}

/** Checkerboard blend between two bands, the classic 8-bit gradient. */
function dither(g: CanvasRenderingContext2D, y0: number, y1: number, a: string, b: string, shift: number): void {
  g.fillStyle = a;
  g.fillRect(0, y0, VIEW_W, y1 - y0);
  g.fillStyle = b;
  for (let y = y0; y < y1; y += 1) {
    for (let x = (y + shift) & 1; x < VIEW_W; x += 2) g.fillRect(x, y, 1, 1);
  }
}

/** Sky, a dithered wave face with moving swell lines, and the flats. */
export function drawWave(g: CanvasRenderingContext2D, scroll: number): void {
  g.fillStyle = SKY;
  g.fillRect(0, 0, VIEW_W, LIP_Y);
  /* Two chunky clouds drifting slowly */
  g.fillStyle = FOAM;
  for (const [cx, cy, w] of [[40, 8, 26], [160, 14, 34]] as const) {
    const x = ((cx - scroll * 0.08) % (VIEW_W + 40) + VIEW_W + 40) % (VIEW_W + 40) - 40;
    g.fillRect(x, cy, w, 4);
    g.fillRect(x + 4, cy - 3, w - 10, 3);
  }
  const [deep, mid, lit] = BANDS;
  g.fillStyle = deep;
  g.fillRect(0, LIP_Y, VIEW_W, 18);
  dither(g, LIP_Y + 18, LIP_Y + 24, deep, mid, 0);
  g.fillStyle = mid;
  g.fillRect(0, LIP_Y + 24, VIEW_W, 30);
  dither(g, LIP_Y + 54, LIP_Y + 60, mid, lit, 1);
  g.fillStyle = lit;
  g.fillRect(0, LIP_Y + 60, VIEW_W, VIEW_H - LIP_Y - 60);
  /* Swell lines streaming along the face */
  g.fillStyle = FOAM;
  for (let i = 0; i < 18; i += 1) {
    const y = LIP_Y + 8 + ((i * 37) % (TROUGH_Y - LIP_Y - 4));
    const len = 4 + (i % 4) * 3;
    const x = (((i * 53 - scroll * (1 + (y - LIP_Y) / 60)) % VIEW_W) + VIEW_W) % VIEW_W;
    g.fillRect(x, y, len, 1);
  }
  /* Feathering lip: foam pixels along the crest */
  for (let x = 0; x < VIEW_W; x += 1) {
    const h = 1 + ((x * 7 + Math.floor(scroll / 3)) % 5 === 0 ? 1 : 0);
    g.fillRect(x, LIP_Y - h, 1, h + 1);
  }
}

/** The whitewater wall chasing from the left, frothing every frame. */
export function drawFoam(g: CanvasRenderingContext2D, edge: number, tick: number): void {
  /* Lip pitching over ahead of the whitewater: a white hook with a dark tube under it */
  for (let i = 0; i < 34; i += 1) {
    const x = edge + i;
    const drop = Math.round((34 - i) ** 2 / 48);
    g.fillStyle = BANDS[0];
    g.fillRect(x, LIP_Y, 1, drop + 6);
    g.fillStyle = FOAM;
    g.fillRect(x, LIP_Y - 6 + drop, 1, 4);
    if ((i + tick) % 5 === 0) g.fillRect(x, LIP_Y - 9 + drop - (tick % 3), 1, 1);
  }
  for (let y = LIP_Y - 10; y < VIEW_H; y += 2) {
    const wob = Math.round(Math.sin(y * 0.35 + tick * 0.2) * 3 + Math.sin(y * 0.11 - tick * 0.07) * 4);
    const x1 = Math.max(0, edge + wob - (y < LIP_Y ? (LIP_Y - y) * 2 : 0));
    g.fillStyle = FOAM;
    g.fillRect(0, y, x1, 2);
    g.fillStyle = SPRAY;
    for (let k = 0; k < 3; k += 1) {
      const sx = x1 + ((y * 13 + tick * (k + 2)) % 9) - 1;
      g.fillRect(sx, y + (k & 1), 1, 1);
    }
  }
}
