/**
 * The lithograph: small SVG tiles the stylesheet repeats to draw hatching
 * and cloud. The storeys themselves are drawn in lib/storey.ts. Kept as data URLs so the artwork
 * needs no image files and scales with each storey.
 */
const INK = '#000';
const LIT = '#f1f1ea';

const tile = (width: number, height: number, body: string, extra = '') =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" ${extra}>${body}</svg>`,
  )}")`;

const hatchLines = (size: number, weight: number) =>
  `<path d="M${-size / 4} ${size / 4}l${size / 2} ${-size / 2}M0 ${size}L${size} 0M${(size * 3) / 4} ${(size * 5) / 4}l${size / 2} ${-size / 2}" stroke="${INK}" stroke-width="${weight}"/>`;

const tiles: Record<string, string> = {
  hatch: tile(7, 7, hatchLines(7, 0.8)),
  'hatch-dense': tile(4, 4, hatchLines(4, 0.9)),

  cloud: tile(
    220,
    90,
    // The left lobe's arc peaks about 2.5 units above the tile, so the whole drawing is
    // set 4% smaller and stood on the same baseline: nothing is cut off, nothing else moves.
    `<g transform="translate(4.4 3.6) scale(.96)">` +
      `<path d="M26 66a22 22 0 0 1 8-42 30 30 0 0 1 56-10 26 26 0 0 1 46 8 22 22 0 0 1 44 14 16 16 0 0 1 4 30z" fill="${LIT}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M40 74h120M62 81h84M88 87h40M52 58h30M104 52h44M150 60h26" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>` +
      `</g>`,
  ),

  // A corner flourish, drawn for the top left: an arm along each edge ending in a curl, a scroll
  // tucked into the corner and a leaf pointing out of it. The vertical arm is the horizontal one
  // mirrored across the diagonal; the stylesheet mirrors the whole piece for the other corners.
  corner: tile(
    120,
    120,
    `<defs><path id="arm" d="M104 9c5 0 8 3 8 7 0 3-2 5-5 5-2.5 0-4-1.7-4-3.6 0-1.6 1.2-2.6 2.6-2.6M104 9H32c-6 0-10 4-10 9 0 4 3 6 6 6 2.6 0 4.2-1.8 4.2-3.8 0-1.7-1.3-2.9-2.9-2.9" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></defs>` +
      `<use href="#arm"/><use href="#arm" transform="matrix(0 1 1 0 0 0)"/>` +
      `<path d="M4 4c7 .5 11 4.5 11.5 11.5C8.5 15 4.5 11 4 4z" fill="${LIT}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M7 7l6 6" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>` +
      `<circle cx="40" cy="40" r="1.8" fill="${INK}"/>`,
  ),
};

/** Publishes the tiles to CSS as --art-hatch, --art-arch and so on. */
export function installArt(root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(tiles)) root.style.setProperty(`--art-${name}`, value);
}
