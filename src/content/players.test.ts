import { describe, it, expect } from 'vitest';
import { emptyProgress, recordLesson } from '../app/progress';
import { PLAYERS, isPlayerOpen, newestPlayer } from './players';

describe('players', () => {
  it('is a full team of eleven with their own names and numbers', () => {
    expect(PLAYERS.length).toBe(11);
    expect(new Set(PLAYERS.map(p => p.name)).size).toBe(11);
    expect(new Set(PLAYERS.map(p => p.number)).size).toBe(11);
  });
  it('every match won opens one player; the last four wait for full solves', () => {
    let p = emptyProgress();
    expect(newestPlayer(p)).toBeNull();
    for (let m = 1; m <= 7; m++) {
      p = recordLesson(p, m, 4, 3, true);
      expect(PLAYERS.filter(x => isPlayerOpen(x, p)).length).toBe(m);
      expect(newestPlayer(p)?.unlock).toEqual({ match: m });
    }
    expect(PLAYERS.filter(x => 'solves' in x.unlock).length).toBe(4);
  });
});
