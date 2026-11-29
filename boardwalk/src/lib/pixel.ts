export type Palette = Readonly<Record<string, string>>;

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Original 8-bit palette (NES-era hues, not a copied asset). */
export const PALETTE: Palette = {
  k: '#000000',
  w: '#FCFCFC',
  r: '#F83800',
  p: '#F878F8',
  y: '#F8B800',
  x: '#AC7C00',
  g: '#7C7C7C',
  l: '#BCBCBC',
  b: '#0058F8',
  n: '#0000BC',
  v: '#6844FC',
  s: '#F8B888',
  h: '#503000',
  c: '#F83800',
  e: '#00A800',
  f: '#58D854',
  o: '#FCFCFC',
  d: '#AC7C00',
};

interface PixelOptions {
  scale?: number;
  palette?: Palette;
  className?: string;
}

/**
 * Renders a character grid as a crisp SVG. Horizontal runs of one colour
 * merge into a single path segment, so a 16×22 sprite is a handful of paths.
 */
export function pixelSvg(grid: readonly string[], opts: PixelOptions = {}): SVGSVGElement {
  const palette: Palette = { ...PALETTE, ...opts.palette };
  const scale = opts.scale ?? 4;
  const width = Math.max(...grid.map((row) => row.length));
  const height = grid.length;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', String(width * scale));
  svg.setAttribute('height', String(height * scale));
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  if (opts.className) svg.setAttribute('class', opts.className);

  const runs = new Map<string, string>();
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x] ?? '.';
      if (!palette[key]) {
        x += 1;
        continue;
      }
      let len = 1;
      while (row[x + len] === key) len += 1;
      runs.set(key, `${runs.get(key) ?? ''}M${x} ${y}h${len}v1h-${len}z`);
      x += len;
    }
  });
  for (const [key, d] of runs) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', palette[key] ?? '#000');
    svg.append(path);
  }
  return svg;
}

export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}
