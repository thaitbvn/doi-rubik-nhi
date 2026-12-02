import { describe, it, expect, beforeAll } from 'vitest';
import { FACES, equalStates, isSolved } from './cube';
import { applyMoves } from './moves';
import { parseMoves } from './notation';
import { mulberry32, randomMoves } from './rng';
import { applySteps, isKidSafe } from './steps';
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

  it('replaces back turns with y2, F, y2', () => {
    const steps = avoidBackMoves(parseMoves("B R B'"));
    expect(steps.some(s => s.kind !== 'dance' && s.move.axis === 'B')).toBe(false);
    expect(equalStates(applySteps(S, steps), applyMoves(S, parseMoves("B R B'")))).toBe(true);
  });
});
