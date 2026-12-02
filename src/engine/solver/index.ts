import { isSolved, type CubeState } from '../cube';
import { isStageComplete, type StageId } from '../stages';
import { solveStage1 } from './stage1';
import { solveStage2 } from './stage2';
import { solveStage3 } from './stage3';
import { solveStage4 } from './stage4';
import { solveStage5 } from './stage5';
import { solveStage6 } from './stage6';
import { solveStage7 } from './stage7';
import type { StageResult } from './types';

const SOLVERS: Record<StageId, (s: CubeState) => StageResult> = {
  1: solveStage1,
  2: solveStage2,
  3: solveStage3,
  4: solveStage4,
  5: solveStage5,
  6: solveStage6,
  7: solveStage7,
};

/** Beginner-method solve, continuing from the highest match already won. */
export function solveBeginner(s: CubeState): StageResult[] {
  if (isSolved(s)) return [];
  const done = ([6, 5, 4, 3, 2] as StageId[]).find(k => isStageComplete(k, s)) ?? 0;
  const results: StageResult[] = [];
  let cur = s;
  for (let k = done + 1; k <= 7; k++) {
    const r = SOLVERS[k as StageId](cur);
    results.push(r);
    cur = r.end;
  }
  return results;
}

export type { StageResult } from './types';
export { solveStage1, solveStage2, solveStage3, solveStage4, solveStage5, solveStage6, solveStage7 };
export { TEMP_MESS_NOTE } from './stage7';
