/**
 * The color modes behind each storey's stairs, as pure data and math.
 *
 * The Tower is drawn in black ink on warm paper, so a mode is a duotone: one
 * color the ink becomes and one the paper becomes, with every gray between
 * them blended in proportion. It is applied as a single SVG color matrix on
 * the page (see lib/palette.ts), which also tints the artwork and photos.
 */

export type Palette = { name: string; ink: string; paper: string };

/** A 4x5 color matrix, row by row, as feColorMatrix takes it. */
export type Matrix = readonly number[];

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

/** Gray weights, applied to the sRGB values the filter sees. */
const LUMA = [0.2126, 0.7152, 0.0722] as const;

export const IDENTITY: Matrix = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];

export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const luma = (c: readonly number[]): number => LUMA[0] * c[0]! + LUMA[1] * c[1]! + LUMA[2] * c[2]!;

/** The matrix that turns the page's ink into `ink` and its paper into `paper`. */
export function duotone({ ink, paper }: Palette): Matrix {
  const [dark, light] = [rgb(ink), rgb(paper)];
  const span = luma(rgb(PAGE_PAPER));
  const rows: number[] = [];
  for (let c = 0; c < 3; c++) {
    const slope = (light[c]! - dark[c]!) / span;
    rows.push(LUMA[0] * slope, LUMA[1] * slope, LUMA[2] * slope, 0, dark[c]!);
  }
  return [...rows, 0, 0, 0, 1, 0];
}

/** The same matrix with its output turned to the negative: the BABEL flip. */
export function negative(m: Matrix): Matrix {
  return m.map((v, i) => (i >= 15 ? v : i % 5 === 4 ? 1 - v : -v));
}

export function mix(a: Matrix, b: Matrix, t: number): Matrix {
  return a.map((v, i) => v + (b[i]! - v) * t);
}

/** What `m` does to one sRGB color, clamped the way the filter clamps it. */
export function apply(m: Matrix, color: readonly number[]): [number, number, number] {
  const out = [0, 1, 2].map((r) => {
    const row = m.slice(r * 5, r * 5 + 5);
    const v = row[0]! * color[0]! + row[1]! * color[1]! + row[2]! * color[2]! + row[4]!;
    return Math.min(1, Math.max(0, v));
  });
  return out as [number, number, number];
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
