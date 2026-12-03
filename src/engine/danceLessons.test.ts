import { describe, it, expect } from 'vitest';
import { isSolved } from './cube';
import type { DanceId } from './dances';
import { buildLesson, type LessonVariant } from './lessons';
import { isStageComplete, type StageId } from './stages';
import { applySteps, expandSteps, isKidSafe, type Step } from './steps';
import { S } from './testUtils';

/** variant → match, and how often the solution does each dance. */
const CASES: [LessonVariant, StageId, Partial<Record<DanceId, number>>[]][] = [
  ['corner-1', 3, [{ thangMay: 1 }]],
  ['corner-3', 3, [{ thangMay: 3 }]],
  ['corner-5', 3, [{ thangMay: 5 }]],
  ['corner-two', 3, [{ thangMay: 2 }]],
  ['corner-stuck', 3, [{ thangMay: 4 }]],
  ['cycle-thangMay', 3, [{ thangMay: 6 }]],
  ['edge-right', 4, [{ rePhai: 1 }]],
  ['edge-left', 4, [{ reTrai: 1 }]],
  ['edge-any', 4, [{ rePhai: 1 }, { reTrai: 1 }]],
  ['yellow-line', 5, [{ thangMayKep: 1 }]],
  ['yellow-l', 5, [{ thangMayKep: 2 }]],
  ['yellow-dot', 5, [{ thangMayKep: 3 }]],
  ['sides-1', 6, [{ xoayBong: 1 }]],
  ['sides-2', 6, [{ xoayBong: 2 }]],
  ['swap-1', 7, [{ doiGoc: 1 }]],
  ['swap-2', 7, [{ doiGoc: 2 }]],
  ['twist', 7, [{ thangMay: 6 }]],
  ['swap-twist', 7, [{ doiGoc: 1, thangMay: 6 }]],
  ['cycle-doiGoc', 7, [{ doiGoc: 3 }]],
];

function count(steps: Step[]): Partial<Record<DanceId, number>> {
  const out: Partial<Record<DanceId, number>> = {};
  for (const s of steps) if (s.kind === 'dance') out[s.dance] = (out[s.dance] ?? 0) + s.repeat;
  return out;
}

describe('lessons for matches 3–7', () => {
  for (const [variant, stage, dances] of CASES) {
    for (const align of [false, true]) {
      it(`${variant}${align ? ' (align)' : ''}: kid-safe, right dance, back to solved`, () => {
        for (const seed of [...Array.from({ length: 40 }, (_, i) => i + 1), 1001, 2003, 9005]) {
          const l = buildLesson(variant, seed, align);
          expect(l.stage).toBe(stage);
          expect(isKidSafe([...l.setup, ...l.solution, ...l.cleanup])).toBe(true);
          expect(expandSteps(l.setup).length).toBeLessThanOrEqual(22);
          const start = applySteps(S, l.setup);
          const end = applySteps(start, l.solution);
          if (!variant.startsWith('cycle')) expect(isStageComplete(stage, start)).toBe(false);
          expect(isStageComplete(stage, end)).toBe(true);
          expect(l.cleanup).toEqual([]);
          expect(isSolved(end)).toBe(true);
          expect(dances).toContainEqual(count(l.solution));
          expect(buildLesson(variant, seed, align)).toEqual(l);
        }
      }, 60_000);
    }
  }

  it('starts with the dance itself unless asked to line up first', () => {
    for (const v of ['corner-1', 'edge-right', 'edge-left', 'yellow-line', 'sides-1', 'swap-1'] as LessonVariant[]) {
      expect(buildLesson(v, 1).solution.map(s => s.kind)).toEqual(['dance']);
    }
  });

  it('offers different puzzles on later plays when aligned', () => {
    for (const v of ['corner-1', 'edge-any', 'yellow-line', 'sides-1', 'swap-1'] as LessonVariant[]) {
      const seen = new Set([0, 1, 2, 3, 4, 5].map(p => JSON.stringify(buildLesson(v, 1 + p * 1000, true).setup)));
      expect(seen.size).toBeGreaterThan(1);
    }
  });
});
