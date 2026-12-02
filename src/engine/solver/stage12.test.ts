import { describe, it, expect } from 'vitest';
import { CENTER, FACES, YELLOW, equalStates } from '../cube';
import { applyMoves } from '../moves';
import { parseMoves } from '../notation';
import { mulberry32, randomMoves } from '../rng';
import { isStageComplete } from '../stages';
import { applySteps, isKidSafe, type Step } from '../steps';
import { after, S } from '../testUtils';
import { yellowUpRotation } from './orient';
import { solveStage1 } from './stage1';
import { solveStage2 } from './stage2';

const onlyCrossMoves = (steps: Step[]) =>
  steps.every(s =>
    (s.kind === 'rotate' && s.move.axis === 'y') ||
    (s.kind === 'turn' && s.move.axis === 'U') ||
    (s.kind === 'turn' && s.move.axis === 'F' && s.move.turns === 2));

describe('yellowUpRotation', () => {
  it('puts yellow on top from every orientation', () => {
    for (const t of ['', 'x', 'x2', "x'", 'z', "z'", 'y', 'x y2']) {
      const s = applyMoves(S, parseMoves(t));
      expect(applySteps(s, yellowUpRotation(s))[CENTER.U]).toBe(YELLOW);
    }
    expect(yellowUpRotation(after('z2'))).toEqual([]);
  });
});

describe('stage 1 and 2 solvers', () => {
  it('solve 1000 random scrambles', () => {
    const rng = mulberry32(42);
    for (let k = 0; k < 1000; k++) {
      const s = applyMoves(S, randomMoves(rng, 25, { faces: FACES }));
      const r1 = solveStage1(s);
      expect(r1.stage).toBe(1);
      expect(isStageComplete(1, r1.end)).toBe(true);
      expect(isKidSafe(r1.steps)).toBe(true);
      expect(equalStates(applySteps(s, r1.steps), r1.end)).toBe(true);
      const r2 = solveStage2(r1.end);
      expect(r2.stage).toBe(2);
      expect(isStageComplete(2, r2.end)).toBe(true);
      expect(onlyCrossMoves(r2.steps)).toBe(true);
      expect(equalStates(applySteps(r1.end, r2.steps), r2.end)).toBe(true);
    }
  }, 60_000);
  it('does nothing when the daisy is already there', () => {
    expect(solveStage1(after('z2 F2 R2 L2 D2 U2 F2')).steps).toEqual([]);
  });
  it('stage 2 refuses a cube whose white edges are neither petals nor home', () => {
    expect(() => solveStage2(after("z2 R U R' F"))).toThrow();
  });
});
