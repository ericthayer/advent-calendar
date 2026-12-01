/**
 * Color modes, switched from each storey's stairs. Four blend layers over the
 * page do the work (see lib/palettes.ts for why layers and not a filter); this
 * module fades them between palettes, remembers the visitor's choice, and lends
 * a fifth layer to BABEL for its brief negative.
 */
import { PALETTES, PLAIN, hex, layers, type Layers } from './palettes';
import { reducedMotion } from './motion';

const KEY = 'advent-tower:palette';
const MODES = ['color-dodge', 'difference', 'multiply', 'screen', 'difference'] as const;

let chosen = 0; // 0 is the page's own colors; N is storey N's palette.
let veils: HTMLElement[] = [];
let settle = 0;

const target = (): Layers => (chosen ? layers(PALETTES[chosen - 1]!) : PLAIN);

/** The layers, made on first use. Each is its own fixed element so it blends with the whole page. */
function veil(): HTMLElement[] {
  if (veils.length) return veils;
  veils = MODES.map((mode) => {
    const el = document.createElement('div');
    el.className = 'palette-veil';
    el.setAttribute('aria-hidden', 'true');
    el.style.mixBlendMode = mode;
    document.body.append(el);
    return el;
  });
  return veils;
}

/** Colors for each layer, and whether that adds up to no change at all. */
function colors(to: Layers, negative: boolean): { fills: string[]; plain: boolean } {
  const fills = [hex(to.dodge), to.flip ? '#ffffff' : '#000000', hex(to.multiply), hex(to.screen), negative ? '#ffffff' : '#000000'];
  return { fills, plain: !negative && fills.join() === ['#000000', '#000000', '#ffffff', '#000000', '#000000'].join() };
}

/** Fades the layers to `to` over `ms`, the BABEL negative on top if asked. Resolves when it lands. */
export function morph(to: Layers, ms: number, negative = false): Promise<void> {
  clearTimeout(settle);
  const { fills, plain } = colors(to, negative);
  if (plain && !veils.length) return Promise.resolve();
  const els = veil();
  els.forEach((el) => {
    el.style.transition = 'none';
    el.hidden = false;
  });
  void els[0]!.offsetWidth; // Let the layers appear at their current colors before fading.
  els.forEach((el, i) => {
    el.style.transition = ms > 0 ? `background-color ${ms}ms ease-in-out` : 'none';
    el.style.backgroundColor = fills[i]!;
  });
  return new Promise((resolve) => {
    settle = window.setTimeout(() => {
      // At the page's own colors the layers come off entirely, so they cost nothing until used.
      if (plain) els.forEach((el) => (el.hidden = true));
      resolve();
    }, ms);
  });
}

/** BABEL's flip: the current palette's negative, then back to the palette. */
export async function flipNegative(out: number, hold: number, back: number): Promise<void> {
  await morph(target(), out, true);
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
  void morph(target(), 0);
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
