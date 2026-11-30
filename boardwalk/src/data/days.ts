import projects, { forApp } from './projects.generated.js';

export type BoothKind = 'shop' | 'snack' | 'game' | 'arcade' | 'ride' | 'tent';

export interface Slide {
  heading: string;
  body: string;
  /** Optional screenshot. Without one, the slide renders a pixel title card. */
  image?: { src: string; alt: string };
}

/** Big set pieces behind ride booths. */
export type Landmark = 'ferris-wheel' | 'sky-glider';

export interface DayEntry {
  day: number;
  kind: BoothKind;
  /**
   * 'ferris-wheel' marks the finale booth, drawn as the pirate ship. Ride set
   * piece positions (Sky Glider towers included) live in config.santaCruz,
   * so 'sky-glider' no longer places anything.
   */
  landmark?: Landmark;
  /** Boardwalk sign text. */
  venue: string;
  title: string;
  tagline: string;
  role: string;
  tags: readonly string[];
  /** Project accent for the booth screen and showcase glow. */
  color: string;
  /** 2–3 characters shown on the booth screen. */
  glyph: string;
  link?: { href: string; label: string };
  extraLinks?: { href: string; label: string }[];
  /** Public source repository, shown after the live links. */
  repo?: { href: string; label: string };
  /** Recorded summary (shared/audio/), played from the showcase footer. */
  audio?: string;
  slides: readonly Slide[];
}

/*
 * The 24 projects come from shared/projects.json (synced into
 * projects.generated.ts by `npm run sync`, which runs before every build).
 * Edit that file, not this one. Days 2–6 are Integrity client work; confirm
 * names and details are cleared for a public site.
 */
export const DAYS: readonly DayEntry[] = projects.days.map((shared) => {
  const entry = forApp(shared, 'boardwalk');
  return {
    day: entry.day,
    kind: entry.boardwalk.kind,
    ...(entry.boardwalk.landmark ? { landmark: entry.boardwalk.landmark } : {}),
    venue: entry.boardwalk.venue,
    title: entry.title,
    tagline: entry.tagline,
    role: entry.role,
    tags: entry.tags,
    color: entry.accent,
    glyph: entry.glyph,
    ...(entry.link ? { link: entry.link } : {}),
    ...(entry.link && entry.extraLinks?.length ? { extraLinks: entry.extraLinks } : {}),
    ...(entry.repo ? { repo: entry.repo } : {}),
    ...(entry.audio ? { audio: entry.audio.src } : {}),
    slides: entry.story.map((part, i) => {
      // Slides fall back to the project's screenshots from shared/capture.mjs: gallery first, then hero on slide 1.
      const image = part.image ?? entry.media?.gallery?.[i] ?? (i === 0 ? entry.media?.hero : undefined);
      return { heading: part.heading, body: part.body, ...(image ? { image } : {}) };
    }),
  };
});
