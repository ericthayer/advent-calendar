/**
 * The sound palette: every cue is a short score of synthesized notes, so the
 * game ships no audio files. Square and triangle waves for the 8-bit voice,
 * a little noise for wheels, wood and water. Times and lengths are seconds.
 */
export type Wave = 'square' | 'triangle' | 'sawtooth' | 'noise';

export interface Note {
  wave: Wave;
  /** Start pitch in Hz (noise: band-pass center). */
  f: number;
  /** End pitch in Hz, for a sweep. */
  to?: number;
  /** Start, from the cue's start. */
  at: number;
  /** Length. */
  d: number;
  /** Relative loudness, 0 to 1. Default 0.5. */
  v?: number;
}

export type Cue =
  | 'tick'
  | 'hop'
  | 'ollie'
  | 'shove-it'
  | 'kickflip'
  | 'three-sixty'
  | 'bonk'
  | 'door'
  | 'open'
  | 'close'
  | 'slide'
  | 'prompt'
  | 'correct'
  | 'nice-try'
  | 'egg'
  | 'ooga'
  | 'coaster'
  | 'chime'
  | 'start'
  | 'star'
  | 'kelp'
  | 'wipeout'
  | 'fanfare'
  | 'toggle';

/** Equal-tempered pitch from a note name like C5 or F#4. */
const SEMI: Readonly<Record<string, number>> = { C: -9, 'C#': -8, D: -7, 'D#': -6, E: -5, F: -4, 'F#': -3, G: -2, 'G#': -1, A: 0, 'A#': 1, B: 2 };
export function hz(name: string): number {
  const m = /^([A-G]#?)(\d)$/.exec(name);
  if (!m) return 440;
  return 440 * 2 ** ((SEMI[m[1]!]! + (Number(m[2]) - 4) * 12) / 12);
}

const sq = (name: string, at: number, d: number, v = 0.45): Note => ({ wave: 'square', f: hz(name), at, d, v });
const tri = (name: string, at: number, d: number, v = 0.6): Note => ({ wave: 'triangle', f: hz(name), at, d, v });
/** Wheels touching down on the boards. */
const land = (at: number): Note[] => [
  { wave: 'noise', f: 900, at, d: 0.07, v: 0.5 },
  { wave: 'triangle', f: 140, to: 70, at, d: 0.08, v: 0.6 },
];
const pop = (to: number): Note[] => [
  { wave: 'noise', f: 2400, at: 0, d: 0.03, v: 0.45 },
  { wave: 'square', f: 260, to, at: 0, d: 0.12, v: 0.35 },
];

/** Timed to the GSAP tricks in bw-player, so the landing lands with the wheels. */
export const CUES: Readonly<Record<Cue, readonly Note[]>> = {
  tick: [{ wave: 'square', f: 1760, at: 0, d: 0.018, v: 0.12 }],
  hop: [{ wave: 'square', f: 320, to: 640, at: 0, d: 0.07, v: 0.22 }],
  ollie: [...pop(720), ...land(0.44)],
  'shove-it': [...pop(820), { wave: 'triangle', f: 600, to: 1300, at: 0.08, d: 0.3, v: 0.35 }, ...land(0.66)],
  kickflip: [...pop(900), sq('A5', 0.12, 0.05, 0.25), sq('C#6', 0.19, 0.05, 0.25), sq('E6', 0.26, 0.05, 0.25), ...land(0.72)],
  'three-sixty': [...pop(780), sq('C5', 0.06, 0.07, 0.3), sq('E5', 0.14, 0.07, 0.3), sq('G5', 0.22, 0.07, 0.3), sq('C6', 0.3, 0.07, 0.3), sq('E6', 0.38, 0.12, 0.3), ...land(0.7)],
  bonk: [
    { wave: 'square', f: 240, to: 90, at: 0, d: 0.16, v: 0.4 },
    { wave: 'noise', f: 500, at: 0, d: 0.06, v: 0.5 },
  ],
  // A three-knock rattle, then eight steps up while the shutter rolls in eight steps.
  door: [
    { wave: 'noise', f: 700, at: 0, d: 0.04, v: 0.4 },
    { wave: 'noise', f: 700, at: 0.1, d: 0.04, v: 0.4 },
    { wave: 'noise', f: 700, at: 0.2, d: 0.04, v: 0.4 },
    ...['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'].map((n, i) => sq(n, 0.3 + i * 0.075, 0.06, 0.28)),
    tri('C6', 0.9, 0.22, 0.4),
  ],
  open: [
    { wave: 'triangle', f: 380, to: 1500, at: 0, d: 0.18, v: 0.5 },
    sq('G5', 0.14, 0.06, 0.22),
    sq('D6', 0.2, 0.12, 0.22),
  ],
  close: [{ wave: 'triangle', f: 1300, to: 320, at: 0, d: 0.16, v: 0.5 }],
  slide: [sq('E6', 0, 0.035, 0.18)],
  prompt: [sq('E5', 0, 0.07, 0.3), sq('B5', 0.08, 0.12, 0.3)],
  correct: [sq('B5', 0, 0.07, 0.35), sq('E6', 0.07, 0.32, 0.35)],
  // Any answer counts, so a wrong one gets a friendly shrug, not a buzzer.
  'nice-try': [tri('G5', 0, 0.12), tri('E5', 0.13, 0.12), tri('G5', 0.26, 0.2)],
  egg: [sq('G5', 0, 0.06, 0.3), sq('C6', 0.07, 0.06, 0.3), sq('E6', 0.14, 0.06, 0.3), sq('G6', 0.21, 0.2, 0.3), tri('C7', 0.21, 0.3, 0.25)],
  ooga: [
    { wave: 'sawtooth', f: 120, to: 95, at: 0, d: 0.2, v: 0.35 },
    { wave: 'sawtooth', f: 105, to: 70, at: 0.24, d: 0.3, v: 0.35 },
  ],
  coaster: [
    ...[0, 0.09, 0.18, 0.27, 0.36].map((at) => ({ wave: 'noise' as const, f: 1100, at, d: 0.03, v: 0.35 })),
    { wave: 'triangle', f: 1500, to: 260, at: 0.45, d: 0.55, v: 0.4 },
  ],
  chime: [tri('C6', 0, 0.5, 0.5), tri('G6', 0.12, 0.6, 0.4)],
  start: [sq('C5', 0, 0.07), sq('E5', 0.08, 0.07), sq('G5', 0.16, 0.07), sq('C6', 0.24, 0.22)],
  star: [sq('A5', 0, 0.05, 0.3), sq('E6', 0.05, 0.14, 0.3)],
  kelp: [
    { wave: 'noise', f: 400, at: 0, d: 0.12, v: 0.5 },
    { wave: 'square', f: 200, to: 110, at: 0, d: 0.14, v: 0.3 },
  ],
  wipeout: [
    { wave: 'noise', f: 1200, at: 0, d: 0.7, v: 0.45 },
    { wave: 'square', f: 440, to: 80, at: 0, d: 0.6, v: 0.3 },
  ],
  fanfare: [sq('G4', 0, 0.1), sq('C5', 0.11, 0.1), sq('E5', 0.22, 0.1), sq('G5', 0.33, 0.18), sq('E5', 0.53, 0.09), sq('G5', 0.63, 0.4), tri('C4', 0.63, 0.4, 0.5)],
  toggle: [sq('A5', 0, 0.04, 0.25), sq('E6', 0.05, 0.06, 0.25)],
};
