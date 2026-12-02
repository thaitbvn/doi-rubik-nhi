import { describe, it, expect } from 'vitest';
import { FACES, equalStates } from '../cube';
import { applyMoves } from '../moves';
import { mulberry32, randomMoves } from '../rng';
import { isStageComplete } from '../stages';
import { applySteps, isKidSafe, type Step } from '../steps';
import { S } from '../testUtils';
import { solveStage1 } from './stage1';
import { solveStage2 } from './stage2';
import { solveStage3 } from './stage3';
import { solveStage4 } from './stage4';

const only = (steps: Step[], dances: string[]) =>
  steps.every(s =>
    (s.kind === 'rotate' && s.move.axis === 'y') ||
    (s.kind === 'turn' && s.move.axis === 'U') ||
    (s.kind === 'dance' && dances.includes(s.dance)));

describe('stage 3 and 4 solvers', () => {
  it('solve 1000 random scrambles', () => {
    const rng = mulberry32(77);
    for (let k = 0; k < 1000; k++) {
      const s = applyMoves(S, randomMoves(rng, 25, { faces: FACES }));
      const r2 = solveStage2(solveStage1(s).end);
      const r3 = solveStage3(r2.end);
      expect(r3.stage).toBe(3);
      expect(isStageComplete(3, r3.end)).toBe(true);
      expect(only(r3.steps, ['thangMay'])).toBe(true);
      expect(equalStates(applySteps(r2.end, r3.steps), r3.end)).toBe(true);
      const r4 = solveStage4(r3.end);
      expect(r4.stage).toBe(4);
      expect(isStageComplete(4, r4.end)).toBe(true);
      expect(only(r4.steps, ['rePhai', 'reTrai'])).toBe(true);
      expect(isKidSafe([...r3.steps, ...r4.steps])).toBe(true);
      expect(equalStates(applySteps(r3.end, r4.steps), r4.end)).toBe(true);
    }
  }, 60_000);
  it('refuse to start before the previous match is won', () => {
    const scrambled = applyMoves(S, randomMoves(mulberry32(5), 25, { faces: FACES }));
    expect(() => solveStage3(scrambled)).toThrow();
    expect(() => solveStage4(scrambled)).toThrow();
  });
});
