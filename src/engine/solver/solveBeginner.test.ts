import { describe, it, expect } from 'vitest';
import { FACES, isSolved } from '../cube';
import { applyMoves, KID_FACES } from '../moves';
import { parseMoves } from '../notation';
import { mulberry32, randomMoves } from '../rng';
import { makeScramble } from '../scramble';
import { isStageComplete } from '../stages';
import { applySteps, isKidSafe } from '../steps';
import { S } from '../testUtils';
import { solveBeginner } from './index';

const HOLDS = ['', 'y', "y'", 'x', "x'", 'z', "z'", 'z2', 'x2', 'x y', "z' y2"];

describe('solveBeginner', () => {
  it('returns nothing for a solved cube', () => {
    expect(solveBeginner(S)).toEqual([]);
  });
  it('continues from the highest finished match, however the cube is held', () => {
    const scrambled = applyMoves(S, randomMoves(mulberry32(8), 25, { faces: FACES }));
    const firstRun = solveBeginner(scrambled);
    const stage3End = firstRun.find(r => r.stage === 3)!.end;
    const held = applyMoves(stage3End, parseMoves('y z2'));
    const rerun = solveBeginner(held);
    expect(rerun[0].stage).toBe(4);
    expect(isSolved(rerun[rerun.length - 1].end)).toBe(true);
  });
  it('solves 500 scrambles held any way', () => {
    const rng = mulberry32(2026);
    for (let k = 0; k < 500; k++) {
      const hold = parseMoves(HOLDS[Math.floor(rng() * HOLDS.length)]);
      let cur = applyMoves(S, [...hold, ...randomMoves(rng, 25, { faces: FACES })]);
      const results = solveBeginner(cur);
      for (const r of results) {
        expect(isKidSafe(r.steps)).toBe(true);
        cur = applySteps(cur, r.steps);
        expect(isStageComplete(r.stage, cur)).toBe(true);
      }
      expect(isSolved(cur)).toBe(true);
    }
  }, 60_000);
});

describe('makeScramble', () => {
  it('uses only kid faces, 15 to 20 moves, never the same face twice in a row', () => {
    const rng = mulberry32(4);
    for (let k = 0; k < 100; k++) {
      const m = makeScramble(rng, 14 + (k % 8));
      expect(m.length).toBeGreaterThanOrEqual(15);
      expect(m.length).toBeLessThanOrEqual(20);
      m.forEach((mv, i) => {
        expect(KID_FACES).toContain(mv.axis);
        if (i) expect(mv.axis).not.toBe(m[i - 1].axis);
      });
    }
    expect(makeScramble(mulberry32(1)).length).toBe(18);
  });
});
