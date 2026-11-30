import { describe, expect, it, vi } from 'vitest';
import { createQuizPref } from './quiz-pref';

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
    clear: () => map.clear(),
    key: () => null,
    get length() {
      return map.size;
    },
  };
}

describe('quiz preference', () => {
  it('is on by default', () => {
    expect(createQuizPref(memoryStorage()).on).toBe(true);
  });

  it('remembers turning the quiz off across visits', () => {
    const storage = memoryStorage();
    createQuizPref(storage).set(false);
    expect(createQuizPref(storage).on).toBe(false);
  });

  it('tells listeners only when the value changes', () => {
    const pref = createQuizPref(memoryStorage());
    const listener = vi.fn();
    pref.subscribe(listener);
    pref.set(true);
    pref.set(false);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(false);
  });

  it('still works when storage is unavailable', () => {
    const pref = createQuizPref(undefined);
    pref.set(false);
    expect(pref.on).toBe(false);
  });
});
