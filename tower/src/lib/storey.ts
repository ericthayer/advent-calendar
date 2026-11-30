/**
 * One storey of the tower, drawn as a tier of a many-sided drum seen from
 * slightly above: five flat faces, each with whole arches and a whole run of
 * cornice blocks. The stairs climb inside the tower: one tall doorway on a
 * side face shows the foot of the flight going up into the dark. Drawn at the storey's
 * real pixel size, so nothing is stretched or cut off at any screen width.
 */
const INK = '#000';
const LIT = '#f1f1ea';
const PAPER = '#dfdfd6';

/** Where the faces meet, left to right, as a fraction of the storey's width. */
export const EDGES = [0, 0.134, 0.366, 0.634, 0.866, 1] as const;
/** How far each of those corners sits above the front floor line, as a fraction of DROP. */
const RISE = [1, 0.366, 0, 0, 0.366, 1] as const;
/** The floor at the outer corners is this much of the storey's height above the front. */
export const DROP = 0.1;
/** The cornice takes the top of the wall, from here up. */
export const CORNICE_AT = 0.83;
const CORNICE = CORNICE_AT;
const STEPS = 6;
/** The face the stair doorway is cut in when the stairs are on the right (the left face mirrors it). */
export const STAIR_FACE = 3;

export type Stairway = {
  /** Centre of the doorway, in pixels from the storey's left edge. */
  centre: number;
  /** Half the doorway's width. */
  half: number;
  /** Height of the doorway's straight sides, from its threshold up to where the arch springs. */
  spring: number;
  /** The threshold's height above the storey's front floor line. */
  base: number;
  /** One step's rise. The flight is STEPS of them, all below the spring. */
  rise: number;
};

/** Where the stair doorway sits in a storey `width` by `height`, and how its steps are sized. */
export function stairway(width: number, height: number, stairsLeft: boolean): Stairway {
  const [x0, x1] = [EDGES[STAIR_FACE]! * width, EDGES[STAIR_FACE + 1]! * width];
  const half = Math.min((x1 - x0) * 0.34, 0.2 * height);
  const centre = stairsLeft ? width - (x0 + x1) / 2 : (x0 + x1) / 2;
  const base = liftAt(centre / width) * DROP * height;
  // The arch's crown and keystone stay clear of the cornice (measured from the floor here).
  const spring = (CORNICE - 0.03) * height - 1.3 * half;
  return { centre, half, spring, base, rise: (spring * 0.92) / STEPS };
}

/** How high the floor is at `x` (0 to 1 across the storey), as a fraction of DROP. */
export function liftAt(x: number): number {
  const clamped = Math.min(1, Math.max(0, x));
  for (let i = 1; i < EDGES.length; i++) {
    if (clamped > EDGES[i]!) continue;
    const t = (clamped - EDGES[i - 1]!) / (EDGES[i]! - EDGES[i - 1]!);
    return RISE[i - 1]! + (RISE[i]! - RISE[i - 1]!) * t;
  }
  return 1;
}

/** How many whole things of roughly `ideal` width fit in `space`: never a fraction of one. */
export function wholeCount(space: number, ideal: number, least = 1): number {
  return Math.max(least, Math.round(space / ideal));
}

const n = (value: number) => value.toFixed(1);

/** The patterns every storey shades with, defined once for the page. */
export function storeyDefs(): string {
  const lines = (size: number, weight: number) =>
    `<path d="M${-size / 4} ${size / 4}l${size / 2} ${-size / 2}M0 ${size}L${size} 0M${(size * 3) / 4} ${(size * 5) / 4}l${size / 2} ${-size / 2}" stroke="${INK}" stroke-width="${weight}"/>`;
  return `<svg class="people-sprite" aria-hidden="true" focusable="false"><defs>
    <pattern id="tw-hatch" width="7" height="7" patternUnits="userSpaceOnUse">${lines(7, 0.8)}</pattern>
    <pattern id="tw-hatch-dense" width="4" height="4" patternUnits="userSpaceOnUse">${lines(4, 0.9)}</pattern>
  </defs></svg>`;
}

