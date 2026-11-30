import { describe, expect, it } from 'vitest';
import { IDENTITY, PAGE_INK, PAGE_PAPER, PALETTES, apply, contrast, duotone, negative, rgb } from './palettes';

/** Every ink and paper pairing the page uses, as [text, background]. */
const PAIRS: Array<[string, string]> = [
  [PAGE_INK, PAGE_PAPER], // body text
  [PAGE_INK, '#f1f1ea'], // text on lit paper: buttons, counter, popover
  ['#3d3d39', PAGE_PAPER], // soft text: hints and captions
];

describe('stair palettes', () => {
  it('has one palette per storey, each named once', () => {
    expect(PALETTES).toHaveLength(24);
    expect(new Set(PALETTES.map((p) => p.name)).size).toBe(24);
  });

  it('maps the page ink and paper onto exactly the palette colors', () => {
    for (const palette of PALETTES) {
      const m = duotone(palette);
      apply(m, rgb(PAGE_INK)).forEach((v, i) => expect(v).toBeCloseTo(rgb(palette.ink)[i]!, 5));
      apply(m, rgb(PAGE_PAPER)).forEach((v, i) => expect(v).toBeCloseTo(rgb(palette.paper)[i]!, 5));
    }
  });

  it.each(PALETTES.map((p) => [p.name, p] as const))('%s keeps every text pairing at WCAG AA or better', (_, palette) => {
    const m = duotone(palette);
    for (const [text, ground] of PAIRS) {
      expect(contrast(apply(m, rgb(text)), apply(m, rgb(ground)))).toBeGreaterThanOrEqual(4.5);
    }
    // Body text clears AAA as well.
    expect(contrast(rgb(palette.ink), rgb(palette.paper))).toBeGreaterThanOrEqual(7);
  });

  it('turns the default palette into a true negative for BABEL', () => {
    const flipped = negative(IDENTITY);
    expect(apply(flipped, [0, 0.25, 1])).toEqual([1, 0.75, 0]);
  });
});
