/**
 * A pixel canvas for procedural sprites. Coordinates are in grid cells with
 * y measured up from the ground, so set pieces read like elevations.
 * `rows()` returns the character grid pixelSvg() renders.
 */
export interface Grid {
  set(x: number, y: number, c: string): void;
  rect(x0: number, y0: number, x1: number, y1: number, c: string): void;
  rows(): string[];
}

export function grid(width: number, height: number): Grid {
  const cells: string[][] = Array.from({ length: height }, () => Array<string>(width).fill('.'));
  const set = (x: number, y: number, c: string): void => {
    const row = cells[height - 1 - Math.round(y)];
    const cx = Math.round(x);
    if (row && cx >= 0 && cx < width) row[cx] = c;
  };
  return {
    set,
    rect(x0, y0, x1, y1, c) {
      for (let x = x0; x <= x1; x += 1) for (let y = y0; y <= y1; y += 1) set(x, y, c);
    },
    rows: () => cells.map((r) => r.join('')),
  };
}

/** Cosine-eased height at x along [x, height] keypoints. */
export function profileAt(points: readonly (readonly [number, number])[], x: number): number {
  for (let i = 1; i < points.length; i += 1) {
    const [x1, y1] = points[i] as readonly [number, number];
    const [x0, y0] = points[i - 1] as readonly [number, number];
    if (x <= x1) {
      const t = (x - x0) / (x1 - x0 || 1);
      return Math.round(y0 + ((y1 - y0) * (1 - Math.cos(t * Math.PI))) / 2);
    }
  }
  return points[points.length - 1]?.[1] ?? 0;
}
