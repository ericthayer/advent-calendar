import { describe, expect, it } from 'vitest';
import { PAGE_INK, PAGE_PAPER, PALETTES, PLAIN, contrast, layers, rgb, shown } from './palettes';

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
      const l = layers(palette);
      shown(l, rgb(PAGE_INK)).forEach((v, i) => expect(v).toBeCloseTo(rgb(palette.ink)[i]!, 5));
      shown(l, rgb(PAGE_PAPER)).forEach((v, i) => expect(v).toBeCloseTo(rgb(palette.paper)[i]!, 5));
    }
  });

  it('only ever asks a layer for a color it can paint', () => {
    for (const palette of PALETTES) {
      const { dodge, multiply, screen } = layers(palette);
      for (const v of [...dodge, ...multiply, ...screen]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });

  it.each(PALETTES.map((p) => [p.name, p] as const))('%s keeps every text pairing at WCAG AA or better', (_, palette) => {
    const l = layers(palette);
    for (const [text, ground] of PAIRS) {
      expect(contrast(shown(l, rgb(text)), shown(l, rgb(ground)))).toBeGreaterThanOrEqual(4.5);
    }
    // Body text clears AAA as well.
    expect(contrast(rgb(palette.ink), rgb(palette.paper))).toBeGreaterThanOrEqual(7);
  });

  it('leaves the page alone with the plain layers', () => {
    expect(shown(PLAIN, [0, 0.25, 1])).toEqual([0, 0.25, 1]);
  });
});
