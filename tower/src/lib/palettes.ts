/**
 * The color modes behind each storey's stairs, as pure data and math.
 *
 * The Tower is drawn in black ink on warm paper, so a mode is a duotone: one
 * color the ink becomes and one the paper becomes, with every gray between
 * them blended in proportion.
 *
 * It is painted with blend layers over the page (see lib/palette.ts), not a
 * filter. A first version used one SVG color matrix, `filter: url(#…)`, on
 * the page; iOS Safari applies that to the page background only and leaves the
 * content, which it paints in separate layers, untouched. Blend modes are
 * composited by every engine, iOS included. Four full-page layers, in order:
 *
 *   color-dodge by D       brightens the page's paper to white (D is its complement)
 *   difference with white  turns the page to its negative (light-on-dark modes)
 *   multiply by M          scales each channel down
 *   screen with S          lifts each channel up
 *
 * which is out = S + (1 - S) * M * y, y running from 0 at the ink to 1 at the
 * paper (or the reverse): an affine map per channel, so ink and paper each land
 * exactly on their own color.
 */

export type Palette = { name: string; ink: string; paper: string };

/** Storey N's stairs switch to PALETTES[N - 1]. Storey 1 is the plain negative. */
export const PALETTES: readonly Palette[] = [
  { name: 'Negative', ink: '#ffffff', paper: '#202020' },
  { name: 'Blueprint', ink: '#f4f8ff', paper: '#0b3a75' },
  { name: 'Oxblood', ink: '#3b0a0a', paper: '#f6e7dc' },
  { name: 'Forest', ink: '#e9f5e1', paper: '#12321f' },
  { name: 'Indigo', ink: '#1b1a4a', paper: '#ecebfb' },
  { name: 'Terminal', ink: '#7dffa1', paper: '#06140b' },
  { name: 'Sepia', ink: '#3a2412', paper: '#f3e6cf' },
  { name: 'Plum', ink: '#f8e8f5', paper: '#3a1036' },
  { name: 'Teal', ink: '#06343a', paper: '#e2f6f4' },
  { name: 'Ember', ink: '#ffd9b8', paper: '#2a0d05' },
  { name: 'Cobalt', ink: '#0a2a8a', paper: '#f3f5ff' },
  { name: 'Moss', ink: '#2c3a0c', paper: '#f1f4df' },
  { name: 'Night', ink: '#ffe9a8', paper: '#101530' },
  { name: 'Rose', ink: '#4a0d24', paper: '#fde9ef' },
  { name: 'Slate', ink: '#e6edf3', paper: '#1f2a36' },
  { name: 'Saffron', ink: '#3a2600', paper: '#fff1c7' },
  { name: 'Aubergine', ink: '#f2e4ff', paper: '#2a1340' },
  { name: 'Pine', ink: '#0f3020', paper: '#e6f3ea' },
  { name: 'Rust', ink: '#fbe6d6', paper: '#4a1a08' },
  { name: 'Lagoon', ink: '#00334a', paper: '#def3fb' },
  { name: 'Graphite', ink: '#f0f0f0', paper: '#2a2a2a' },
  { name: 'Cranberry', ink: '#5a0b1e', paper: '#fbecec' },
  { name: 'Ocean', ink: '#e3f1ff', paper: '#0a2540' },
  { name: 'Sunlight', ink: '#3b2a00', paper: '#ffe9a0' },
];

/** The page's own paper and ink (--paper and --ink in base.css). */
export const PAGE_PAPER = '#dfdfd6';
export const PAGE_INK = '#000000';

export type Rgb = readonly [number, number, number];

/** The blend layers for one mode. `flip` sets the difference layer to white. */
export type Layers = { dodge: Rgb; flip: boolean; multiply: Rgb; screen: Rgb };

/** Layers that change nothing: the page's own colors. */
export const PLAIN: Layers = { dodge: [0, 0, 0], flip: false, multiply: [1, 1, 1], screen: [0, 0, 0] };

export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const hex = (c: Rgb): string => `#${c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const luma = (c: Rgb): number => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

/** The layers that turn the page's ink into `ink` and its paper into `paper`. */
export function layers({ ink, paper }: Palette): Layers {
  const [a, b] = [rgb(ink), rgb(paper)];
  const flip = luma(a) > luma(b);
  // After the dodge and the flip, y is 0 at one end and 1 at the other, so the
  // end at 0 takes the screen color and the multiply carries it to the end at 1.
  const [low, high] = flip ? [b, a] : [a, b];
  const screen = low.map(clamp);
  const multiply = screen.map((s, c) => (s >= 1 ? 0 : clamp((high[c]! - s) / (1 - s))));
  return {
    dodge: rgb(PAGE_PAPER).map((v) => 1 - v) as unknown as Rgb,
    flip,
    multiply: multiply as unknown as Rgb,
    screen: screen as unknown as Rgb,
  };
}

/** What the layers turn one page color (sRGB, 0 to 1) into, as the blend modes define them. */
export function shown({ dodge, flip, multiply, screen }: Layers, color: Rgb): Rgb {
  return [0, 1, 2].map((c) => {
    const lifted = dodge[c]! >= 1 ? 1 : Math.min(1, color[c]! / (1 - dodge[c]!));
    const y = flip ? 1 - lifted : lifted;
    const m = y * multiply[c]!;
    return m + screen[c]! - m * screen[c]!;
  }) as unknown as Rgb;
}

/** The colors a mode really shows for the page's ink and paper. */
export function landed(palette: Palette): { ink: string; paper: string } {
  const l = layers(palette);
  return { ink: hex(shown(l, rgb(PAGE_INK))), paper: hex(shown(l, rgb(PAGE_PAPER))) };
}

/** WCAG 2 contrast ratio between two sRGB colors. */
export function contrast(a: readonly number[], b: readonly number[]): number {
  const lum = (c: readonly number[]) => {
    const [r, g, b2] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b2!;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}
