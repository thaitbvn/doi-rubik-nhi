import type { CubeState } from '../cube';
import type { Move } from '../moves';
import { isStageComplete } from '../stages';
import type { Step } from '../steps';
import { StepBuilder } from './builder';
import { macroSearch } from './macro';
import type { StageResult } from './types';

const MACROS: Step[][] = [0, 1, 2, 3].map(m => [
  ...(m ? [{ kind: 'turn', move: { axis: 'U', turns: m } as Move } as Step] : []),
  { kind: 'dance', dance: 'thangMayKep', repeat: 1 } as Step,
]);

/** Trận 5 – Dấu cộng vàng: dot → L → line → cross with Thang máy kẹp. */
export function solveStage5(s: CubeState): StageResult {
  if (!isStageComplete(4, s)) throw new Error('Trận 5 cần hai tầng dưới xong trước');
  const b = new StepBuilder(s);
  const plan = macroSearch(b.cur, MACROS, x => isStageComplete(5, x), 3);
  if (!plan) throw new Error('Không tìm được cách làm dấu cộng vàng');
  plan.forEach(st => b.push(st));
  return { stage: 5, steps: b.result(), end: b.cur };
}
