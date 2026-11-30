import { config } from './config';
import projects, { forApp } from './projects.generated';
import { questions } from './trivia';

export type Media = {
  type: 'image' | 'video';
  /** Path under public/, for example "work/01-hero.jpg". */
  src: string;
  /** For video: the still shown before it plays. */
  poster?: string;
  alt: string;
};

export type Work = {
  day: number;
  title: string;
  role: string;
  date: string;
  description: string;
  tags: string[];
  /** Live URLs, then the public repo. Empty when the project has neither. */
  links: { href: string; text: string }[];
  /** Leave out to show generated stand-in artwork. */
  media?: Media;
  /**
   * Up to three slides for the detail slideshow, from
   * apps.tower.media.gallery. Missing slides show generated artwork;
   * slide 1 falls back to `media`.
   */
  gallery: Media[];
  /** Recorded summary under public/, from shared/audio/. */
  audio?: string;
  /** Id of this storey's question in trivia.ts. */
  questionId: string;
};

/**
 * The 24 projects come from shared/projects.json (synced into
 * projects.generated.ts before dev and build). Edit that file, not this one.
 */
export const works: Work[] = projects.days.slice(0, config.days).map((shared, index) => {
  const entry = forApp(shared, 'tower');
  const hero = entry.media?.hero;
  return {
    day: entry.day,
    title: entry.title,
    role: entry.role,
    date: entry.when,
    description: entry.summary,
    tags: [...entry.tags],
    links: [
      ...(entry.link
        ? entry.extraLinks?.length
          ? [entry.link, ...entry.extraLinks].map(({ href, label }) => ({ href, text: label }))
          : [{ href: entry.link.href, text: `Visit ${entry.title}` }]
        : []),
      ...(entry.repo ? [{ href: entry.repo.href, text: entry.repo.label }] : []),
    ],
    media: hero ? { type: 'image', src: hero.src, alt: hero.alt } : undefined,
    gallery: (entry.media?.gallery ?? []).slice(0, 3).map((image) => ({ type: 'image', src: image.src, alt: image.alt })),
    ...(entry.audio ? { audio: entry.audio.src } : {}),
    questionId: questions[index]!.id,
  };
});

export function workFor(day: number): Work {
  const work = works[day - 1];
  if (!work) throw new Error(`No work for day ${day}`);
  return work;
}
