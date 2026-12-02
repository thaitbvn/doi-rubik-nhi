import Cube from 'cubejs';
import { isSolved, type CubeState } from './cube';
import { KID_FACES, type Move } from './moves';
import { parseMoves } from './notation';
import { iddfs } from './solver/search';
import { applySteps, simplifySteps, type Step } from './steps';
import { toKociembaString } from './validate';

const SHORT_DEPTH = 4;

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

/**
 * Exact search for a few wrong turns (the usual reason for Cứu bóng): kid faces only,
 * optionally after one y rotation so an accidental back turn becomes a front turn.
 */
function shortRecovery(s: CubeState): Step[] | null {
  let best: Step[] | null = null;
  for (const k of [0, 2, 1, 3]) {
    const pre: Step[] = k ? [{ kind: 'rotate', move: { axis: 'y', turns: k as 1 | 2 | 3 } }] : [];
    const limit = Math.min(SHORT_DEPTH, (best ? best.length - 1 : SHORT_DEPTH + 1) - pre.length);
    if (limit < 0) continue;
    const seq = iddfs(k ? applySteps(s, pre) : s, isSolved, KID_FACES, limit);
    if (seq && (!best || pre.length + seq.length < best.length)) {
      best = [...pre, ...seq.map((move): Step => ({ kind: 'turn', move }))];
    }
  }
  return best;
}

/** Shortest-path way back to a solved cube, as kid-safe steps. */
export function planRecovery(s: CubeState): Step[] {
  if (isSolved(s)) return [];
  const short = shortRecovery(s);
  if (short) return short;
  initRecoverySolver();
  const solution = Cube.fromString(toKociembaString(s)).solve();
  return avoidBackMoves(parseMoves(solution));
}
