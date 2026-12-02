import type { CubeState } from '../cube';
import { applySteps, type Step } from '../steps';

/**
 * Breadth-first search over sequences of macros. Fewest macros wins (each macro holds one dance),
 * then fewest extra turn/rotate steps, then the fixed macro order.
 */
export function macroSearch(
  s: CubeState,
  macros: Step[][],
  goal: (x: CubeState) => boolean,
  maxMacros: number,
): Step[] | null {
  if (goal(s)) return [];
  let frontier: { state: CubeState; steps: Step[]; extra: number }[] = [{ state: s, steps: [], extra: 0 }];
  for (let depth = 1; depth <= maxMacros; depth++) {
    const next: typeof frontier = [];
    let best: { steps: Step[]; extra: number } | null = null;
    for (const node of frontier) {
      for (const macro of macros) {
        const state = applySteps(node.state, macro);
        const steps = [...node.steps, ...macro];
        const extra = node.extra + macro.filter(x => x.kind !== 'dance').length;
        if (goal(state) && (!best || extra < best.extra)) best = { steps, extra };
        next.push({ state, steps, extra });
      }
    }
    if (best) return best.steps;
    frontier = next;
  }
  return null;
}
