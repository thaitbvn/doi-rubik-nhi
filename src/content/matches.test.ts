import { describe, it, expect } from 'vitest';
import { STAGE_NAMES, isKidSafe, type StageId } from '../engine';
import { MATCHES, buildRounds, lessonsInMatch } from './matches';

const words = (s: string) => s.trim().split(/\s+/).length;

describe('match catalogue', () => {
  it('has seven matches named like the stages', () => {
    expect(MATCHES.length).toBe(7);
    MATCHES.forEach((m, i) => {
      expect(m.id).toBe(i + 1);
      expect(m.name).toBe(STAGE_NAMES[(i + 1) as StageId]);
    });
  });
  it('builds every lesson of matches 1 and 2 with kid-safe steps', () => {
    for (const m of MATCHES) for (const l of m.lessons) for (let plays = 0; plays <= 3; plays++) {
      const rounds = buildRounds(l, plays);
      expect(rounds.length).toBe(l.rounds.length);
      for (const r of rounds) expect(isKidSafe([...r.setup, ...r.solution, ...r.cleanup])).toBe(true);
    }
  });
  it('keeps every spoken line to 12 words', () => {
    for (const m of MATCHES) {
      expect(words(m.goal)).toBeLessThanOrEqual(12);
      for (const l of m.lessons) expect(words(l.intro)).toBeLessThanOrEqual(12);
    }
  });
  it('counts lessons per match', () => {
    expect(lessonsInMatch(1)).toBe(5);
    expect(lessonsInMatch(2)).toBe(4);
    expect(lessonsInMatch(3)).toBe(0);
    expect(lessonsInMatch(99)).toBe(0);
  });
  it('varies the final rounds between plays', () => {
    const final = MATCHES[0].lessons[4];
    expect(final.kind).toBe('final');
    expect(buildRounds(final, 0)).not.toEqual(buildRounds(final, 1));
  });
});
