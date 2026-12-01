import { type ExperienceId, isExperienceId } from './experiences';

/** The visitor's last pick, kept so a return visit can offer it again. */
export const CHOICE_KEY = 'advent-pick:choice';

/**
 * Set for this tab once the visitor is past the slot machine. The inline
 * script in tower/index.html reads the same key, so keep the two in step.
 */
export const ENTERED_KEY = 'advent-pick:entered';

type Reader = Pick<Storage, 'getItem'>;
type Writer = Pick<Storage, 'setItem'>;

/** Storage can throw in private browsing or when it is blocked. */
function safe(kind: 'localStorage' | 'sessionStorage'): Storage | undefined {
  try {
    return globalThis[kind];
  } catch {
    return undefined;
  }
}

export function readChoice(storage: Reader | undefined = safe('localStorage')): ExperienceId | null {
  try {
    const saved = storage?.getItem(CHOICE_KEY);
    return isExperienceId(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function saveChoice(id: ExperienceId, storage: Writer | undefined = safe('localStorage')): void {
  try {
    storage?.setItem(CHOICE_KEY, id);
  } catch {
    // Without storage the pick is simply not remembered.
  }
}

/** Lets the Tower's front door through for the rest of this tab's visit. */
export function markEntered(storage: Writer | undefined = safe('sessionStorage')): void {
  try {
    storage?.setItem(ENTERED_KEY, '1');
  } catch {
    // Without storage the Tower link carries ?from=pick instead (see main.ts).
  }
}

/**
 * A fair draw. A second spin never repeats the calendar it is replacing,
 * so spinning again always shows something new.
 */
export function draw<T>(options: readonly T[], previous: T | null = null, random: () => number = Math.random): T {
  const pool = options.length > 1 ? options.filter((option) => option !== previous) : options;
  const picked = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
  if (picked === undefined) throw new Error('Nothing to draw from');
  return picked;
}
