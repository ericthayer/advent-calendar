/**
 * Icarus, engraved in code like the sun: a figure in fine ink line and
 * hatching, with two built wings of layered feathers held on with wax.
 * Original artwork, drawn here so it needs no image file and stays sharp.
 *
 * Coordinates are in the SVG's viewBox, with his breastbone near 0,0. Each
 * wing is drawn once, as his left, around its shoulder at 0,0; the right
 * wing is the same drawing mirrored.
 */
const INK = '#000';
const LIT = '#f1f1ea';
const SKIN = '#f6efe2';

type Point = readonly [number, number];
type Joint = readonly [number, number, number];

const f = (v: number) => v.toFixed(1);
const pt = ([x, y]: Point) => `${f(x)} ${f(y)}`;

/** A smooth curve through `points` (Catmull-Rom as cubic Béziers), optionally closed. */
function smooth(points: readonly Point[], closed = false): string {
  const p = closed ? [points.at(-1)!, ...points, points[0]!, points[1]!] : [points[0]!, ...points, points.at(-1)!];
  let d = `M${pt(p[1]!)}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, e] = [p[i - 1]!, p[i]!, p[i + 1]!, p[i + 2]!];
    d += `C${pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pt(c)}`;
  }
  return closed ? `${d}z` : d;
}

/** A point `t` of the way along a polyline, and the direction it runs there. */
function along(line: readonly Point[], t: number): { at: Point; dir: Point } {
  const lengths = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i]![0], q[1] - line[i]![1]));
  let left = t * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    const [a, b, len] = [line[i]!, line[i + 1]!, lengths[i]!];
    if (left <= len || i === lengths.length - 1) {
      const u = Math.min(1, left / len);
      return { at: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], dir: [(b[0] - a[0]) / len, (b[1] - a[1]) / len] };
    }
    left -= len;
  }
  return { at: line[0]!, dir: [1, 0] };
}

/** A limb as a closed outline round its joints, each joint [x, y, width]; and its shaded side. */
function limb(joints: readonly Joint[], shadeLeft = false): { outline: string; shade: string } {
  const sides: [Point[], Point[]] = [[], []];
  joints.forEach(([x, y, w], i) => {
    const [px, py] = joints[Math.max(0, i - 1)]!;
    const [nx, ny] = joints[Math.min(joints.length - 1, i + 1)]!;
    const len = Math.hypot(nx - px, ny - py) || 1;
    const [ox, oy] = [(-(ny - py) / len) * (w / 2), ((nx - px) / len) * (w / 2)];
    sides[0].push([x + ox, y + oy]);
    sides[1].push([x - ox, y - oy]);
  });
  const outline = smooth([...sides[0], ...[...sides[1]].reverse()], true);
  const mid = joints.map(([x, y]) => [x, y] as Point);
  const edge = shadeLeft ? sides[1] : sides[0];
  return { outline, shade: smooth([...mid, ...[...edge].reverse()], true) };
}

/** One feather, rooted at `root`, pointing along `angle` (degrees), `length` long and `width` wide. */
function feather(root: Point, angle: number, length: number, width: number, barbs: number, splits = 0): string {
  const a = (angle * Math.PI) / 180;
  const [dx, dy] = [Math.cos(a), Math.sin(a)];
  const [nx, ny] = [-dy, dx];
  const at = (t: number, side: number): Point => [root[0] + dx * length * t + nx * side, root[1] + dy * length * t + ny * side];
  const tip = at(1, -width * 0.12);
  // The leading vane is narrow, the trailing vane broad, and the tip bends back a little.
  const outline = `M${pt(root)}C${pt(at(0.3, width * 0.62))} ${pt(at(0.82, width * 0.6))} ${pt(tip)}C${pt(at(0.86, -width * 0.42))} ${pt(at(0.3, -width * 0.36))} ${pt(root)}z`;
  const narrow = `M${pt(root)}L${pt(at(0.96, -width * 0.08))}C${pt(at(0.86, -width * 0.42))} ${pt(at(0.3, -width * 0.36))} ${pt(root)}z`;
  const shaft = `M${pt(at(0.04, 0))}Q${pt(at(0.55, -width * 0.02))} ${pt(at(0.96, -width * 0.08))}`;
  let barbLines = '';
  for (let i = 0; i < barbs; i++) {
    const t = 0.28 + (0.6 * i) / Math.max(1, barbs - 1);
    barbLines += `M${pt(at(t, 0))}L${pt(at(t + 0.06, width * 0.3))}`;
  }
  // A split or two in the broad vane, where the barbs have come apart.
  for (let i = 0; i < splits; i++) {
    const t = 0.45 + i * 0.22;
    barbLines += `M${pt(at(t + 0.05, width * 0.44))}L${pt(at(t - 0.02, width * 0.12))}`;
  }
  return (
    `<g class="icarus__feather">` +
    `<path d="${outline}" fill="${LIT}" stroke="${INK}" stroke-width="1.98" stroke-linejoin="round"/>` +
    `<path d="${narrow}" fill="url(#ic-hatch)"/>` +
    `<path d="${shaft}${barbLines}" fill="none" stroke="${INK}" stroke-width="0.99" stroke-linecap="round"/>` +
    `</g>`
  );
}

/** The left wing round its shoulder at 0,0: flight feathers, coverts over them, small marginals along the arm, and wax. */
function wing(): string {
  // The wing's leading edge: shoulder, elbow, wrist, tip. His arm runs along it as far as the wrist.
  const arm: Point[] = [[0, 0], [-38, -36], [-74, -66], [-104, -92], [-134, -126]];
  const direction = (s: number) => 104 + 118 * s ** 1.3;
  const rows: string[] = [];
  // Flight feathers, outermost first so each one inward overlaps the last.
  for (let i = 15; i >= 0; i--) {
    const s = 0.06 + (0.94 * i) / 15;
    const { at } = along(arm, s);
    rows.push(feather(at, direction(s), 70 + 60 * s ** 0.8, 15 + 4 * s, 6, i % 3 === 1 ? 2 : i % 3 === 2 ? 1 : 0));
  }
  // Coverts: shorter, laid over the roots of the flight feathers.
  for (let i = 12; i >= 0; i--) {
    const s = 0.04 + (0.86 * i) / 12;
    const { at } = along(arm, s);
    rows.push(feather(at, direction(s) - 6, 30 + 20 * s, 13, 3));
  }
  // Marginals: small rounded feathers covering the arm's edge.
  const marginals: string[] = [];
  for (let i = 0; i < 22; i++) {
    const s = 0.02 + (0.92 * i) / 21;
    const { at, dir } = along(arm, s);
    const angle = (Math.atan2(dir[1], dir[0]) * 180) / Math.PI + 138;
    marginals.push(feather([at[0] - dir[1] * 3, at[1] + dir[0] * 3], angle, 22, 9, 1));
  }
  // The wax, in blobs along the arm where the feathers are stuck on.
  const wax = [0.04, 0.16, 0.3, 0.44]
    .map((s, i) => {
      const { at } = along(arm, s);
      return `<ellipse class="icarus__wax" cx="${f(at[0])}" cy="${f(at[1] + 4)}" rx="${6 - i * 0.6}" ry="${4.4 - i * 0.4}" fill="${LIT}" stroke="${INK}" stroke-width="1.62"/>`;
    })
    .join('');
  // His arm, along the leading edge to a fist at the wrist that grips the frame.
  const flesh = limb([[0, 2, 15], [-20, -18, 12], [-38, -36, 10], [-58, -52, 8.5], [-76, -68, 8]], true);
  const strap = (s: number) => {
    const { at, dir } = along(arm, s);
    return `M${pt([at[0] + dir[1] * 6, at[1] - dir[0] * 6])}L${pt([at[0] - dir[1] * 6, at[1] + dir[0] * 6])}`;
  };
  return (
    `<g class="icarus__wing">${rows.join('')}<g class="icarus__marginals">${marginals.join('')}</g>` +
    `<path d="${smooth(arm.slice(3))}" fill="none" stroke="${INK}" stroke-width="3.96" stroke-linecap="round"/>` +
    `<path d="${flesh.outline}" fill="${SKIN}" stroke="${INK}" stroke-width="2.52" stroke-linejoin="round"/>` +
    `<path d="${flesh.shade}" fill="url(#ic-hatch)"/>` +
    `<path d="M-8 -4q-8-8-12-16M-44 -42q8 0 12-4" fill="none" stroke="${INK}" stroke-width="1.26" stroke-linecap="round"/>` +
    `<circle cx="-80" cy="-72" r="6.5" fill="${SKIN}" stroke="${INK}" stroke-width="2.34"/>` +
    `<path d="M-84 -75q4 2 8 0M-85 -71q5 2 10 0" fill="none" stroke="${INK}" stroke-width="1.08"/>` +
    `<path d="${strap(0.12)}${strap(0.26)}" stroke="${INK}" stroke-width="4.32" stroke-linecap="round"/>` +
    `${wax}</g>`
  );
}

/** Curly hair: a crown of small coiled locks round the back and top of the head. */
function hair(cx: number, cy: number, r: number): string {
  let curls = '';
  for (let i = 0; i < 15; i++) {
    const a = ((150 + (240 * i) / 14) * Math.PI) / 180;
    const [x, y] = [cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95];
    const c = 3.2 + (i % 3) * 0.6;
    curls += `M${f(x - c)} ${f(y)}a${f(c)} ${f(c)} 0 1 1 ${f(c * 1.3)} ${f(c * 0.9)}a${f(c * 0.6)} ${f(c * 0.6)} 0 1 1 ${f(-c * 0.5)} ${f(-c * 0.9)}`;
  }
  const mass = `M${f(cx - r * 1.05)} ${f(cy + r * 0.3)}Q${f(cx - r * 1.3)} ${f(cy - r * 1.2)} ${f(cx)} ${f(cy - r * 1.25)}Q${f(cx + r * 1.3)} ${f(cy - r * 1.1)} ${f(cx + r * 1.05)} ${f(cy - r * 0.05)}Q${f(cx)} ${f(cy - r * 0.55)} ${f(cx - r * 1.05)} ${f(cy + r * 0.3)}z`;
  return `<path d="${mass}" fill="${INK}"/><path d="${curls}" fill="${LIT}" stroke="${INK}" stroke-width="1.98"/>`;
}

/** The figure: head turned up toward the summit, the torso engraved, one leg trailing and one drawn up. */
function figure(): string {
  const torso = smooth([[-27, -44], [-31, -30], [-25, -6], [-18, 14], [-17, 27], [17, 27], [19, 14], [25, -6], [31, -30], [28, -44], [10, -50], [-6, -50]], true);
  const left = limb([[-10, 30, 18], [-13, 58, 14], [-14, 70, 11], [-16, 92, 10], [-18, 106, 6.5], [-21, 120, 4.5]]);
  const right = limb([[10, 30, 18], [21, 56, 14], [27, 68, 11], [23, 88, 10], [18, 102, 6.5], [15, 116, 4.5]]);
  const muscles =
    'M-23 -28Q-12 -16 -1 -26M2 -26Q13 -16 24 -28M0 -42V-26M0 -20V18' +
    'M-12 -12q6 3 11 0M1 -12q6 3 11 0M-11 -1q5 3 10 0M1 -1q5 3 10 0M-10 9q5 3 9 0M1 9q5 3 9 0' +
    'M-21 -6Q-16 6 -15 20M21 -6Q16 6 15 20M-2 14q2 2 4 0';
  const legLines = 'M-12 46q-3 10 -2 20M-15 76q4 8 2 18M-17 68q2 2 4 0M17 44q5 10 8 20M24 74q-4 8 -4 16M24 66q2 2 4 0';
  const cloth =
    `<path d="M-19 16Q0 22 19 16L23 34Q12 44 2 41Q-8 46 -21 36z" fill="${LIT}" stroke="${INK}" stroke-width="2.34" stroke-linejoin="round"/>` +
    `<path d="M-12 22q2 10 -2 18M-3 23q1 9 0 16M8 22q1 9 -2 17M15 20q2 8 3 14" fill="none" stroke="${INK}" stroke-width="1.26"/>` +
    `<path d="M19 28Q32 30 36 40Q40 50 50 52Q42 56 34 48Q30 40 22 36z" fill="${LIT}" stroke="${INK}" stroke-width="1.98" stroke-linejoin="round"/>` +
    `<path d="M24 32q8 4 12 12" fill="none" stroke="${INK}" stroke-width="1.08"/>`;
  const shade = `<clipPath id="ic-torso"><path d="${torso}"/></clipPath><path d="M8 -52Q22 -10 10 30H40V-52z" fill="url(#ic-hatch)" clip-path="url(#ic-torso)"/>`;
  return (
    `<path d="${left.outline}" fill="${SKIN}" stroke="${INK}" stroke-width="2.52" stroke-linejoin="round"/><path d="${left.shade}" fill="url(#ic-hatch)"/>` +
    `<path d="${right.outline}" fill="${SKIN}" stroke="${INK}" stroke-width="2.52" stroke-linejoin="round"/><path d="${right.shade}" fill="url(#ic-hatch)"/>` +
    `<path d="${legLines}" fill="none" stroke="${INK}" stroke-width="1.26" stroke-linecap="round"/>` +
    `<path d="M-6 -50L-5 -60H11L10 -50z" fill="${SKIN}" stroke="${INK}" stroke-width="2.16"/>` +
    `<path d="${torso}" fill="${SKIN}" stroke="${INK}" stroke-width="2.7" stroke-linejoin="round"/>${shade}` +
    `<path d="${muscles}" fill="none" stroke="${INK}" stroke-width="1.44" stroke-linecap="round"/>${cloth}` +
    // The head, tipped back to look up: jaw, an ear, the line of the brow.
    `<path d="M-9 -60Q-12 -76 2 -80Q16 -80 16 -68Q15 -58 6 -56Q-4 -55 -9 -60z" fill="${SKIN}" stroke="${INK}" stroke-width="2.52" stroke-linejoin="round"/>` +
    `<path d="M4 -57Q14 -60 15 -68" fill="url(#ic-hatch)" stroke="none"/>` +
    `<path d="M-6 -67q3-3 6-1M5 -67q3-2 6 0M4 -64q1 3 -1 4" fill="none" stroke="${INK}" stroke-width="1.44" stroke-linecap="round"/>` +
    hair(3, -72, 11)
  );
}

/** The whole engraving, wings and all, as an <svg>. */
export function icarusSvg(): string {
  const drips = [0, 1, 2, 3, 4, 5]
    .map((i) => `<circle class="icarus__drip" cx="${f((i < 3 ? -30 : 30) + (i % 3) * (i < 3 ? -12 : 12))}" cy="${f(-36 + (i % 3) * 6)}" r="2.4" fill="#ffd84a" stroke="${INK}" stroke-width="1.08"/>`)
    .join('');
  return (
    `<svg class="icarus__art" viewBox="-300 -262 600 400" overflow="visible">` +
    `<defs><pattern id="ic-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 2.5H5" stroke="${INK}" stroke-width="1.1"/></pattern></defs>` +
    `<g transform="translate(-27 -42)">${wing()}</g>` +
    `<g transform="translate(28 -42) scale(-1 1)">${wing()}</g>` +
    `${figure()}${drips}</svg>`
  );
}
