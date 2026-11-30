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
    /** Six-digit hex colours for the cap (c), jacket (b), and hair (h) in the skater atlas. */
    palette: { c: '#f25538', b: '#2679bf', h: '#593947' },
  },
  /** Hometown nods to the Santa Cruz Beach Boardwalk. Positions are booth indices (0-based). */
  santaCruz: {
    /** Log flume / cave train, just after Dec 1; it splashes down behind Dec 5. */
    logRideAt: 1,
    /** The wooden coaster climbs from this booth (Dec 9); its station hides behind Dec 8 and it runs out behind Dec 14. */
    dipperAt: 8,
    /** Wave Jammer spinner, in the gap after this booth (Dec 6), ahead of the Giant Dipper. */
    waveJammerAt: 5,
    /** Sky Glider towers (Dec 16 to Dec 22). */
    gliderTowers: [15, 17, 19, 21],
    /** Surfer on the boardwalk just past the Wave Jammer (gap after Dec 7) who hints at the SURF egg. NPC slot, so obstacles skip it. */
    surferAt: 6.5,
    /** Pirate ship straddles this booth and the next (Dec 23 and Dec 24). */
    pirateAt: 22,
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
