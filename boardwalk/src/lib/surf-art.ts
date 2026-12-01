import { PARK_PALETTE } from './park-palette.js';
import type { Palette } from './pixel.js';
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

const FOAM = '#fff3d5';
const SPRAY = '#a0d7c9';
const TUBE = '#205878';
const SURF_INK: Palette = PARK_PALETTE;
let panorama: HTMLImageElement | undefined;

export const KELP: readonly string[] = [
  '..k....k..',
  '.kfk..kfk.',
  '..ef..ke..',
  'keef.kee.k',
  '.keeffe.ef',
  '..keffeee.',
  '...keeeh..',
  '..khhkhhk.',
];

export const STAR: readonly string[] = [
  '....k....',
  '...kyk...',
  'kwwyywyyk',
  '.kyyyyrk.',
  '..kyyrk..',
  '..kyyyk..',
  '.kyk.kyk.',
  '.kk...kk.',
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
      const fill = SURF_INK[key];
      if (!fill) return;
      g.fillStyle = fill;
      g.fillRect(x, y, 1, 1);
    });
  });
  return c;
}

/**
 * Two independently scrolling crops of the same seamless 1× illustration.
 * The coast moves slowly while the swell moves with the rider.
 */
export function drawWave(g: CanvasRenderingContext2D, scroll: number): void {
  if (!panorama) {
    panorama = new Image();
    panorama.src = new URL('../../art/surf-break.png', import.meta.url).href;
  }
  if (!panorama.complete || !panorama.naturalWidth) {
    g.fillStyle = '#f6d6a1';
    g.fillRect(0, 0, VIEW_W, LIP_Y);
    g.fillStyle = '#337e93';
    g.fillRect(0, LIP_Y, VIEW_W, VIEW_H - LIP_Y);
    return;
  }
  // The painted lip rises two pixels above the nominal play boundary.
  const split = LIP_Y - 3;
  const width = panorama.naturalWidth;
  for (const [y, height, speed] of [[0, split, 0.09], [split, VIEW_H - split, 0.8]] as const) {
    const offset = Math.floor(scroll * speed) % width;
    g.drawImage(panorama, 0, y, width, height, -offset, y, width, height);
    if (width - offset < VIEW_W) {
      g.drawImage(panorama, 0, y, width, height, width - offset, y, width, height);
    }
  }
}

/** The whitewater wall chasing from the left, frothing every frame. */
export function drawFoam(g: CanvasRenderingContext2D, edge: number, tick: number): void {
  /* Lip pitching over ahead of the whitewater: a white hook with a dark tube under it */
  for (let i = 0; i < 34; i += 1) {
    const x = edge + i;
    const drop = Math.round((34 - i) ** 2 / 48);
    g.fillStyle = TUBE;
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
    // A broken shadow along the foam gives the advancing wall a scalloped edge.
    const hollow = Math.max(0, x1 - 6 - Math.round(3 * Math.sin(y * 0.22 + tick * 0.04)));
    g.fillRect(hollow, y, Math.min(4, x1), 2);
    for (let k = 0; k < 3; k += 1) {
      const sx = x1 + ((y * 13 + tick * (k + 2)) % 9) - 1;
      g.fillRect(sx, y + (k & 1), 1, 1);
    }
  }
}
