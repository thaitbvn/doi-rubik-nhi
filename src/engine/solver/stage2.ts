import { CENTER, WHITE, type Color, type CubeState } from '../cube';
import { applyMove, type Move } from '../moves';
import { EDGE_SLOTS, findEdge } from '../pieces';
import { isStageComplete } from '../stages';
import { applySteps, simplifySteps, type Step } from '../steps';
import { yellowUpRotation } from './orient';
import type { StageResult } from './types';
import { petals, placedCross } from './whiteEdges';

const UF_SLOT = EDGE_SLOTS.findIndex(e => e.pos.join() === '0,1,1');
const Y_COST = [0, 1, 2, 1];

function turnsUntil(s: CubeState, axis: 'y' | 'U', ok: (x: CubeState) => boolean): number {
  let cur = s;
  for (let k = 0; k < 4; k++) {
    if (ok(cur)) return k;
    cur = applyMove(cur, { axis, turns: 1 });
  }
  throw new Error('unreachable');
}

/** Trận 2 – Dấu cộng trắng: each petal goes down with "y to its colour, U to line up, F2". */
export function solveStage2(s: CubeState): StageResult {
  if (petals(s).length + placedCross(s).length !== 4) {
    throw new Error('Trận 2 cần mỗi cạnh trắng là cánh hoa hoặc đã đúng chỗ');
  }
  const steps: Step[] = [...yellowUpRotation(s)];
  let cur = applySteps(s, steps);
  const push = (step: Step) => {
    steps.push(step);
    if (step.kind !== 'dance') cur = applyMove(cur, step.move);
  };
  while (petals(cur).length > 0) {
    const options = petals(cur).map(c => ({ c, k: turnsUntil(cur, 'y', x => x[CENTER.F] === c) }));
    options.sort((a, b) => Y_COST[a.k] - Y_COST[b.k]);
    const { c, k } = options[0];
    if (k) push({ kind: 'rotate', move: { axis: 'y', turns: k } as Move });
    const m = turnsUntil(cur, 'U', x => findEdge(x, WHITE, c as Color).slot === UF_SLOT);
    if (m) push({ kind: 'turn', move: { axis: 'U', turns: m } as Move });
    push({ kind: 'turn', move: { axis: 'F', turns: 2 } });
  }
  if (!isStageComplete(2, cur)) throw new Error('Trận 2 chưa xong dấu cộng trắng');
  return { stage: 2, steps: simplifySteps(steps), end: cur };
}
