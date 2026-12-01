import { describe, expect, it } from 'vitest';
import { CHOICE_KEY, ENTERED_KEY, draw, markEntered, readChoice, saveChoice } from './choice';

function memory(): Storage {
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

const broken = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

describe('the remembered pick', () => {
  it('is empty on a first visit', () => {
    expect(readChoice(memory())).toBeNull();
  });

  it('comes back after it is saved', () => {
    const storage = memory();
    saveChoice('boardwalk', storage);
    expect(storage.getItem(CHOICE_KEY)).toBe('boardwalk');
    expect(readChoice(storage)).toBe('boardwalk');
  });

  it('ignores a value that is not one of the calendars', () => {
    const storage = memory();
    storage.setItem(CHOICE_KEY, 'casino');
    expect(readChoice(storage)).toBeNull();
  });

  it('survives storage that throws', () => {
    expect(readChoice(broken)).toBeNull();
    expect(() => saveChoice('atlas', broken)).not.toThrow();
    expect(() => markEntered(broken)).not.toThrow();
  });

  it('marks this tab as past the slot machine', () => {
    const session = memory();
    markEntered(session);
    expect(session.getItem(ENTERED_KEY)).toBe('1');
  });
});

describe('the draw', () => {
  const calendars = ['tower', 'boardwalk', 'atlas'] as const;

  it('can land on every calendar', () => {
    expect(draw(calendars, null, () => 0)).toBe('tower');
    expect(draw(calendars, null, () => 0.5)).toBe('boardwalk');
    expect(draw(calendars, null, () => 0.999)).toBe('atlas');
  });

  it('never repeats the calendar it replaces', () => {
    for (const random of [0, 0.3, 0.6, 0.999]) {
      expect(draw(calendars, 'boardwalk', () => random)).not.toBe('boardwalk');
    }
  });

  it('stays in range when the random source returns 1', () => {
    expect(draw(calendars, null, () => 1)).toBe('atlas');
  });

  it('returns the only option there is', () => {
    expect(draw(['tower'], 'tower')).toBe('tower');
  });
});
