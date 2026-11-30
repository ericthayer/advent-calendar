import { config } from './data/config';
import { createQuizPref } from './lib/quiz-pref';
import { createStore } from './lib/store';

/** The visitor's progress, shared by every component. */
export const store = createStore();

/** Whether the visitor wants the Laws of UX quiz (see lib/quiz-pref). */
export const quizPref = createQuizPref();

/** Says something to screen-reader users without moving focus. */
export function announce(message: string): void {
  const region = document.getElementById('announcer');
  if (!region) return;
  region.textContent = '';
  // A fresh text node after a tick is announced even if the words repeat.
  setTimeout(() => (region.textContent = message), 50);
}

export function isComplete(): boolean {
  return store.answeredCount() >= config.days;
}

const dateFormat = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long' });

/** "7 December" for storey 7. */
export function unlockDateLabel(day: number): string {
  return dateFormat.format(new Date(config.year, 11, day));
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}
