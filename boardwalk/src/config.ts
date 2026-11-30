/** Single source of truth for calendar rules, player look and the reward. */
export const config = {
  title: "Boardwalk '26",
  owner: 'Eric Thayer',
  year: 2026,
  month: 12,
  days: 24,
  /** Doors open at 00:00 in this zone. Denver is on MST for all of December. */
  timeZone: 'America/Denver',
  /** Booth pitch in CSS px at scale 1. */
  boothSpacing: 300,
  boothWidth: 224,
  /** Fraction of the viewport where the skater rides. */
  playerAnchor: 0.3,
  player: {
    tag: 'P1 ERIC',
    /** Keys map to the sprite grid in lib/sprites.ts. */
    palette: { c: '#F83800', b: '#0058F8', h: '#503000' },
  },
  /** Hometown nods to the Santa Cruz Beach Boardwalk. Positions are booth indices (0-based). */
  santaCruz: {
    /** The wooden coaster spans four booths starting at this index. */
    dipperAt: 1,
    /** Client stands this far past the last booth, in booth pitches. */
    clientOffset: 0.62,
    clientLine: 'YOU MADE IT!',
  },
  lawsUrl: 'https://lawsofux.com/',
  reward: {
    product: 'Univia',
    url: 'https://univia.help',
    /** TODO before launch: point at a server endpoint that issues single-use codes. */
    claimUrl: 'https://univia.help/',
    offer: 'one year of a paid Univia plan, free',
  },
  storageKey: 'bw26:v1',
} as const;

export type Config = typeof config;