/**
 * The drawing for a storey `width` by `height` pixels. `doorWidth` is the
 * space the door and its frame take in the middle face; `stairsLeft` puts the
 * flight on the left face instead of the right.
 */
export function storeyArt(width: number, height: number, doorWidth: number, stairsLeft: boolean): string {
  const drop = DROP * height;
  /** A point `up` pixels above the floor at `x`, following the faces round. */
  const at = (x: number, up: number) => `${n(x)} ${n(height - liftAt(x / width) * drop - up)}`;
  const xs = EDGES.map((edge) => edge * width);
  const parts: string[] = [];

  // The terrace on top: the storey above stands on it and hides all but its rim.
  const front = xs.map((x) => at(x, height));
  const back = [...xs].reverse().map((x) => `${n(x)} ${n(-liftAt(x / width) * drop - 2 * (1 - liftAt(x / width)) * drop)}`);
  parts.push(`<path d="M${front.join('L')}L${back.join('L')}z" fill="${LIT}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`);

  const stairFace = stairsLeft ? 4 - STAIR_FACE : STAIR_FACE;
  const stairs = stairway(width, height, stairsLeft);
  for (let face = 0; face < 5; face++) {
    const [x0, x1] = [xs[face]!, xs[face + 1]!];
    const span = x1 - x0;
    const wall = `M${at(x0, 0)}L${at(x0, height)}L${at(x1, height)}L${at(x1, 0)}z`;
    parts.push(`<path d="${wall}" fill="${LIT}"/>`);
    // The light comes from the left: the faces turn into shade toward the right.
    const shade = face === 4 ? 'tw-hatch-dense' : face === 3 || face === 0 ? 'tw-hatch' : '';
    if (shade) parts.push(`<path d="${wall}" fill="url(#${shade})"/>`);

    // A string course at the height the arches spring from.
    const spring = 0.5 * height;
    parts.push(`<path d="M${at(x0, spring)}L${at(x1, spring)}M${at(x0, spring - 0.045 * height)}L${at(x1, spring - 0.045 * height)}" stroke="${INK}" stroke-width="1.1"/>`);

    if (face === 2) {
      // Arches either side of the door, if there is room for whole ones.
      const room = (span - doorWidth) / 2;
      const count = Math.floor(room / (0.36 * height));
      for (let i = 0; i < count; i++) {
        const slot = room / count;
        parts.push(arch(x0 + slot * (i + 0.5), slot), arch(x1 - slot * (i + 0.5), slot));
      }
    } else if (face !== stairFace) {
      const count = wholeCount(span, 0.4 * height);
      for (let i = 0; i < count; i++) parts.push(arch(x0 + (span / count) * (i + 0.5), span / count));
    }

    // The cornice: a row of whole blocks, however wide the face.
    const [low, high] = [CORNICE * height, height];
    parts.push(`<path d="M${at(x0, low)}L${at(x0, high)}L${at(x1, high)}L${at(x1, low)}z" fill="${PAPER}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`);
    // A capping slab along the top: the floor of the storey above, seen edge on. The blocks hang
    // from its underside like dentils, so the band reads as part of the floor, not a loose frieze.
    const cap = high - 0.055 * height;
    const blocks = wholeCount(span, 0.26 * height);
    const block = span / blocks;
    for (let i = 0; i < blocks; i++) {
      const left = x0 + block * (i + 0.12);
      const right = left + block * 0.58;
      const side = right + block * 0.2;
      const [foot, head] = [low + 0.03 * height, cap];
      parts.push(
        `<path d="M${at(right, foot)}L${at(right, head)}L${at(side, head)}L${at(side, foot + 0.03 * height)}z" fill="${INK}"/>`,
        `<path d="M${at(left, foot)}L${at(left, head)}L${at(right, head)}L${at(right, foot)}z" fill="${LIT}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`,
      );
    }
    parts.push(`<path d="M${at(x0, cap)}L${at(x0, high)}L${at(x1, high)}L${at(x1, cap)}z" fill="${LIT}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`);
    // The corner where this face meets the next.
    parts.push(`<path d="M${at(x0, 0)}L${at(x0, height)}M${at(x1, 0)}L${at(x1, height)}" stroke="${INK}" stroke-width="1.5"/>`);
  }
  parts.push(`<path d="M${xs.map((x) => at(x, 0)).join('L')}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`);
  parts.push(doorway());
  return parts.join('');

  /** One arch standing in a `slot` of wall centred on `centre`, with a lit reveal on its left. */
  function arch(centre: number, slot: number): string {
    const half = Math.min(0.14 * height, slot * 0.31);
    const spring = 0.5 * height;
    const curve = (from: number, to: number) =>
      Array.from({ length: 13 }, (_, i) => {
        const angle = ((from + ((to - from) * i) / 12) * Math.PI) / 180;
        return at(centre + Math.cos(angle) * half, spring + Math.sin(angle) * half);
      });
    const opening = `M${at(centre - half, 0)}L${curve(180, 0).join('L')}L${at(centre + half, 0)}z`;
    const reveal = `M${at(centre - half, 0)}L${curve(180, 134).join('L')}L${at(centre - half * 0.7, 0)}z`;
    const key = `M${at(centre - half * 0.2, spring + half * 0.96)}L${at(centre - half * 0.28, spring + half * 1.3)}L${at(centre + half * 0.28, spring + half * 1.3)}L${at(centre + half * 0.2, spring + half * 0.96)}z`;
    return (
      `<path d="${opening}" fill="${INK}"/>` +
      `<path d="${reveal}" fill="${LIT}"/><path d="${reveal}" fill="url(#tw-hatch-dense)"/>` +
      `<path d="${key}" fill="${LIT}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`
    );
  }

  /**
   * The stair doorway: a tall arch on the side face, and through it the foot
   * of the flight, lit steps climbing away from the light into the dark.
   */
  function doorway(): string {
    const { centre, half, spring, base, rise } = stairs;
    const flat = (x: number, up: number) => `${n(x)} ${n(height - base - up)}`;
    const curve = Array.from({ length: 13 }, (_, i) => {
      const angle = (Math.PI * (12 - i)) / 12;
      return flat(centre + Math.cos(angle) * half, spring + Math.sin(angle) * half);
    });
    const opening = `M${flat(centre - half, 0)}L${curve.join('L')}L${flat(centre + half, 0)}z`;
    // Steps rise away from the tower's middle, toward its outer edge.
    const dir = stairsLeft ? -1 : 1;
    const start = centre - dir * half;
    const run = (2 * half) / STEPS;
    const blocks = Array.from({ length: STEPS }, (_, i) => {
      const [a, b] = [start + dir * run * i, start + dir * run * (i + 1)];
      return `M${flat(a, rise * i)}L${flat(a, rise * (i + 1))}L${flat(b, rise * (i + 1))}L${flat(b, rise * i)}z`;
    }).join('');
    // Shade under the flight so the treads read as stone, not paper cut-outs.
    const under = `M${flat(start, 0)}L${flat(start, rise)}${Array.from({ length: STEPS - 1 }, (_, i) => `L${flat(start + dir * run * (i + 1), rise * (i + 1))}L${flat(start + dir * run * (i + 1), rise * (i + 2))}`).join('')}L${flat(start + dir * 2 * half, rise * STEPS)}L${flat(start + dir * 2 * half, 0)}z`;
    // The jamb nearest the light shows its depth, like the other arches.
    const jambX = centre - half;
    const reveal = `M${flat(jambX, 0)}L${flat(jambX, spring)}L${flat(jambX + half * 0.22, spring)}L${flat(jambX + half * 0.22, 0)}z`;
    const key = `M${flat(centre - half * 0.18, spring + half * 0.96)}L${flat(centre - half * 0.26, spring + half * 1.3)}L${flat(centre + half * 0.26, spring + half * 1.3)}L${flat(centre + half * 0.18, spring + half * 0.96)}z`;
    return (
      `<path d="${opening}" fill="${INK}"/>` +
      `<path d="${under}" fill="${PAPER}"/><path d="${under}" fill="url(#tw-hatch-dense)"/>` +
      `<path d="${blocks}" fill="${LIT}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="${reveal}" fill="${LIT}"/><path d="${reveal}" fill="url(#tw-hatch-dense)"/>` +
      `<path d="${opening}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="${key}" fill="${LIT}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`
    );
  }
}
