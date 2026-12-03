import { STICKERS, WHITE, isSolved, solvedState, type CubeState, type FaceName } from './cube';
import { danceCase, type DanceVariant } from './danceLessons';
import { applyMove, KID_FACES, type Move } from './moves';
import { EDGE_SLOTS, pieceSolved } from './pieces';
import { mulberry32, randomMoves, type Rng } from './rng';
import { solveStage1 } from './solver/stage1';
import { solveStage2 } from './solver/stage2';
import type { StageId } from './stages';
import { applySteps, invertSteps, simplifySteps, turnSteps, type Step } from './steps';

export type LessonVariant =
  | 'tour'
  | 'daisy-first'
  | 'daisy-middle'
  | 'daisy-bottom'
  | 'daisy-top-flipped'
  | 'cross-1'
  | 'cross-2'
  | 'cross-4'
  | DanceVariant;

export interface Lesson {
  id: string;
  stage: StageId;
  variant: LessonVariant;
  seed: number;
  setup: Step[];
  solution: Step[];
  cleanup: Step[];
}

const Z2: Step = { kind: 'rotate', move: { axis: 'z', turns: 2 } };
const z2 = (): Step => ({ ...Z2, move: { ...Z2.move } } as Step);
const turn = (axis: FaceName, turns: number): Step => ({ kind: 'turn', move: { axis, turns } as Move });

type DaisyKind = 'middle' | 'bottom' | 'top-flipped';

/** Is some white edge in the given place (cube held yellow up)? */
function hasWhiteEdge(s: CubeState, kind: DaisyKind): boolean {
  return EDGE_SLOTS.some(e => {
    const white = e.stickers.find(i => s[i] === WHITE);
    if (white === undefined) return false;
    const y = e.pos[1];
    const normalY = STICKERS[white].normal[1];
    if (kind === 'middle') return y === 0;
    if (kind === 'bottom') return y === -1 && normalY !== -1;
    return y === 1 && normalY !== 1;
  });
}

function daisyCase(kind: DaisyKind, rng: Rng): { setup: Step[]; solution: Step[] } {
  for (;;) {
    const n = 3 + Math.floor(rng() * 3);
    const setup = [z2(), ...randomMoves(rng, n, { faces: KID_FACES }).map(m => turn(m.axis as FaceName, m.turns))];
    const start = applySteps(solvedState(), setup);
    if (!hasWhiteEdge(start, kind)) continue;
    const solution = solveStage1(start).steps;
    if (solution.some(s => s.kind === 'turn')) return { setup, solution };
  }
}

const SIDE_FACES: FaceName[] = ['F', 'R', 'L'];
const DOWN_EDGE: Record<string, string> = { F: '0,-1,1', R: '1,-1,0', L: '-1,-1,0' };
const UP_EDGE: Record<string, string> = { F: '0,1,1', R: '1,1,0', L: '-1,1,0' };
const slotAt = (pos: string) => EDGE_SLOTS.find(e => e.pos.join() === pos)!;

/** Lift k white cross edges into petals: U^m (free slot above X), then X2. */
function crossSetup(k: number, rng: Rng): Step[] {
  const setup: Step[] = [z2()];
  let cur = applySteps(solvedState(), setup);
  const apply = (step: Step) => {
    setup.push(step);
    if (step.kind !== 'dance') cur = applyMove(cur, step.move);
  };
  for (let i = 0; i < k; i++) {
    const faces = SIDE_FACES.filter(x => {
      const e = slotAt(DOWN_EDGE[x]);
      return e.stickers.some(j => cur[j] === WHITE) && pieceSolved(cur, e);
    });
    const x = faces[Math.floor(rng() * faces.length)];
    const freeTurns = [0, 1, 2, 3].filter(m => {
      const s = m ? applyMove(cur, { axis: 'U', turns: m as 1 | 2 | 3 }) : cur;
      return !slotAt(UP_EDGE[x]).stickers.some(j => s[j] === WHITE);
    });
    const m = freeTurns[Math.floor(rng() * freeTurns.length)];
    if (m) apply(turn('U', m));
    apply(turn(x, 2));
  }
  const last = Math.floor(rng() * 4);
  if (last) apply(turn('U', last));
  return setup;
}

function cleanupFor(setup: Step[], solution: Step[]): Step[] {
  const end = applySteps(applySteps(solvedState(), setup), solution);
  return isSolved(end) ? [] : simplifySteps(invertSteps([...setup, ...solution]));
}

/** Every lesson starts from a solved cube held white up, green front; `align` is for matches 3–7. */
export function buildLesson(variant: LessonVariant, seed: number, align = false): Lesson {
  const rng = mulberry32(seed);
  let stage: StageId = 1;
  let setup: Step[] = [];
  let solution: Step[];
  switch (variant) {
    case 'tour':
      solution = turnSteps("R R' L L' U U' D D' F F' y y'");
      break;
    case 'daisy-first':
      solution = solveStage1(solvedState()).steps;
      break;
    case 'daisy-middle':
    case 'daisy-bottom':
    case 'daisy-top-flipped':
      ({ setup, solution } = daisyCase(variant.slice(6) as DaisyKind, rng));
      break;
    case 'cross-4':
      stage = 2;
      setup = turnSteps('z2 F2 R2 L2 D2 U2 F2');
      solution = solveStage2(applySteps(solvedState(), setup)).steps;
      break;
    case 'cross-1':
    case 'cross-2':
      stage = 2;
      setup = crossSetup(variant === 'cross-1' ? 1 : 2, rng);
      solution = solveStage2(applySteps(solvedState(), setup)).steps;
      break;
    default:
      ({ stage, setup, solution } = danceCase(variant, rng, align));
  }
  const cleanup = variant === 'tour' ? [] : cleanupFor(setup, solution);
  return { id: `${variant}-${seed}`, stage, variant, seed, setup, solution, cleanup };
}

