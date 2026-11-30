import { describe, expect, it } from 'vitest';
import { DOOR_ZONE, peopleFor, personHtml } from './people';

const days = Array.from({ length: 24 }, (_, index) => index + 1);

describe('people on the tower', () => {
  it('puts a few people on every storey, never a crowd', () => {
    for (const day of days) {
      const count = peopleFor(day).length;
      expect(count, `storey ${day}`).toBeGreaterThanOrEqual(2);
      expect(count, `storey ${day}`).toBeLessThanOrEqual(4);
    }
  });

  it('stands everyone in the same place on every visit', () => {
    for (const day of days) expect(peopleFor(day)).toEqual(peopleFor(day));
  });

  it('keeps the floor in front of the door clear, and neighbours apart', () => {
    for (const day of days) {
      const floor = peopleFor(day)
        .filter((person) => person.step === undefined)
        .map((person) => person.at!);
      for (const at of floor) expect(at <= DOOR_ZONE[0] || at >= DOOR_ZONE[1], `storey ${day} at ${at}`).toBe(true);
      floor.sort((a, b) => a - b);
      for (let i = 1; i < floor.length; i++) expect(floor[i]! - floor[i - 1]!, `storey ${day}`).toBeGreaterThanOrEqual(6);
    }
  });

  it('has the top storey cheering at the sun', () => {
    const floor = peopleFor(24).filter((person) => person.step === undefined);
    expect(floor.every((person) => person.pose === 'cheer')).toBe(true);
  });

  it('draws a climber on a step and everyone else on the floor', () => {
    const climber = days.flatMap((day) => peopleFor(day)).find((person) => person.step !== undefined)!;
    expect(personHtml(climber)).toContain('person--climbing');
    expect(personHtml({ ...climber, step: undefined, at: 80 })).toContain('left:80%;--lift:');
  });
});
