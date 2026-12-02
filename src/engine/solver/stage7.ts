import { YELLOW, isSolved, type CubeState } from '../cube';
import type { Move } from '../moves';
import { CORNER_SLOTS } from '../pieces';
import { isStageComplete, yellowCornersPlaced } from '../stages';
import { applySteps, type Step } from '../steps';
import { StepBuilder, turnsUntil } from './builder';
import { macroSearch } from './macro';
import type { StageResult } from './types';

export const TEMP_MESS_NOTE = 'Các tầng khác sẽ rối tạm thời, đừng lo — làm tiếp sẽ tự về!';

const MACROS: Step[][] = [0, 1, 2, 3].map(m => [
  ...(m ? [{ kind: 'rotate', move: { axis: 'y', turns: m } as Move } as Step] : []),
  { kind: 'dance', dance: 'doiGoc', repeat: 1 } as Step,
]);

const DFR_DOWN = CORNER_SLOTS.find(c => c.pos.join() === '1,-1,1')!.stickers[0];
const yellowDown = (x: CubeState) => x[DFR_DOWN] === YELLOW;

/** Trận 7 – Góc vàng: Đổi góc to place the corners, then flip the cube and twist them with Thang máy. */
export function solveStage7(s: CubeState): StageResult {
  if (!isStageComplete(6, s)) throw new Error('Trận 7 cần cạnh vàng xong trước');
  const b = new StepBuilder(s);
  const plan = macroSearch(b.cur, MACROS, yellowCornersPlaced, 3);
  if (!plan) throw new Error('Không tìm được cách đặt góc vàng');
  plan.forEach(st => b.push(st));
  if (!isSolved(b.cur)) {
    b.rotate('z', 2);
    let noted = false;
    for (let i = 0; i < 4; i++) {
      if (!yellowDown(b.cur)) {
        const n = [2, 4].find(r => yellowDown(applySteps(b.cur, [{ kind: 'dance', dance: 'thangMay', repeat: r }])));
        if (n === undefined) throw new Error('Thang máy không vặn được góc vàng');
        b.dance('thangMay', n, noted ? undefined : TEMP_MESS_NOTE);
        noted = true;
      }
      if (i < 3) b.turn('D', 1);
    }
    b.turn('D', turnsUntil(b.cur, 'D', isSolved));
  }
  return { stage: 7, steps: b.result(), end: b.cur };
}
