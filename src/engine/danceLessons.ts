// Puzzles for matches 3–7: undo a model solution from a solved cube, then let the beginner solver redo it.
import { isSolved, solvedState, type CubeState } from './cube';
import type { DanceId } from './dances';
import type { Rng } from './rng';
import { solveStage3 } from './solver/stage3';
import { solveStage4 } from './solver/stage4';
import { solveStage5 } from './solver/stage5';
import { solveStage6 } from './solver/stage6';
import { solveStage7 } from './solver/stage7';
import type { StageResult } from './solver/types';
import { applySteps, invertSteps, simplifySteps, turnSteps, type Step } from './steps';

export type DanceVariant =
  | 'corner-1' | 'corner-3' | 'corner-5' | 'corner-two' | 'corner-stuck' | 'cycle-thangMay'
  | 'edge-right' | 'edge-left' | 'edge-any'
  | 'yellow-line' | 'yellow-l' | 'yellow-dot'
  | 'sides-1' | 'sides-2'
  | 'swap-1' | 'swap-2' | 'twist' | 'swap-twist' | 'cycle-doiGoc';

type DanceStage = 3 | 4 | 5 | 6 | 7;

const SOLVE: Record<DanceStage, (s: CubeState) => StageResult> = {
  3: solveStage3,
  4: solveStage4,
  5: solveStage5,
  6: solveStage6,
  7: solveStage7,
};

/** Doing these dances this many times brings the cube back. */
const CYCLE: Partial<Record<DanceId, number>> = { thangMay: 6, doiGoc: 3 };

const dance = (id: DanceId, repeat = 1): Step => ({ kind: 'dance', dance: id, repeat });
const pick = <T>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length)];

/** Model solutions ("plans"), cube held yellow up. */
const PLANS: Partial<Record<DanceVariant, { stage: DanceStage; plans: Step[][] }>> = {
  'corner-1': { stage: 3, plans: [[dance('thangMay')]] },
  'corner-3': { stage: 3, plans: [[dance('thangMay', 3)]] },
  'corner-5': { stage: 3, plans: [[dance('thangMay', 5)]] },
  'corner-two': {
    stage: 3,
    plans: ['y U', "y' U'"].map(link => [dance('thangMay'), ...turnSteps(link), dance('thangMay')]),
  },
  'corner-stuck': { stage: 3, plans: [[dance('thangMay', 4)]] },
  'edge-right': { stage: 4, plans: [[dance('rePhai')]] },
  'edge-left': { stage: 4, plans: [[dance('reTrai')]] },
  'edge-any': { stage: 4, plans: [[dance('rePhai')], [dance('reTrai')]] },
  'yellow-line': { stage: 5, plans: [[dance('thangMayKep')]] },
  'yellow-l': { stage: 5, plans: [[dance('thangMayKep'), dance('thangMayKep')]] },
  'yellow-dot': { stage: 5, plans: [[dance('thangMayKep'), dance('thangMayKep'), ...turnSteps('U'), dance('thangMayKep')]] },
  'sides-1': { stage: 6, plans: [[dance('xoayBong')]] },
  'sides-2': { stage: 6, plans: [[dance('xoayBong'), ...turnSteps("U'"), dance('xoayBong')]] },
  'swap-1': { stage: 7, plans: [[dance('doiGoc')]] },
  'swap-2': { stage: 7, plans: [[dance('doiGoc', 2)]] },
};

/** Match 7 twists have a much shorter way in than undoing six Thang máy. */
const TWISTS: Partial<Record<DanceVariant, string[]>> = {
  twist: [
    "R' D2 R F D2 F' U F D2 F' R' D2 R U'",
    "R' D2 R F D2 F' U2 F D2 F' R' D2 R U2",
    "R' D2 R F D2 F' U' F D2 F' R' D2 R U",
  ],
  'swap-twist': ["R' F' L F R F' L' F", "F R F' L F R' F' L'"],
};

/** What to do first when the piece is not already in front of the child. */
const PREFIXES: Record<DanceStage, string[]> = {
  3: ['U', "U'", 'U2', 'y', "y'", 'y U', "y' U'"],
  4: ['y', "y'", 'U', "U'", 'y U2', "y' U2"],
  5: ['U', "U'"],
  6: ['U', "U'", 'U2'],
  7: ['y', "y'", 'y2'],
};

const reps = (steps: readonly Step[]) => steps.reduce((n, s) => n + (s.kind === 'dance' ? s.repeat : 0), 0);

/** Steps that undo a plan; a repeated dance is undone by finishing its cycle when that is shorter. */
function undo(plan: readonly Step[]): Step[] {
  return plan
    .slice()
    .reverse()
    .flatMap((step): Step[] => {
      const cycle = step.kind === 'dance' ? CYCLE[step.dance] : undefined;
      if (step.kind === 'dance' && cycle && cycle - step.repeat <= step.repeat) return [dance(step.dance, cycle - step.repeat)];
      return invertSteps([step]);
    });
}

function shuffled<T>(rng: Rng, list: readonly T[]): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface DanceCase {
  stage: DanceStage;
  setup: Step[];
  solution: Step[];
}

/** `align` adds a cube or top turn before the dance, as happens in a real solve. */
export function danceCase(variant: DanceVariant, rng: Rng, align: boolean): DanceCase {
  const flip = turnSteps(align ? pick(rng, ['z2', 'x2']) : 'z2');
  if (variant === 'cycle-thangMay') return { stage: 3, setup: flip, solution: [dance('thangMay', CYCLE.thangMay)] };
  if (variant === 'cycle-doiGoc') return { stage: 7, setup: flip, solution: [dance('doiGoc', CYCLE.doiGoc)] };

  const twists = TWISTS[variant];
  if (twists) {
    const setup = [...flip, ...turnSteps(align ? pick(rng, twists) : twists[0])];
    return { stage: 7, setup, solution: solveStage7(applySteps(solvedState(), setup)).steps };
  }

  const { stage, plans } = PLANS[variant]!;
  const plan = pick(rng, plans);
  // Symmetric puzzles can be solved another way from some angles: keep only those that end solved.
  for (const prefix of [...(align ? shuffled(rng, PREFIXES[stage]) : []), '']) {
    const setup = simplifySteps([...flip, ...undo([...turnSteps(prefix), ...plan])]);
    const { steps, end } = SOLVE[stage](applySteps(solvedState(), setup));
    if (isSolved(end) && reps(steps) === reps(plan)) return { stage, setup, solution: steps };
  }
  throw new Error(`Không tạo được đề ${variant}`);
}
