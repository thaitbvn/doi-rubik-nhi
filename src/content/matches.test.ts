import { describe, it, expect } from 'vitest';
import { DANCES, STAGE_NAMES, applySteps, isKidSafe, isSolved, solvedState, type StageId } from '../engine';
import { emptyProgress, isUnlocked, recordLesson } from '../app/progress';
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
  it('gives every match 4–5 lessons ending in a three-round final', () => {
    for (const m of MATCHES) {
      expect(m.lessons.length).toBeGreaterThanOrEqual(4);
      expect(m.lessons.length).toBeLessThanOrEqual(5);
      expect(m.lessons.map(l => l.kind).filter(k => k === 'final')).toEqual(['final']);
      const final = m.lessons[m.lessons.length - 1];
      expect(final.kind).toBe('final');
      expect(final.rounds.length).toBe(3);
      expect(new Set(m.lessons.map(l => l.title)).size).toBe(m.lessons.length);
    }
  });
  it('teaches each of the dances once, with a practice lesson', () => {
    expect(MATCHES.flatMap(m => m.dances).sort()).toEqual(Object.keys(DANCES).sort());
    for (const m of MATCHES) expect(m.lessons.filter(l => l.kind === 'dance').length).toBe(m.dances.length ? 1 : 0);
  });
  it('starts every puzzle solved and brings it back, on every replay', () => {
    for (const m of MATCHES) for (const l of m.lessons) for (let plays = 0; plays <= 6; plays++) {
      for (const r of buildRounds(l, plays)) {
        expect(isSolved(applySteps(solvedState(), [...r.setup, ...r.solution, ...r.cleanup]))).toBe(true);
        expect(r.stage).toBe(m.id);
      }
    }
  }, 60_000);
  it('opens match after match up to the last final, keeping stars won before', () => {
    let p = emptyProgress();
    for (const m of MATCHES) {
      m.lessons.forEach((l, k) => {
        expect(isUnlocked(p, m.id, k, lessonsInMatch)).toBe(true);
        expect(isUnlocked(p, m.id + 1, 0, lessonsInMatch)).toBe(false);
        p = recordLesson(p, m.id, k, 3, l.kind === 'final');
      });
    }
    expect(p.matchesWon).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it('builds every lesson with kid-safe steps', () => {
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
    expect(lessonsInMatch(3)).toBe(5);
    expect(lessonsInMatch(99)).toBe(0);
  });
  it('varies the final rounds between plays', () => {
    const final = MATCHES[0].lessons[4];
    expect(final.kind).toBe('final');
    expect(buildRounds(final, 0)).not.toEqual(buildRounds(final, 1));
  });
});
