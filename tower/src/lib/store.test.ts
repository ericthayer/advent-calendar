import { describe, expect, it, vi } from 'vitest';
import { unlockInstant } from './clock';
import { createStore } from './store';

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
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

const before = unlockInstant(1) - 1;

describe('store', () => {
  it('keeps answers across visits', () => {
    const storage = memoryStorage();
    expect(createStore(storage).answer('hick', 2)).toBe(true);
    const later = createStore(storage);
    expect(later.answerFor('hick')).toBe(2);
    expect(later.answeredCount()).toBe(1);
  });

  it('never changes an answer once given', () => {
    const store = createStore(memoryStorage());
    store.answer('hick', 2);
    expect(store.answer('hick', 0)).toBe(false);
    expect(store.answerFor('hick')).toBe(2);
  });

  it('opens a storey by the clock or by opening early', () => {
    const store = createStore(memoryStorage());
    expect(store.isOpen(3, before)).toBe(false);
    expect(store.isOpen(3, unlockInstant(3))).toBe(true);
    store.openEarly(3);
    expect(store.isOpen(3, before)).toBe(true);
    expect(store.status(3, 'hick', before)).toBe('open');
    store.answer('hick', 1);
    expect(store.status(3, 'hick', before)).toBe('answered');
    expect(store.status(4, 'hick', before)).toBe('sealed');
  });

  it.each([
    ['corrupt JSON', '{nope'],
    ['an old shape', JSON.stringify({ v: 0, answers: { a: 1 }, early: [1] })],
    ['the wrong types', JSON.stringify({ v: 1, answers: 'x', early: 3 })],
    ['a bare null', 'null'],
  ])('starts empty from %s', (_name, value) => {
    const store = createStore(memoryStorage({ 'advent-tower:v1': value }));
    expect(store.answeredCount()).toBe(0);
    expect(store.answer('hick', 1)).toBe(true);
  });

  it('still works when storage throws', () => {
    const broken = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
      removeItem: () => {
        throw new Error('denied');
      },
    } as unknown as Storage;
    const store = createStore(broken);
    expect(store.answer('hick', 1)).toBe(true);
    expect(store.answerFor('hick')).toBe(1);
    expect(() => store.reset()).not.toThrow();
  });

  it('clears everything on reset and tells listeners', () => {
    const storage = memoryStorage();
    const store = createStore(storage);
    const listener = vi.fn();
    store.subscribe(listener);
    store.answer('hick', 1);
    store.openEarly(9);
    store.reset();
    expect(listener).toHaveBeenCalledTimes(3);
    expect(store.answeredCount()).toBe(0);
    expect(store.isOpen(9, before)).toBe(false);
    expect(createStore(storage).answeredCount()).toBe(0);
  });

  it('reseals one storey and forgets its answer, leaving the rest', () => {
    const storage = memoryStorage();
    const store = createStore(storage);
    store.openEarly(9);
    store.answer('hick', 1);
    store.openEarly(24);
    store.answer('last', 2);
    const listener = vi.fn();
    store.subscribe(listener);
    store.reseal(24, 'last');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.isOpen(24, before)).toBe(false);
    expect(store.answerFor('last')).toBeUndefined();
    expect(store.isOpen(9, before)).toBe(true);
    expect(store.answerFor('hick')).toBe(1);
    expect(createStore(storage).isOpen(24, before)).toBe(false);
    store.reseal(24, 'last');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
