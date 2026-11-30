/**
 * The checkered floor under the tower, drawn already in perspective.
 *
 * It used to be a CSS checkerboard tilted with `perspective(380px) rotateX(64deg)`.
 * Safari draws that right on screen but loses the perspective whenever it paints
 * the page itself, as it does for the snapshots of a view transition, so the
 * floor sheared into slanted stripes on the way in and out of the showcase.
 * Projecting the squares here gives every browser and every paint the same
 * flat picture of the same floor.
 */

/** The old transform's numbers: `perspective(380px) rotateX(64deg)`, origin at the top middle. */
export const PERSPECTIVE = 380;
export const TILT = (64 * Math.PI) / 180;
/** One square, in px: half of the old 96px conic-gradient tile. */
export const SQUARE = 48;
/** Rows deep enough to fill the tallest ground (220px) and columns wide enough for a 5760px screen. */
const ROWS = 6;
const HALF_COLS = 60;
const WIDTH = HALF_COLS * SQUARE * 2;
const HEIGHT = 240;

/**
 * Where floor point (`x` across from the middle, `y` back from the front edge)
 * lands on screen, in px from the top middle of the ground.
 */
export function project(x: number, y: number): [number, number] {
  const scale = PERSPECTIVE / (PERSPECTIVE - y * Math.sin(TILT));
  return [x * scale, y * Math.cos(TILT) * scale];
}

const round = (n: number): number => Math.round(n * 100) / 100;

/** The ink squares as one path; square (col, row) is ink when col + row is even, as the old gradient had it. */
export function floorPath(): string {
  let d = '';
  for (let row = 0; row < ROWS; row++) {
    for (let col = -HALF_COLS; col < HALF_COLS; col++) {
      if ((col + row) % 2 !== 0) continue;
      const corners = [
        [col, row],
        [col + 1, row],
        [col + 1, row + 1],
        [col, row + 1],
      ].map(([c, r]) => project(c! * SQUARE, r! * SQUARE).map(round).join(' '));
      d += `M${corners.join('L')}Z`;
    }
  }
  return d;
}

/** The floor as SVG, centred on the ground and clipped by it. */
export function floorSvg(): string {
  return `<svg class="ground__floor" viewBox="${-WIDTH / 2} 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" aria-hidden="true" focusable="false">
    <rect class="ground__paper" x="${-WIDTH / 2}" y="0" width="${WIDTH}" height="${HEIGHT}"/>
    <path class="ground__ink" d="${floorPath()}"/>
  </svg>`;
}
