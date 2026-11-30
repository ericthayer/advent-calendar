/**
 * The people who come out once the sun is up: a handful on every storey,
 * small enough that the tower reads as enormous. Placement is seeded by the
 * storey number, so everyone stands in the same spot on every visit.
 */
import { liftAt } from './storey';
import { SPECTRUM } from './sun';

export type Pose = 'stand' | 'walk' | 'wave' | 'cheer' | 'carry';

export type Person = {
  pose: Pose;
  /** Left edge to right edge of the storey, 0 to 100. Absent for someone on the stairs. */
  at?: number;
  /** Which step of the flight, 0 at the foot to 5 at the top. */
  step?: number;
  facing: 1 | -1;
  coat: string;
  skin: string;
  hat: boolean;
};

const POSES: readonly Pose[] = ['stand', 'walk', 'wave', 'cheer', 'carry'];
const SKIN = ['#f3d2b3', '#d9a47c', '#a86b45', '#6e4126', '#f6e0c8'] as const;

/** Spots on the floor, as % of the storey's width, clear of the door and of the stairs on the right. */
const FLOOR_ODD = [4, 10, 18, 25, 32, 91, 96];

/** The door sits in the middle third; nobody stands in front of it. */
export const DOOR_ZONE = [36, 64] as const;

function seeded(seed: number): () => number {
  let state = seed * 2654435761;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Everyone on storey `day`. Even storeys have their stairs on the left, so the floor plan mirrors. */
export function peopleFor(day: number, top = 24): Person[] {
  const random = seeded(day);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)]!;
  const mirror = day % 2 === 0;
  const spots = FLOOR_ODD.map((at) => (mirror ? 100 - at : at));
  const people: Person[] = [];
  const count = 2 + Math.floor(random() * 2);
  for (let i = 0; i < count && spots.length; i++) {
    const [at] = spots.splice(Math.floor(random() * spots.length), 1);
    // Keep neighbours from standing on each other's toes.
    for (let j = spots.length - 1; j >= 0; j--) if (Math.abs(spots[j]! - at!) < 6) spots.splice(j, 1);
    people.push(person(at!));
  }
  if (random() < 0.55) people.push({ ...person(undefined), pose: 'walk', step: Math.floor(random() * 6), facing: 1 });

  function person(at: number | undefined): Person {
    return {
      // At the top, everyone is cheering at the sun.
      pose: day === top ? 'cheer' : pick(POSES),
      at,
      facing: random() < 0.5 ? 1 : -1,
      coat: pick(SPECTRUM),
      skin: pick(SKIN),
      hat: random() < 0.35,
    };
  }
  return people;
}

/** One person, drawn from the sprite. Floor people go in the storey; climbers go in the flight. */
export function personHtml(p: Person): string {
  // The floor rises toward the tower's edges; --lift keeps feet on it.
  const place = p.step === undefined ? `left:${p.at}%;--lift:${liftAt(p.at! / 100).toFixed(3)}` : `--step:${p.step}`;
  return `<svg class="person${p.step === undefined ? '' : ' person--climbing'}" viewBox="0 -1 12 25" style="${place};--coat:${p.coat};--skin:${p.skin}"><g${p.facing < 0 ? ' transform="matrix(-1 0 0 1 12 0)"' : ''}><use href="#person-${p.pose}"/>${p.hat ? '<use href="#person-hat"/>' : ''}</g></svg>`;
}

const LINE = 'stroke="#000" stroke-width="1.1" stroke-linecap="round" fill="none"';
const head = '<circle cx="6" cy="4.4" r="2.5" style="fill:var(--skin)" stroke="#000" stroke-width=".8"/>';
const coat = '<path d="M3.6 8.2Q6 6.9 8.4 8.2L9.4 16H2.6z" style="fill:var(--coat)" stroke="#000" stroke-width=".8" stroke-linejoin="round"/>';

const poses: Record<Pose, string> = {
  stand: `<path d="M4.8 16V23.4M7.2 16V23.4M3.7 8.6L3 14.4M8.3 8.6L9 14.4" ${LINE}/>${coat}${head}`,
  walk: `<path d="M4.8 16L3.2 23.4M7.2 16L8.9 23.4M3.7 8.6L2 13.6M8.3 8.6L10 13" ${LINE}/>${coat}${head}`,
  wave: `<path d="M4.8 16V23.4M7.2 16V23.4M3.7 8.6L3 14.4M8.3 8.6L10.6 4.2" ${LINE}/>${coat}${head}`,
  cheer: `<path d="M4.8 16V23.4M7.2 16V23.4M3.7 8.6L1.6 3.6M8.3 8.6L10.4 3.6" ${LINE}/>${coat}${head}`,
  carry: `<path d="M4.8 16L3.8 23.4M7.2 16L8.4 23.4M3.7 8.6L3.6 1.8M8.3 8.6L8.4 1.8" ${LINE}/>${coat}${head}<rect x="2.6" y="-.6" width="6.8" height="2.6" rx=".4" fill="#f1f1ea" stroke="#000" stroke-width=".8"/>`,
};

/** The shapes every person is drawn from, as <symbol>s to <use>. */
export function peopleSprite(): string {
  const symbols = Object.entries(poses).map(([pose, body]) => `<symbol id="person-${pose}" overflow="visible">${body}</symbol>`);
  symbols.push(`<symbol id="person-hat" overflow="visible"><path d="M2.6 3.4H9.4M4 3.4Q4 .6 6 .6T8 3.4" fill="#000" stroke="#000" stroke-width="1" stroke-linecap="round"/></symbol>`);
  return `<svg class="people-sprite" aria-hidden="true" focusable="false">${symbols.join('')}</svg>`;
}
