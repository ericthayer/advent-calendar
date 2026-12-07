/**
 * Whether the visitor wants sound effects. Off by default: a portfolio should
 * never make noise on its own. Saved per browser under `bw26:sound`.
 */
const KEY = 'bw26:sound';

export interface SoundPref {
  readonly on: boolean;
  set(next: boolean): void;
  subscribe(listener: (on: boolean) => void): () => void;
}

export function createSoundPref(storage: Storage | undefined = safeLocalStorage()): SoundPref {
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
    return storage?.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

function safeLocalStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** The visitor's sound choice, shared by every component. */
export const soundPref = createSoundPref();
