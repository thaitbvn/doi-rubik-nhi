import { CENTER, YELLOW, type CubeState, type FaceName } from '../cube';
import type { Step } from '../steps';

const TO_TOP: Record<FaceName, Step[]> = {
  U: [],
  D: [{ kind: 'rotate', move: { axis: 'z', turns: 2 } }],
  F: [{ kind: 'rotate', move: { axis: 'x', turns: 1 } }],
  B: [{ kind: 'rotate', move: { axis: 'x', turns: 3 } }],
  L: [{ kind: 'rotate', move: { axis: 'z', turns: 1 } }],
  R: [{ kind: 'rotate', move: { axis: 'z', turns: 3 } }],
};

/** Whole-cube rotation that brings the yellow centre to the top, keeping the front where possible. */
export function yellowUpRotation(s: CubeState): Step[] {
  const face = (Object.keys(CENTER) as FaceName[]).find(f => s[CENTER[f]] === YELLOW)!;
  return TO_TOP[face].map(step => (step.kind === 'dance' ? step : { ...step, move: { ...step.move } }));
}
