import Cube from 'cubejs';
import { isSolved, type CubeState } from './cube';
import type { Move } from './moves';
import { parseMoves } from './notation';
import { simplifySteps, type Step } from './steps';
import { toKociembaString } from './validate';

let ready = false;

/** Builds the two-phase tables (a few seconds). Safe to call repeatedly. */
export function initRecoverySolver(): void {
  if (ready) return;
  Cube.initSolver();
  ready = true;
}

/** B^k → y2, F^k, y2 so the child never turns the back face. */
export function avoidBackMoves(ms: readonly Move[]): Step[] {
  const steps: Step[] = ms.flatMap((m): Step[] => {
    if (m.axis === 'B') {
      const y2: Step = { kind: 'rotate', move: { axis: 'y', turns: 2 } };
      return [y2, { kind: 'turn', move: { axis: 'F', turns: m.turns } }, { ...y2, move: { ...y2.move } }];
    }
    return [m.axis === 'x' || m.axis === 'y' || m.axis === 'z' ? { kind: 'rotate', move: m } : { kind: 'turn', move: m }];
  });
  return simplifySteps(steps);
}

/** Shortest-path way back to a solved cube, as kid-safe steps. */
export function planRecovery(s: CubeState): Step[] {
  if (isSolved(s)) return [];
  initRecoverySolver();
  const solution = Cube.fromString(toKociembaString(s)).solve();
  return avoidBackMoves(parseMoves(solution));
}
