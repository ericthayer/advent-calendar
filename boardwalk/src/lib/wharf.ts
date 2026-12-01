import { h } from './dom.js';
import { grid } from './grid.js';
import { PARK_PALETTE } from './park-palette.js';
import { pixelSvg } from './pixel.js';

/**
 * The Santa Cruz wharf, seen from the end of the boardwalk looking out to
 * sea: a long timber pier on pilings, a rail, a few lamp posts and a handful
 * of sheds, kept simple so it stays in the background. It bleeds off the right edge.
 * Across the bay on the left, a faint Capitola shoreline with its colourful
 * houses. Original pixel art at 3px a cell.
 */
const CELL = 3;
const H = 26;
/** Water line, in cells up from the bottom of the art. */
const WATER = 7;

/** [x, width, height, wall, roof] of the few sheds along the wharf. */
const SHEDS: readonly (readonly [number, number, number, string, string])[] = [
  [30, 26, 8, 'w', 'r'],
  [100, 30, 8, 'w', 'b'],
  [180, 22, 7, 'l', 'n'],
];

function wharfArt(width: number): string[] {
  const g = grid(width, H);
  const deck = WATER + 3;
  /* One row of pilings, spaced wide so the pier stays calm */
  for (let x = 2; x < width; x += 8) g.rect(x, 0, x, deck - 1, 'h');
  /* Deck and its fascia */
  g.rect(0, deck, width - 1, deck, 'h');
  g.rect(0, deck + 1, width - 1, deck + 1, 'x');
  /* Sheds: plain walls, one door, a simple roof */
  for (const [x0, w, ht, wall, roof] of SHEDS) {
    if (x0 + w >= width) continue;
    const base = deck + 2;
    g.rect(x0, base, x0 + w, base + ht - 1, wall);
    for (let x = x0 + 3; x < x0 + w - 2; x += 6) {
      g.rect(x, base + 2, x + 2, base + 4, 'g');
      g.set(x, base + 4, 'o');
    }
    g.rect(x0 + Math.floor(w / 2) - 1, base, x0 + Math.floor(w / 2), base + 2, 'k');
    for (let i = 0; i <= 1; i += 1) g.rect(x0 - 1 + i, base + ht + i, x0 + w + 1 - i, base + ht + i, roof);
  }
  /* A single rail line and a few lamp posts */
  const rail = deck + 2;
  g.rect(0, rail + 1, width - 1, rail + 1, 'x');
  for (let x = 70; x < width; x += 80) {
    g.rect(x, rail + 1, x, rail + 6, 'k');
    g.rect(x - 1, rail + 6, x + 1, rail + 8, 'n');
    g.set(x, rail + 7, 'y');
    g.set(x, rail + 9, 'h');
  }
  return g.rows();
}

/** Capitola across the bay: low bluffs and a row of bright little houses. */
function capitolaArt(width: number): string[] {
  const g = grid(width, 8);
  for (let x = 0; x < width; x += 1) {
    const bluff = Math.round(2 + 2 * Math.sin(x / 9) + (x > width * 0.55 ? 1 : 0));
    g.rect(x, 0, x, bluff, x % 5 === 0 ? 'f' : 'e');
  }
  const houses = ['r', 'y', 'p', 'b', 'w', 'r', 'f', 'y'];
  for (let i = 0; i < houses.length; i += 1) {
    const x = Math.round(width * 0.55) + i * 3;
    g.rect(x, 3, x + 1, 5, houses[i] ?? 'w');
  }
  return g.rows();
}

/** Builds the wharf at the far end of the sea layer, plus Capitola to its left. */
export function wharf(x: number, widthPx: number): HTMLElement {
  const cells = Math.ceil(widthPx / CELL);
  const el = h(
    'span',
    { class: 'bw-scenery__wharf' },
    pixelSvg(wharfArt(cells), { scale: CELL, palette: PARK_PALETTE }),
  );
  el.style.setProperty('--x', `${Math.round(x)}px`);
  el.style.setProperty('--wharf-h', `${H * CELL}px`);
  el.style.setProperty('--wharf-water', `${WATER * CELL}px`);
  return el;
}

export function capitola(x: number, widthPx: number): HTMLElement {
  const el = h('span', { class: 'bw-scenery__capitola' }, pixelSvg(capitolaArt(Math.ceil(widthPx / 2)), { scale: 2, palette: PARK_PALETTE }));
  el.style.setProperty('--x', `${Math.round(x)}px`);
  return el;
}
