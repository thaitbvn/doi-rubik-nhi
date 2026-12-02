import type { CubeState } from './cube';
import { DANCES, type DanceId } from './dances';
import { applyMoves, invertMoves, KID_FACES, type Axis, type Move } from './moves';
import { parseMoves } from './notation';

export type Step =
  | { kind: 'turn'; move: Move; note?: string }
  | { kind: 'rotate'; move: Move; note?: string }
  | { kind: 'dance'; dance: DanceId; repeat: number; note?: string };

const ROTATIONS = new Set<Axis>(['x', 'y', 'z']);

function moveStep(move: Move): Step {
  return ROTATIONS.has(move.axis) ? { kind: 'rotate', move } : { kind: 'turn', move };
}

/** "R U' y" → turn/rotate steps. */
export function turnSteps(text: string): Step[] {
  return parseMoves(text).map(moveStep);
}

function stepMoves(step: Step): Move[] {
  if (step.kind !== 'dance') return [step.move];
  const out: Move[] = [];
  for (let i = 0; i < step.repeat; i++) out.push(...DANCES[step.dance].moves);
  return out;
}

export function expandSteps(steps: readonly Step[]): Move[] {
  return steps.flatMap(stepMoves);
}

export function applySteps(s: CubeState, steps: readonly Step[]): CubeState {
  return applyMoves(s, expandSteps(steps));
}

/** Inverse sequence; an inverted dance becomes plain turns. */
export function invertSteps(steps: readonly Step[]): Step[] {
  return steps
    .slice()
    .reverse()
    .flatMap(step => invertMoves(stepMoves(step)).map(moveStep));
}

/** Merge adjacent turn/rotate steps on the same axis; dances are never merged or split. */
export function simplifySteps(steps: readonly Step[]): Step[] {
  const out: Step[] = [];
  for (const step of steps) {
    const top = out[out.length - 1];
    if (step.kind !== 'dance' && top && top.kind === step.kind && top.move.axis === step.move.axis) {
      const turns = (top.move.turns + step.move.turns) % 4;
      if (turns === 0) {
        out.pop();
      } else {
        const note = top.note ?? step.note;
        const merged: Step = { kind: step.kind, move: { axis: step.move.axis, turns: turns as 1 | 2 | 3 } };
        out[out.length - 1] = note === undefined ? merged : { ...merged, note };
      }
    } else {
      out.push(step.kind === 'dance' ? { ...step } : { ...step, move: { ...step.move } });
    }
  }
  return out;
}

/** Only U D R L F turns, whole-cube rotations and dances done at least once. */
export function isKidSafe(steps: readonly Step[]): boolean {
  return steps.every(step => {
    if (step.kind === 'turn') return (KID_FACES as readonly string[]).includes(step.move.axis);
    if (step.kind === 'rotate') return ROTATIONS.has(step.move.axis);
    return Number.isInteger(step.repeat) && step.repeat >= 1;
  });
}
