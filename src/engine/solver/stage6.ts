import { applyMove, type Move } from '../moves';
import type { CubeState } from '../cube';
import { isStageComplete } from '../stages';
import type { Step } from '../steps';
import { StepBuilder, turnsUntil } from './builder';
import { macroSearch } from './macro';
import type { StageResult } from './types';

const MACROS: Step[][] = [0, 1, 2, 3].map(m => [
  ...(m ? [{ kind: 'turn', move: { axis: 'U', turns: m } as Move } as Step] : []),
  { kind: 'dance', dance: 'xoayBong', repeat: 1 } as Step,
]);

const alignable = (x: CubeState) =>
  [0, 1, 2, 3].some(k => isStageComplete(6, k ? applyMove(x, { axis: 'U', turns: k as 1 | 2 | 3 }) : x));

/** Trận 6 – Cạnh vàng: Xoáy bóng until the yellow edges can be lined up with one top turn. */
export function solveStage6(s: CubeState): StageResult {
  if (!isStageComplete(5, s)) throw new Error('Trận 6 cần dấu cộng vàng xong trước');
  const b = new StepBuilder(s);
  const plan = macroSearch(b.cur, MACROS, alignable, 3);
  if (!plan) throw new Error('Không tìm được cách xếp cạnh vàng');
  plan.forEach(st => b.push(st));
  b.turn('U', turnsUntil(b.cur, 'U', x => isStageComplete(6, x)));
  return { stage: 6, steps: b.result(), end: b.cur };
}
