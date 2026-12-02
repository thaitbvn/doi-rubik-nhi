import { it, expect } from 'vitest';
import { FACES, equalStates, isSolved } from '../cube';
import { applyMoves } from '../moves';
import { parseMoves } from '../notation';
import { mulberry32, randomMoves } from '../rng';
import { isStageComplete } from '../stages';
import { applySteps, expandSteps, isKidSafe } from '../steps';
import { S } from '../testUtils';
import { solveBeginner } from './index';

const HOLDS = ['', 'y', "y'", 'x', "x'", 'z', "z'", 'z2', 'x2', 'x y', "z' y2"];

it('solves 10,000 random scrambles with kid-safe steps', () => {
  const rng = mulberry32(10_000);
  let total = 0;
  let max = 0;
  for (let k = 0; k < 10_000; k++) {
    const hold = parseMoves(HOLDS[Math.floor(rng() * HOLDS.length)]);
    const start = applyMoves(S, [...hold, ...randomMoves(rng, 25, { faces: FACES })]);
    let cur = start;
    let moves = 0;
    for (const r of solveBeginner(start)) {
      expect(isKidSafe(r.steps)).toBe(true);
      const next = applySteps(cur, r.steps);
      expect(equalStates(next, r.end)).toBe(true);
      expect(isStageComplete(r.stage, next)).toBe(true);
      moves += expandSteps(r.steps).length;
      cur = next;
    }
    expect(isSolved(cur)).toBe(true);
    expect(moves).toBeLessThanOrEqual(280);
    total += moves;
    max = Math.max(max, moves);
  }
  console.log(`expanded moves per solve: average ${(total / 10_000).toFixed(1)}, max ${max}`);
});
