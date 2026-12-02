// Pure state machine for one lesson: hold → setup → solve → goal → cleanup → check → done.
import { applySteps, describeStep, solvedState, type CubeState, type Lesson, type Step } from '../engine';
import { buildRounds, type LessonSpec, type MatchSpec } from '../content/matches';

export type Phase = 'hold' | 'setup' | 'solve' | 'goal' | 'cleanup' | 'check' | 'rescue' | 'done';

export const HOLD_TEXT = 'Cầm khối như mới: tâm TRẮNG ở trên, XANH LÁ ở trước';
export const SELF_TEXT = 'Con tự làm nhé! Quên thì bấm Gợi ý.';
export const CHECK_TEXT = 'Khối của con đã như mới chưa?';
export const RESCUE_TEXT = 'Khối hơi khác Tròn nghĩ rồi, nhờ bố mẹ Cứu bóng nhé!';

interface Frame {
  step: Step;
  before: CubeState;
}

export interface Round {
  lesson: Lesson;
  setup: Frame[];
  solve: Frame[];
  cleanup: Frame[];
  afterSetup: CubeState;
  afterSolve: CubeState;
  end: CubeState;
  skipGoal: boolean;
}

export interface Session {
  match: MatchSpec;
  spec: LessonSpec;
  rounds: Round[];
  round: number;
  phase: Phase;
  index: number;
  revealed: number;
  hintsUsed: number;
  misses: number;
  rescueState: CubeState | null;
}

export interface SessionView {
  phase: Phase;
  round: number;
  rounds: number;
  label: string;
  say: string;
  step: Step | null;
  before: CubeState;
  index: number;
  count: number;
  showStep: boolean;
  canHint: boolean;
  asks: boolean;
}

function frames(start: CubeState, steps: Step[]): { frames: Frame[]; end: CubeState } {
  const out: Frame[] = [];
  let cur = start;
  for (const step of steps) {
    out.push({ step, before: cur });
    cur = applySteps(cur, [step]);
  }
  return { frames: out, end: cur };
}

function makeRound(lesson: Lesson): Round {
  const setup = frames(solvedState(), lesson.setup);
  const solve = frames(setup.end, lesson.solution);
  const cleanup = frames(solve.end, lesson.cleanup);
  return {
    lesson,
    setup: setup.frames,
    solve: solve.frames,
    cleanup: cleanup.frames,
    afterSetup: setup.end,
    afterSolve: solve.end,
    end: cleanup.end,
    skipGoal: lesson.variant === 'tour',
  };
}

export function startSession(match: MatchSpec, spec: LessonSpec, plays: number): Session {
  return {
    match,
    spec,
    rounds: buildRounds(spec, plays).map(makeRound),
    round: 0,
    phase: 'hold',
    index: 0,
    revealed: 0,
    hintsUsed: 0,
    misses: 0,
    rescueState: null,
  };
}

const cur = (s: Session) => s.rounds[s.round];
const isSelf = (s: Session) => s.spec.kind === 'self';

function enterSetup(s: Session): Session {
  const base = { ...s, index: 0, revealed: 0 };
  return cur(s).setup.length ? { ...base, phase: 'setup' } : enterSolve(base);
}
function enterSolve(s: Session): Session {
  return { ...s, phase: 'solve', index: 0, revealed: 0 };
}
function enterGoal(s: Session): Session {
  return cur(s).skipGoal ? enterCleanup(s) : { ...s, phase: 'goal', index: 0 };
}
function enterCleanup(s: Session): Session {
  return cur(s).cleanup.length ? { ...s, phase: 'cleanup', index: 0 } : { ...s, phase: 'check', index: 0 };
}
function enterRescue(s: Session, from: CubeState, miss: boolean): Session {
  return { ...s, phase: 'rescue', rescueState: from, misses: s.misses + (miss ? 1 : 0) };
}

export function starsOf(s: Session): 1 | 2 | 3 {
  return (1 + (s.hintsUsed === 0 ? 1 : 0) + (s.misses === 0 ? 1 : 0)) as 1 | 2 | 3;
}

