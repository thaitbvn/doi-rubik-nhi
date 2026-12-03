import { describe, it, expect } from 'vitest';
import { parseHash, routeHash } from './router';

describe('router', () => {
  it('parses lesson routes', () => {
    expect(parseHash('#/lesson/2/3')).toEqual({ name: 'lesson', match: 2, lesson: 3 });
  });
  it('falls back to home', () => {
    expect(parseHash('')).toEqual({ name: 'home' });
    expect(parseHash('#/zzz')).toEqual({ name: 'home' });
    expect(parseHash('#/lesson/x/1')).toEqual({ name: 'home' });
  });
  it('round-trips every valid route', () => {
    for (const h of ['#/', '#/map', '#/lesson/1/0', '#/rescue', '#/parent', '#/rewards']) {
      expect(routeHash(parseHash(h))).toBe(h);
    }
  });
});
