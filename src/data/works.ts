import { config } from './config';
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
  link?: string;
  /** Leave out to show generated stand-in artwork. */
  media?: Media;
  /** Id of this storey's question in trivia.ts. */
  questionId: string;
};

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const roles = ['Design', 'Development', 'Design and development'];

/**
 * PLACEHOLDERS. Replace each entry with a real piece of work.
 * The climb runs through the year: storey 1 is January, storey 24 December.
 */
export const works: Work[] = questions.slice(0, config.days).map((question, index) => {
  const day = index + 1;
  return {
    day,
    title: `Project ${String(day).padStart(2, '0')}`,
    role: roles[index % roles.length]!,
    date: `${months[Math.floor(index / 2)]} ${config.year}`,
    description:
      'A placeholder for one piece of work from this year. Say what it was, who it was for, and the part you are proudest of, in two or three sentences.',
    tags: ['Placeholder'],
    questionId: question.id,
  };
});

export function workFor(day: number): Work {
  const work = works[day - 1];
  if (!work) throw new Error(`No work for day ${day}`);
  return work;
}
