/**
 * Whether the visitor wants the Laws of UX quiz. Off: locked booths open early
 * without a question, and question prompts are hidden. Saved per browser.
 */
const KEY = 'bw26:quiz';

export type QuizPref = ReturnType<typeof createQuizPref>;

export function createQuizPref(storage: Storage | undefined = safeLocalStorage()) {
  let on = read(storage);
  const listeners = new Set<(on: boolean) => void>();
  return {
    get on(): boolean {
      return on;
    },
    set(next: boolean): void {
      if (next === on) return;
      on = next;
      try {
        storage?.setItem(KEY, on ? 'on' : 'off');
      } catch {
        // Private browsing or a full disk: the choice lasts for this visit only.
      }
      listeners.forEach((listener) => listener(on));
    },
    subscribe(listener: (on: boolean) => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function read(storage: Storage | undefined): boolean {
  try {
    return storage?.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

function safeLocalStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** The visitor's quiz choice, shared by every component. */
export const quizPref = createQuizPref();
