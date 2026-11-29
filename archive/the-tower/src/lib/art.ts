/**
 * The lithograph: small SVG tiles the stylesheet repeats to draw hatching,
 * arcades, cornices, stairs and cloud. Kept as data URLs so the artwork
 * needs no image files and scales with each storey.
 */
const INK = '#000';
const LIT = '#f1f1ea';
const PAPER = '#dfdfd6';

const tile = (width: number, height: number, body: string, extra = '') =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" ${extra}>${body}</svg>`,
  )}")`;

const hatchLines = (size: number, weight: number) =>
  `<path d="M${-size / 4} ${size / 4}l${size / 2} ${-size / 2}M0 ${size}L${size} 0M${(size * 3) / 4} ${(size * 5) / 4}l${size / 2} ${-size / 2}" stroke="${INK}" stroke-width="${weight}"/>`;

const hatchPattern = (id: string, size: number, weight: number) =>
  `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${hatchLines(size, weight)}</pattern>`;

const tiles: Record<string, string> = {
  hatch: tile(7, 7, hatchLines(7, 0.8)),
  'hatch-dense': tile(4, 4, hatchLines(4, 0.9)),

  // One bay of the arcade: two half columns and a dark arch between them.
  arch: tile(
    60,
    100,
    `<defs>${hatchPattern('h', 4, 0.9)}</defs>` +
      `<rect width="60" height="100" fill="${LIT}"/>` +
      `<path d="M11 100V44a19 19 0 0 1 38 0v56z" fill="${INK}"/>` +
      `<path d="M17 100V46a13 13 0 0 1 13-13 19 19 0 0 0-19 11v56z" fill="${LIT}"/>` +
      `<path d="M17 100V46a13 13 0 0 1 13-13 19 19 0 0 0-19 11v56z" fill="url(#h)"/>` +
      `<path d="M0 44h11M49 44h11M0 38h9M51 38h9M0 96h11M49 96h11" stroke="${INK}" stroke-width="1.2"/>` +
      `<path d="M26 22h8l-1 6h-6z" fill="${LIT}" stroke="${INK}" stroke-width="1"/>`,
  ),

  // A cornice of blocks seen from the side. Every block steps up from the
  // last, yet the row never rises: the staircase that goes nowhere.
  dentil: tile(
    36,
    24,
    `<defs>${hatchPattern('h', 4, 0.9)}</defs>` +
      `<rect width="36" height="24" fill="${PAPER}"/>` +
      `<path d="M0 10h26l10-8H10z" fill="${LIT}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="M0 10h26v14H0z" fill="${PAPER}" stroke="${INK}" stroke-width="1"/>` +
      `<path d="M26 10l10-8v14l-10 8z" fill="${INK}"/>`,
  ),

  // A flight of stairs from one storey to the next.
  flight: tile(
    100,
    100,
    `<defs>${hatchPattern('h', 5, 1.1)}</defs>` +
      `<path d="M0 100V84h17V67h17V50h16V33h17V16h17V0h16v100z" fill="${LIT}"/>` +
      `<path d="M0 100V84h17V67h17V50h16V33h17V16h17V0h16v100z" fill="url(#h)"/>` +
      `<path d="M0 84h17M17 67h17M34 50h16M50 33h17M67 16h17M84 0h16" stroke="${LIT}" stroke-width="7" transform="translate(0 4)"/>` +
      `<path d="M0 100V84h17V67h17V50h16V33h17V16h17V0h16" fill="none" stroke="${INK}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`,
    'preserveAspectRatio="none"',
  ),

  cloud: tile(
    220,
    90,
    `<path d="M26 66a22 22 0 0 1 8-42 30 30 0 0 1 56-10 26 26 0 0 1 46 8 22 22 0 0 1 44 14 16 16 0 0 1 4 30z" fill="${LIT}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M40 74h120M62 81h84M88 87h40M52 58h30M104 52h44M150 60h26" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`,
  ),
};

/** Publishes the tiles to CSS as --art-hatch, --art-arch and so on. */
export function installArt(root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(tiles)) root.style.setProperty(`--art-${name}`, value);
}

/** The faceted star at the summit. */
export function starSvg(): string {
  const points = 16;
  const facets: string[] = [];
  for (let i = 0; i < points; i++) {
    const at = (index: number) => {
      const angle = (index / points) * Math.PI * 2 - Math.PI / 2;
      const radius = index % 4 === 0 ? 96 : index % 2 === 0 ? 62 : 30;
      return `${(100 + Math.cos(angle) * radius).toFixed(1)} ${(100 + Math.sin(angle) * radius).toFixed(1)}`;
    };
    facets.push(`<path class="star__facet star__facet--${i % 2 ? 'dark' : 'lit'}" d="M100 100L${at(i)}L${at(i + 1)}z"/>`);
  }
  return `<svg class="star" viewBox="0 0 200 200" aria-hidden="true">${facets.join('')}</svg>`;
}
