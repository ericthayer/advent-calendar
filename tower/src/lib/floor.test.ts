import { describe, expect, it } from 'vitest';
import { floorPath, project, SQUARE } from './floor';

describe('floor', () => {
  it('leaves the front edge where it was and widens the squares toward the viewer', () => {
    expect(project(SQUARE, 0)).toEqual([SQUARE, 0]);
    const [near] = project(SQUARE, SQUARE * 4);
    expect(near).toBeGreaterThan(SQUARE * 1.5);
  });

  it('starts with an ink square just right of the middle, as the old gradient did', () => {
    expect(floorPath()).toContain('M0 0L48 0L');
  });
});
