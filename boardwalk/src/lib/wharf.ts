import { h } from './dom.js';
import { grid } from './grid.js';
import { pixelSvg } from './pixel.js';

/**
 * The Santa Cruz wharf, seen from the end of the boardwalk looking out to
 * sea: a long timber pier on rows of pilings, railings, lamp posts and the
 * restaurant and bait-shop sheds along it. It bleeds off the right edge.
 * Across the bay on the left, a faint Capitola shoreline with its colourful
 * houses. Original pixel art at 3px a cell.
 */
const CELL = 3;
const H = 26;
/** Water line, in cells up from the bottom of the art. */
const WATER = 7;

/** [x, width, height, wall, roof] of the sheds along the wharf. */
const SHEDS: readonly (readonly [number, number, number, string, string])[] = [
  [18, 20, 7, 'w', 'r'],
  [44, 12, 5, 'l', 'n'],
  [70, 26, 8, 'w', 'b'],
  [104, 14, 6, 'y', 'h'],
  [128, 22, 7, 'w', 'r'],
  [160, 16, 6, 'l', 'e'],
  [190, 28, 8, 'w', 'n'],
  [228, 14, 5, 'p', 'h'],
];

function wharfArt(width: number): string[] {
  const g = grid(width, H);
  const deck = WATER + 3;
  /* Pilings: a near and a far row, so it reads as a wide pier */
  for (let x = 1; x < width; x += 4) {
    g.rect(x, 0, x, deck - 1, 'h');
    if (x + 2 < width) g.rect(x + 2, 2, x + 2, deck - 1, 'x');
  }
  for (let x = 0; x < width; x += 8) g.set(x, deck - 2, 'h');
  /* Deck and its fascia */
  g.rect(0, deck, width - 1, deck, 'h');
  g.rect(0, deck + 1, width - 1, deck + 1, 'x');
  /* Sheds */
  for (const [x0, w, ht, wall, roof] of SHEDS) {
    if (x0 + w >= width) continue;
    const base = deck + 2;
    g.rect(x0, base, x0 + w, base + ht - 1, wall);
    for (let wx = x0 + 2; wx < x0 + w - 1; wx += 4) g.rect(wx, base + 2, wx + 1, base + 3, 'b');
    g.rect(x0 + Math.floor(w / 2) - 1, base, x0 + Math.floor(w / 2), base + 2, 'k');
    for (let i = 0; i <= 2; i += 1) g.rect(x0 - 1 + i, base + ht + i, x0 + w + 1 - i, base + ht + i, roof);
    g.rect(x0, base, x0, base + ht - 1, 'k');
    g.rect(x0 + w, base, x0 + w, base + ht - 1, 'k');
  }
  /* Railing and lamp posts */
  const rail = deck + 2;
  for (let x = 0; x < width; x += 3) g.set(x, rail, 'h');
  g.rect(0, rail + 1, width - 1, rail + 1, 'x');
  for (let x = 10; x < width; x += 26) {
    g.rect(x, rail + 1, x, rail + 6, 'k');
    g.rect(x - 1, rail + 7, x + 1, rail + 7, 'y');
  }
  /* A sea lion or two lounging on the lower crossbeams */
  for (const x of [36, 150]) if (x + 4 < width) g.rect(x, deck - 2, x + 4, deck - 1, 'g');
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
    pixelSvg(wharfArt(cells), { scale: CELL }),
  );
  el.style.setProperty('--x', `${Math.round(x)}px`);
  el.style.setProperty('--wharf-h', `${H * CELL}px`);
  el.style.setProperty('--wharf-water', `${WATER * CELL}px`);
  return el;
}

export function capitola(x: number, widthPx: number): HTMLElement {
  const el = h('span', { class: 'bw-scenery__capitola' }, pixelSvg(capitolaArt(Math.ceil(widthPx / 2)), { scale: 2 }));
  el.style.setProperty('--x', `${Math.round(x)}px`);
  return el;
}
