import atlasThumb from './img/atlas.webp';
import boardwalkThumb from './img/boardwalk.webp';
import towerThumb from './img/tower.webp';

export type ExperienceId = 'tower' | 'boardwalk' | 'atlas';

export type Experience = {
  readonly id: ExperienceId;
  readonly name: string;
  /** Where the calendar lives. The Tower shares this site, so its link is relative. */
  readonly href: string;
  readonly blurb: string;
  readonly thumb: string;
};

/** The three calendars, in the order the reels show them before a spin. */
export const experiences: readonly Experience[] = [
  {
    id: 'tower',
    name: 'The Tower',
    href: '../',
    blurb: 'A Tower of Babel in pen and ink. One story opens each night.',
    thumb: towerThumb,
  },
  {
    id: 'boardwalk',
    name: 'Boardwalk ’26',
    href: 'https://advent-design-boardwalk.netlify.app/',
    blurb: 'An 8-bit skate down the Santa Cruz boardwalk, one booth a day.',
    thumb: boardwalkThumb,
  },
  {
    id: 'atlas',
    name: 'Atlas',
    href: 'https://advent-design-atlas.netlify.app/',
    blurb: 'A calm bento wall of twenty-four doors.',
    thumb: atlasThumb,
  },
];

export function experienceFor(id: ExperienceId): Experience {
  const found = experiences.find((experience) => experience.id === id);
  if (!found) throw new Error(`Unknown calendar: ${id}`);
  return found;
}

export function isExperienceId(value: unknown): value is ExperienceId {
  return experiences.some((experience) => experience.id === value);
}
