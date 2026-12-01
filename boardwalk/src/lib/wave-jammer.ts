import { PARK_PALETTE } from './park-palette.js';
import { h } from './dom.js';
import { grid } from './grid.js';
import { pixelSvg } from './pixel.js';

/**
 * Wave Jammer style spinner: a tilted ring of seats whirling around a bulb-
 * studded hub, raised on a steel pedestal so it reads above the booths.
 * Original pixel art; the spin and tilt are CSS, off for reduced motion.
 */
const RING_W = 70;
const RING_H = 20;
const SEATS = 8;
const CELL = 4;
/** Warm tones for the ring and hub. */
const COLORS = { ...PARK_PALETTE, m: PARK_PALETTE.w } as const;

function ring(): string[] {
  const g = grid(RING_W, RING_H);
  const cx = (RING_W - 1) / 2;
  const cy = (RING_H - 1) / 2;
  for (let x = 0; x < RING_W; x += 1) {
    for (let y = 0; y < RING_H; y += 1) {
      const nx = (x - cx) / cx;
      const ny = (y - cy) / cy;
      const r = Math.hypot(nx, ny);
      if (r > 1) continue;
      const angle = Math.atan2(ny, nx);
      const stripe = Math.floor(((angle + Math.PI) / (2 * Math.PI)) * 12) % 2 === 0;
      if (r > 0.93) g.set(x, y, 'k');
      else if (r > 0.74) g.set(x, y, stripe ? 'r' : 'm');
      else if (r > 0.68) g.set(x, y, 'k');
      else g.set(x, y, 'n');
    }
  }
  return g.rows();
}

const HUB: readonly string[] = [
  '.....kkkkk.....',
  '...kkwwwwwkk...',
  '..kwwwwwwwwwk..',
  '.krkykbkrkykbk.',
  'kyrbyrbyrbyrbyk',
  'kkkkkkkkkkkkkkk',
];

const SEAT: readonly string[] = [
  '......hhhh......',
  '......hhhh......',
  '.....khhhhk.....',
  '.....khssoo.....',
  '.....khssoo.....',
  'kkkk.kkssss...kk',
  'kkkkkkrrrrk..kek',
  'kkyyyyykkkkkkeek',
  'kkkeeeeyyyyyeekk',
  'kkkeeeeeeeeeeekk',
  '..kkekkkkkkkkk..',
  '...kkkkkkkkkk...',
];

function pedestal(): string[] {
  const g = grid(16, 76);
  for (let y = 0; y < 76; y += 1) {
    const flare = y < 8 ? Math.round((8 - y) / 2) : 0;
    g.rect(4 - flare, y, 11 + flare, y, 'l');
    g.set(3 - flare, y, 'k');
    g.set(12 + flare, y, 'k');
    if (y % 12 === 6) g.rect(5, y, 10, y, 'g');
  }
  return g.rows();
}

export function waveJammer(): HTMLElement {
  const rx = ((RING_W / 2) * 0.84 * CELL).toFixed(1);
  const ry = ((RING_H / 2) * 0.84 * CELL).toFixed(1);
  const cx = (RING_W / 2) * CELL;
  const cy = (RING_H / 2) * CELL;
  const orbit = `path('M${cx - Number(rx)} ${cy} A${rx} ${ry} 0 1 1 ${cx + Number(rx)} ${cy} A${rx} ${ry} 0 1 1 ${cx - Number(rx)} ${cy}')`;
  const seats = Array.from({ length: SEATS }, (_, i) => {
    const seat = h('span', { class: 'bw-jammer__seat' }, pixelSvg(SEAT, { scale: 1.5, palette: PARK_PALETTE }));
    seat.style.setProperty('offset-path', orbit);
    seat.style.setProperty('--k', String(i / SEATS));
    return seat;
  });
  return h(
    'div',
    { class: 'bw-jammer', 'aria-hidden': 'true' },
    h('span', { class: 'bw-jammer__pedestal' }, pixelSvg(pedestal(), { scale: CELL, palette: PARK_PALETTE })),
    h(
      'span',
      { class: 'bw-jammer__deck' },
      pixelSvg(ring(), { scale: CELL, palette: COLORS, className: 'bw-jammer__ring' }),
      ...seats,
      h('span', { class: 'bw-jammer__hub' }, pixelSvg(HUB, { scale: CELL, palette: PARK_PALETTE })),
    ),
    h('span', { class: 'bw-jammer__sign' }, 'WAVE JAMMER'),
  );
}
