import { describe, expect, it } from 'vitest';
import { isUnlocked, nextUnlock, parseDayHash, unlockInstant } from './clock';

describe('unlock clock', () => {
  it('opens storey 1 at midnight MST on 1 December 2026', () => {
    expect(unlockInstant(1)).toBe(Date.UTC(2026, 11, 1, 7));
    expect(new Date(unlockInstant(24)).toISOString()).toBe('2026-12-24T07:00:00.000Z');
  });

  it('is sealed until the instant and open from it', () => {
    const at = unlockInstant(1);
    expect(isUnlocked(1, at - 1)).toBe(false);
    expect(isUnlocked(1, at)).toBe(true);
  });

  it('finds the next storey to open', () => {
    expect(nextUnlock(Date.UTC(2026, 10, 28))).toEqual({ day: 1, at: unlockInstant(1) });
    expect(nextUnlock(unlockInstant(5))).toEqual({ day: 6, at: unlockInstant(6) });
    expect(nextUnlock(unlockInstant(24))).toBeNull();
  });

  it('reads storey numbers from the hash and ignores nonsense', () => {
    expect(parseDayHash('#day-7')).toBe(7);
    expect(parseDayHash('#day-24')).toBe(24);
    for (const bad of ['#day-0', '#day-25', '#day-abc', '#day-', '', '#day-7x', '#day-007']) {
      expect(parseDayHash(bad), bad).toBeNull();
    }
  });
});
