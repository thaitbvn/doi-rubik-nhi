import { describe, it, expect } from 'vitest';
import { FACES, equalStates, isSolved } from '../cube';
import { applyMoves } from '../moves';
import { mulberry32, randomMoves } from '../rng';
import { isStageComplete } from '../stages';
import { applySteps, isKidSafe, type Step } from '../steps';
import { S } from '../testUtils';
import { solveStage1 } from './stage1';
import { solveStage2 } from './stage2';
import { solveStage3 } from './stage3';
import { solveStage4 } from './stage4';
import { solveStage5 } from './stage5';
import { solveStage6 } from './stage6';
import { solveStage7, TEMP_MESS_NOTE } from './stage7';

const dancesOf = (steps: Step[]) => [...new Set(steps.flatMap(s => (s.kind === 'dance' ? [s.dance] : [])))];

describe('last-layer solvers', () => {
  it('solve 1000 random scrambles to the end', () => {
    const rng = mulberry32(99);
    for (let k = 0; k < 1000; k++) {
      const s = applyMoves(S, randomMoves(rng, 25, { faces: FACES }));
      const r4 = solveStage4(solveStage3(solveStage2(solveStage1(s).end).end).end);
      const r5 = solveStage5(r4.end);
      expect(isStageComplete(5, r5.end)).toBe(true);
      expect(dancesOf(r5.steps).every(d => d === 'thangMayKep')).toBe(true);
      const r6 = solveStage6(r5.end);
      expect(isStageComplete(6, r6.end)).toBe(true);
      expect(dancesOf(r6.steps).every(d => d === 'xoayBong')).toBe(true);
      const r7 = solveStage7(r6.end);
      expect(r7.stage).toBe(7);
      expect(isSolved(r7.end)).toBe(true);
      expect(dancesOf(r7.steps).every(d => d === 'doiGoc' || d === 'thangMay')).toBe(true);
      for (const [from, r] of [[r4.end, r5], [r5.end, r6], [r6.end, r7]] as const) {
        expect(isKidSafe(r.steps)).toBe(true);
        expect(equalStates(applySteps(from, r.steps), r.end)).toBe(true);
      }
      const notes = r7.steps.filter(st => st.note !== undefined);
      if (r7.steps.some(st => st.kind === 'dance' && st.dance === 'thangMay')) {
        expect(notes.length).toBe(1);
        expect(notes[0]).toMatchObject({ kind: 'dance', dance: 'thangMay', note: TEMP_MESS_NOTE });
      } else {
        expect(notes.length).toBe(0);
      }
    }
  }, 120_000);
  it('the temporary-mess note is the agreed text, in short sentences', () => {
    expect(TEMP_MESS_NOTE).toBe('Các tầng khác sẽ rối tạm thời, đừng lo! Làm tiếp sẽ tự về!');
    for (const sentence of TEMP_MESS_NOTE.split(/(?<=[.!?])\s+/)) {
      expect(sentence.split(/\s+/).length).toBeLessThanOrEqual(12);
    }
  });
});
