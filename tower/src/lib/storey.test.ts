import { describe, expect, it } from 'vitest';
import { EDGES, FLIGHT, liftAt, storeyArt, wholeCount } from './storey';

describe('storey drawing', () => {
  it('keeps the floor level across the middle face and raises it toward the edges', () => {
    expect(liftAt(0.5)).toBe(0);
    expect(liftAt(EDGES[2])).toBe(0);
    expect(liftAt(0)).toBe(1);
    expect(liftAt(1)).toBe(1);
    expect(liftAt(0.25)).toBeCloseTo(liftAt(0.75), 5);
    expect(liftAt(0.1)).toBeGreaterThan(liftAt(0.3));
  });

  it('only ever fits whole arches and whole cornice blocks', () => {
    for (const space of [20, 61, 114, 228, 400]) {
      const count = wholeCount(space, 40);
      expect(Number.isInteger(count)).toBe(true);
      expect(count).toBeGreaterThanOrEqual(1);
    }
  });

  it('puts the stairs on one face, clear of the door', () => {
    expect(FLIGHT.foot).toBeGreaterThan(EDGES[3]);
    expect(FLIGHT.head).toBeLessThan(EDGES[4]);
  });

  it('draws at phone and desktop sizes without bad numbers', () => {
    for (const [width, height] of [
      [228, 104],
      [880, 150],
    ] as const) {
      for (const left of [true, false]) expect(storeyArt(width, height, 70, left)).not.toMatch(/NaN|Infinity/);
    }
  });
});
