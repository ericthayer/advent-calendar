import { describe, expect, it } from 'vitest';
import frontDoor from '../../index.html?raw';
import page from '../../pick/index.html?raw';
import { ENTERED_KEY } from './choice';
import { experiences } from './experiences';

describe('the slot machine page without JavaScript', () => {
  it('knows three calendars', () => {
    expect(experiences.map((experience) => experience.id)).toEqual(['tower', 'boardwalk', 'atlas']);
  });

  it('links every calendar with the same address, name and blurb as experiences.ts', () => {
    for (const { id, href, name, blurb } of experiences) {
      expect(page).toContain(`data-pick="${id}" href="${href}"`);
      expect(page).toContain(`<span class="tag__name">${name}</span>`);
      expect(page).toContain(blurb);
    }
  });
});

describe('the Tower front door', () => {
  it('reads the key the slot machine writes', () => {
    expect(frontDoor).toContain(`var key = '${ENTERED_KEY}';`);
  });

  it('sends a fresh visit to the slot machine', () => {
    expect(frontDoor).toContain("location.replace('./pick/')");
  });
});
