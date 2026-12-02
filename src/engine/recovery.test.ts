import { describe, it, expect, beforeAll } from 'vitest';
import { FACES, equalStates, isSolved } from './cube';
import { applyMoves, KID_FACES } from './moves';
import { parseMoves } from './notation';
import { mulberry32, randomMoves } from './rng';
import { applySteps, expandSteps, isKidSafe, turnSteps } from './steps';
import { avoidBackMoves, initRecoverySolver, planRecovery } from './recovery';
import { S } from './testUtils';

describe('recovery', () => {
  beforeAll(() => initRecoverySolver(), 60_000);

  it('solves 30 random scrambles with kid-safe steps', () => {
    const rng = mulberry32(21);
    for (let k = 0; k < 30; k++) {
      const s = applyMoves(S, randomMoves(rng, 25, { faces: FACES }));
      const plan = planRecovery(s);
      expect(isKidSafe(plan)).toBe(true);
      expect(isSolved(applySteps(s, plan))).toBe(true);
    }
  }, 60_000);

  it('returns no steps for a solved cube', () => {
    expect(planRecovery(S)).toEqual([]);
  });

  it('undoes a single wrong turn in one step', () => {
    expect(planRecovery(applyMoves(S, parseMoves('U')))).toEqual(turnSteps("U'"));
    expect(planRecovery(applyMoves(S, parseMoves('F2')))).toEqual(turnSteps('F2'));
  });

  it('is never longer than a short kid scramble', () => {
    const rng = mulberry32(13);
    for (let k = 0; k < 60; k++) {
      const scramble = randomMoves(rng, 1 + (k % 3), { faces: KID_FACES });
      const s = applyMoves(S, scramble);
      const plan = planRecovery(s);
      expect(isSolved(applySteps(s, plan))).toBe(true);
      expect(expandSteps(plan).length).toBeLessThanOrEqual(scramble.length);
    }
  });

  it('undoes an accidental back turn with a turn of the whole cube', () => {
    const s = applyMoves(S, parseMoves('B'));
    const plan = planRecovery(s);
    expect(plan.length).toBeLessThanOrEqual(2);
    expect(isKidSafe(plan)).toBe(true);
    expect(isSolved(applySteps(s, plan))).toBe(true);
  });

  it('replaces back turns with y2, F, y2', () => {
    const steps = avoidBackMoves(parseMoves("B R B'"));
    expect(steps.some(s => s.kind !== 'dance' && s.move.axis === 'B')).toBe(false);
    expect(equalStates(applySteps(S, steps), applyMoves(S, parseMoves("B R B'")))).toBe(true);
  });
});
