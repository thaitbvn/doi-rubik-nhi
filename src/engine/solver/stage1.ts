import type { CubeState } from '../cube';
import { applyMoves, KID_FACES } from '../moves';
import { applySteps, type Step } from '../steps';
import { yellowUpRotation } from './orient';
import { iddfs } from './search';
import type { StageResult } from './types';
import { petals } from './whiteEdges';

/** Trận 1 – Bông hoa trắng: four white edges around the yellow centre, white facing up. */
export function solveStage1(s: CubeState): StageResult {
  const steps: Step[] = [...yellowUpRotation(s)];
  let cur = applySteps(s, steps);
  while (petals(cur).length < 4) {
    const have = petals(cur);
    const seq = iddfs(
      cur,
      x => {
        const p = petals(x);
        return p.length > have.length && have.every(c => p.includes(c));
      },
      KID_FACES,
      6,
    );
    if (!seq) throw new Error('Không tìm được cách thêm cánh hoa');
    steps.push(...seq.map((move): Step => ({ kind: 'turn', move })));
    cur = applyMoves(cur, seq);
  }
  return { stage: 1, steps, end: cur };
}
