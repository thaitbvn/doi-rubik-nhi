import { describe, it, expect } from 'vitest';
import { isSolved } from './cube';
import { buildLesson, type LessonVariant } from './lessons';
import { isStageComplete } from './stages';
import { applySteps, isKidSafe } from './steps';
import { petals } from './solver/whiteEdges';
import { S } from './testUtils';

const VARIANTS: LessonVariant[] = ['tour', 'daisy-first', 'daisy-middle', 'daisy-bottom', 'daisy-top-flipped', 'cross-1', 'cross-2', 'cross-4'];

describe('buildLesson', () => {
  for (const v of VARIANTS) {
    it(`${v}: kid-safe, completes its match and returns to solved`, () => {
      for (let seed = 1; seed <= 50; seed++) {
        const l = buildLesson(v, seed);
        expect(l.variant).toBe(v);
        expect(l.seed).toBe(seed);
        expect(isKidSafe(l.setup) && isKidSafe(l.solution) && isKidSafe(l.cleanup)).toBe(true);
        expect(l.solution.length).toBeGreaterThan(0);
        expect(l.setup.length).toBeLessThanOrEqual(12);
        const afterSetup = applySteps(S, l.setup);
        const afterSolution = applySteps(afterSetup, l.solution);
        if (v !== 'tour') expect(isStageComplete(l.stage, afterSolution)).toBe(true);
        expect(isSolved(applySteps(afterSolution, l.cleanup))).toBe(true);
        if (v === 'cross-1') expect(petals(afterSetup).length).toBe(1);
        if (v === 'cross-2') expect(petals(afterSetup).length).toBe(2);
        expect(buildLesson(v, seed)).toEqual(l);
      }
    }, 30_000);
  }
  it('tags each lesson with its match', () => {
    expect(buildLesson('tour', 1).stage).toBe(1);
    expect(buildLesson('daisy-middle', 1).stage).toBe(1);
    expect(buildLesson('cross-2', 1).stage).toBe(2);
    expect(buildLesson('cross-4', 3).id).toBe('cross-4-3');
  });
});
