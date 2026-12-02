import type { CubeState, FaceName } from '../cube';
import { applyMove, type Move } from '../moves';

const OPPOSITE: Partial<Record<FaceName, FaceName>> = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' };

/**
 * Iterative deepening over face turns. Among the shortest solutions it returns the one with the
 * fewest non-U turns (first in the fixed enumeration order on a tie).
 */
export function iddfs(
  start: CubeState,
  goal: (s: CubeState) => boolean,
  faces: readonly FaceName[],
  maxDepth: number,
): Move[] | null {
  if (goal(start)) return [];
  const order = faces.indexOf.bind(faces);
  for (let depth = 1; depth <= maxDepth; depth++) {
    let best: Move[] | null = null;
    let bestCost = Infinity;
    const path: Move[] = [];
    const walk = (s: CubeState, left: number, nonU: number) => {
      if (nonU >= bestCost) return;
      if (left === 0) {
        if (goal(s)) {
          best = path.slice();
          bestCost = nonU;
        }
        return;
      }
      const prev = path[path.length - 1]?.axis as FaceName | undefined;
      for (const face of faces) {
        if (face === prev) continue;
        // Opposite faces commute: only allow them in one order.
        if (prev && OPPOSITE[prev] === face && order(face) < order(prev)) continue;
        for (const turns of [1, 3, 2] as const) {
          const m = { axis: face, turns };
          path.push(m);
          walk(applyMove(s, m), left - 1, nonU + (face === 'U' ? 0 : 1));
          path.pop();
        }
      }
    };
    walk(start, depth, 0);
    if (best) return best;
  }
  return null;
}
