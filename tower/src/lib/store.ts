import { isUnlocked } from './clock';

export type Status = 'sealed' | 'open' | 'answered';

type Saved = { v: 1; answers: Record<string, number>; early: number[] };

const KEY = 'advent-tower:v1';

const empty = (): Saved => ({ v: 1, answers: {}, early: [] });

function read(storage: Storage | undefined): Saved {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(KEY) ?? 'null');
    if (typeof parsed !== 'object' || parsed === null) return empty();
    const { v, answers, early } = parsed as Partial<Saved>;
    if (v !== 1 || typeof answers !== 'object' || answers === null || !Array.isArray(early)) return empty();
    return {
      v: 1,
      answers: Object.fromEntries(Object.entries(answers).filter(([, choice]) => Number.isInteger(choice))),
      early: early.filter((day) => Number.isInteger(day)),
    };
  } catch {
    return empty();
  }
}

export type Store = ReturnType<typeof createStore>;

/** A visitor's progress: which questions they answered and which storeys they opened early. */
export function createStore(storage: Storage | undefined = safeLocalStorage()) {
  let saved = read(storage);
  const listeners = new Set<() => void>();

  const commit = () => {
    try {
      storage?.setItem(KEY, JSON.stringify(saved));
    } catch {
      // Private browsing or a full disk: progress lasts for this visit only.
    }
    listeners.forEach((listener) => listener());
  };

  return {
    /** Records an answer. Returns false, changing nothing, if already answered. */
    answer(questionId: string, choice: number): boolean {
      if (questionId in saved.answers) return false;
      saved.answers[questionId] = choice;
      commit();
      return true;
    },
    answerFor(questionId: string): number | undefined {
      return saved.answers[questionId];
    },
    answers(): Readonly<Record<string, number>> {
      return saved.answers;
    },
    answeredCount(): number {
      return Object.keys(saved.answers).length;
    },
    openEarly(day: number): void {
      if (saved.early.includes(day)) return;
      saved.early.push(day);
      commit();
    },
    /** Undoes opening one storey early: seals it again and forgets its answer, so its question can be asked again. */
    reseal(day: number, questionId: string): void {
      if (!saved.early.includes(day) && !(questionId in saved.answers)) return;
      saved.early = saved.early.filter((opened) => opened !== day);
      delete saved.answers[questionId];
      commit();
    },
    isOpen(day: number, t: number): boolean {
      return isUnlocked(day, t) || saved.early.includes(day);
    },
    status(day: number, questionId: string, t: number): Status {
      if (!this.isOpen(day, t)) return 'sealed';
      return questionId in saved.answers ? 'answered' : 'open';
    },
    reset(): void {
      saved = empty();
      try {
        storage?.removeItem(KEY);
      } catch {
        // Nothing was stored, so there is nothing to remove.
      }
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function safeLocalStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}
