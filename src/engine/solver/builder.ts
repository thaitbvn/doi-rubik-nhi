import type { CubeState } from '../cube';
import type { DanceId } from '../dances';
import { applyMove, type Move } from '../moves';
import { applySteps, simplifySteps, type Step } from '../steps';
import { yellowUpRotation } from './orient';

/** Cost of y^k: one quarter turn either way is cheaper than a half turn. */
export const Y_COST = [0, 1, 2, 1];

/** Smallest k in 0..3 such that `ok` holds after k quarter turns of `axis`. */
export function turnsUntil(s: CubeState, axis: 'y' | 'U' | 'D', ok: (x: CubeState) => boolean): number {
  let cur = s;
  for (let k = 0; k < 4; k++) {
    if (ok(cur)) return k;
    cur = applyMove(cur, { axis, turns: 1 });
  }
  throw new Error(`Không xoay ${axis} được tới trạng thái cần`);
}

/** Accumulates kid steps while tracking the cube they produce. */
export class StepBuilder {
  steps: Step[] = [];
  cur: CubeState;

  constructor(start: CubeState, yellowUp = true) {
    this.cur = start;
    if (yellowUp) for (const st of yellowUpRotation(start)) this.push(st);
  }

  push(step: Step): void {
    this.steps.push(step);
    this.cur = applySteps(this.cur, [step]);
  }

  rotate(axis: 'y' | 'z' | 'x', turns: number): void {
    if (turns % 4) this.push({ kind: 'rotate', move: { axis, turns: turns % 4 } as Move });
  }

  turn(axis: 'U' | 'D' | 'F' | 'R' | 'L', turns: number): void {
    if (turns % 4) this.push({ kind: 'turn', move: { axis, turns: turns % 4 } as Move });
  }

  dance(dance: DanceId, repeat = 1, note?: string): void {
    this.push(note === undefined ? { kind: 'dance', dance, repeat } : { kind: 'dance', dance, repeat, note });
  }

  result(): Step[] {
    return simplifySteps(this.steps);
  }
}