export function view(s: Session): SessionView {
  const r = cur(s);
  const base = { phase: s.phase, round: s.round, rounds: s.rounds.length, index: 0, count: 0, step: null, showStep: false, canHint: false, asks: false };
  const framed = (label: string, list: Frame[]): SessionView => {
    const f = list[s.index];
    return { ...base, label, say: describeStep(f.step, f.before).text, step: f.step, before: f.before, index: s.index, count: list.length, showStep: true };
  };
  switch (s.phase) {
    case 'hold':
      return { ...base, label: 'Cầm khối', say: HOLD_TEXT, before: solvedState() };
    case 'setup':
      return framed('Tạo đề', r.setup);
    case 'solve':
      if (!isSelf(s)) return framed('Giải', r.solve);
      if (s.revealed === 0) {
        return { ...base, label: 'Tự sút', say: SELF_TEXT, before: r.afterSetup, count: r.solve.length, canHint: r.solve.length > 0 };
      }
      {
        const f = r.solve[s.revealed - 1];
        return {
          ...base,
          label: 'Tự sút',
          say: describeStep(f.step, f.before).text,
          step: f.step,
          before: f.before,
          index: s.revealed,
          count: r.solve.length,
          showStep: true,
          canHint: s.revealed < r.solve.length,
        };
      }
    case 'goal':
      return { ...base, label: 'Kiểm tra', say: s.match.goal, before: r.afterSolve, asks: true };
    case 'cleanup':
      return framed('Về như mới', r.cleanup);
    case 'check':
      return { ...base, label: 'Kiểm tra', say: CHECK_TEXT, before: r.end, asks: true };
    case 'rescue':
      return { ...base, label: 'Cứu bóng', say: RESCUE_TEXT, before: s.rescueState ?? r.afterSetup };
    case 'done':
      return { ...base, label: 'Xong', say: `Giỏi lắm! Con được ${starsOf(s)} sao.`, before: r.end };
  }
}

/** "Con xong rồi". */
export function next(s: Session): Session {
  const r = cur(s);
  switch (s.phase) {
    case 'hold':
      return enterSetup(s);
    case 'setup':
      return s.index + 1 < r.setup.length ? { ...s, index: s.index + 1 } : enterSolve(s);
    case 'solve':
      if (isSelf(s)) return enterGoal(s);
      return s.index + 1 < r.solve.length ? { ...s, index: s.index + 1 } : enterGoal(s);
    case 'cleanup':
      return s.index + 1 < r.cleanup.length ? { ...s, index: s.index + 1 } : { ...s, phase: 'check', index: 0 };
    default:
      return s;
  }
}

/** Reveal the next solution step (self lessons only). */
export function hint(s: Session): Session {
  if (s.phase !== 'solve' || !isSelf(s) || s.revealed >= cur(s).solve.length) return s;
  return { ...s, revealed: s.revealed + 1, hintsUsed: s.hintsUsed + 1 };
}

/** Yes / no to "cube held right?", the match goal, and the final picture check. */
export function answer(s: Session, yes: boolean): Session {
  const r = cur(s);
  switch (s.phase) {
    case 'hold':
      return yes ? enterSetup(s) : enterRescue(s, solvedState(), false);
    case 'goal':
      return yes ? enterCleanup(s) : enterRescue(s, r.afterSolve, true);
    case 'check':
      if (!yes) return enterRescue(s, r.end, true);
      // The cube may end a round solved but turned: always re-hold it before the next round.
      return s.round + 1 < s.rounds.length ? { ...s, round: s.round + 1, phase: 'hold', index: 0, revealed: 0 } : { ...s, phase: 'done' };
    default:
      return s;
  }
}

/** After Cứu bóng the cube is solved (maybe turned): hold it again, then restart the round's setup. */
export function resumeAfterRescue(s: Session): Session {
  return { ...s, rescueState: null, phase: 'hold', index: 0, revealed: 0 };
}

/** What the app believes the cube looks like now (pre-fills the Cứu bóng painter). */
export function expectedState(s: Session): CubeState {
  return s.phase === 'rescue' && s.rescueState ? s.rescueState : view(s).before;
}
