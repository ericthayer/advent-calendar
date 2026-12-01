import type { Grid } from './grid.js';

// S, H and J take the visitor's skin tone, hair and jacket colours.
// The same small silhouettes appear in the flume queue and the crowd.
const VISITORS = {
  cap: [
    '.HHH.', '.HHHw', '.HSS.', '..SS.', '.JwJ.', 'SJJJS',
    '.JJJ.', '.nnn.', '.n.n.', '.n.n.', 'kk.kk',
  ],
  coat: [
    '.HH..', 'HHHH.', 'HHSS.', '.HSS.', '.JJJ.', 'JwJJS',
    'SJJJ.', '.JJJ.', '.n.n.', '.n.n.', 'kk.kk',
  ],
  child: [
    '.HHH.', '.HSS.', '..SS.', '.JJJ.', 'SJwJS',
    '.JJJ.', '.n.n.', 'kk.kk',
  ],
} as const;

export function paintVisitor(
  g: Grid, x: number, pose: keyof typeof VISITORS, jacket: string, hair: string, skin: string,
): void {
  const rows = VISITORS[pose];
  const colours: Readonly<Record<string, string>> = { J: jacket, H: hair, S: skin };
  rows.forEach((row, y) => {
    [...row].forEach((ink, dx) => {
      if (ink !== '.') g.set(x + dx, rows.length - 1 - y, colours[ink] ?? ink);
    });
  });
}
