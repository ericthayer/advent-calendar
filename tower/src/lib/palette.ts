/**
 * Color modes, switched from each storey's stairs. One SVG color matrix on
 * the page does the work; this module morphs it between palettes, remembers
 * the visitor's choice, and lends it to BABEL for its brief negative.
 */
import { IDENTITY, PALETTES, duotone, mix, negative, type Matrix } from './palettes';
import { reducedMotion } from './motion';

const KEY = 'advent-tower:palette';
const FILTER = 'tw-palette';
const SVG_NS = 'http://www.w3.org/2000/svg';

let chosen = 0; // 0 is the page's own colors; N is storey N's palette.
let shown: Matrix = IDENTITY;
let matrix: SVGFEColorMatrixElement | null = null;
let frame = 0;

const target = (): Matrix => (chosen ? duotone(PALETTES[chosen - 1]!) : IDENTITY);

function filterElement(): SVGFEColorMatrixElement {
  if (matrix) return matrix;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.id = FILTER;
  filter.setAttribute('color-interpolation-filters', 'sRGB');
  matrix = document.createElementNS(SVG_NS, 'feColorMatrix');
  matrix.setAttribute('type', 'matrix');
  filter.append(matrix);
  svg.append(filter);
  document.body.append(svg);
  return matrix;
}

function paint(m: Matrix): void {
  shown = m;
  const atRest = m.every((v, i) => Math.abs(v - IDENTITY[i]!) < 1e-4);
  // The page's own colors need no filter at all, so it costs nothing until used.
  if (!atRest) filterElement().setAttribute('values', m.map((v) => v.toFixed(4)).join(' '));
  document.documentElement.style.filter = atRest ? '' : `url(#${FILTER})`;
}

/** Morphs from what is on screen to `to` over `ms`. Resolves when it lands. */
export function morph(to: Matrix, ms: number): Promise<void> {
  cancelAnimationFrame(frame);
  if (ms <= 0) return Promise.resolve(paint(to));
  const from = shown;
  const start = performance.now();
  return new Promise((resolve) => {
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      paint(mix(from, to, t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2));
      if (t < 1) frame = requestAnimationFrame(step);
      else resolve();
    };
    frame = requestAnimationFrame(step);
  });
}

/** BABEL's flip: the current palette's negative, then back to the palette. */
export async function flipNegative(out: number, hold: number, back: number): Promise<void> {
  await morph(negative(target()), out);
  await new Promise((r) => setTimeout(r, hold));
  await morph(target(), back);
}

function save(): void {
  try {
    if (chosen) localStorage.setItem(KEY, String(chosen));
    else localStorage.removeItem(KEY);
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
}

function load(): number {
  try {
    const day = Number(localStorage.getItem(KEY));
    return Number.isInteger(day) && day >= 1 && day <= PALETTES.length ? day : 0;
  } catch {
    return 0;
  }
}

function label(stairs: HTMLButtonElement): void {
  const day = Number(stairs.dataset.day);
  stairs.setAttribute('aria-pressed', String(day === chosen));
  stairs.setAttribute('aria-label', `Story ${day} stairs: ${PALETTES[day - 1]!.name} colors`);
}

/**
 * Wires every `.storey__stairs` button under `root`: pressing one switches to
 * that storey's palette, pressing it again goes back to the page's own colors.
 */
export function listenForPalettes(root: Element, announce: (message: string) => void): void {
  const buttons = () => [...root.querySelectorAll<HTMLButtonElement>('.storey__stairs')];
  chosen = load();
  paint(target());
  buttons().forEach(label);

  root.addEventListener('click', (event) => {
    const stairs = (event.target as Element).closest<HTMLButtonElement>('.storey__stairs');
    if (!stairs) return;
    const day = Number(stairs.dataset.day);
    chosen = chosen === day ? 0 : day;
    save();
    buttons().forEach(label);
    void morph(target(), reducedMotion() ? 0 : 900);
    announce(chosen ? `${PALETTES[chosen - 1]!.name} colors. Press the same stairs again for the usual colors.` : 'Back to the usual colors.');
  });
}
