// Pure state machine for one lesson: hold → setup → solve → goal → cleanup → check → done.
import {
  DANCES, applySteps, describeStep, focusPiece, pieceStickers, solvedState,
  type CubeState, type DanceId, type Lesson, type StageId, type Step,
} from '../engine';
import { buildRounds, type LessonSpec, type MatchSpec } from '../content/matches';

export type Phase = 'hold' | 'setup' | 'solve' | 'goal' | 'cleanup' | 'check' | 'rescue' | 'done';

export const HOLD_TEXT = 'Cầm khối như mới: tâm TRẮNG ở trên, XANH LÁ ở trước';
export const SELF_TEXT = 'Con tự làm nhé! Quên thì bấm Gợi ý.';
export const CHECK_TEXT = 'Khối của con đã như mới chưa?';
export const RESCUE_TEXT = 'Khối hơi khác Tròn nghĩ rồi, nhờ bố mẹ Cứu bóng nhé!';

/** Where a frame sits inside a dance: one of its moves, or (index null) the whole dance at once. */
export interface DancePlace {
  id: DanceId;
  rep: number;
  repeat: number;
  index: number | null;
}

/** One tap of "Con xong rồi". */
interface Frame {
  step: Step;
  before: CubeState;
  dance: DancePlace | null;
  focus: number[];
  note?: string;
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
  /** The pending note of this step has been read. */
  noted: boolean;
  rescueState: CubeState | null;
}

export interface SessionView {
  phase: Phase;
  round: number;
  rounds: number;
  label: string;
  /** Text in Tròn's bubble, and what Tròn says aloud. */
  say: string;
  speech: string;
  intro: string | null;
  note: boolean;
  dance: DancePlace | null;
  focus: number[];
  step: Step | null;
  before: CubeState;
  index: number;
  count: number;
  showStep: boolean;
  canHint: boolean;
  asks: boolean;
}

/**
 * A dance is learned move by move the first time round; later rounds are one tap each.
 * `whole` (self lessons) shows every round at once, so one hint opens one round.
 */
function splitStep(step: Step, whole: boolean): { step: Step; dance: DancePlace | null }[] {
  if (step.kind !== 'dance') return [{ step, dance: null }];
  const { dance: id, repeat } = step;
  return Array.from({ length: repeat }, (_, i) => i + 1).flatMap((rep): { step: Step; dance: DancePlace | null }[] =>
    rep > 1 || whole
      ? [{ step: { kind: 'dance', dance: id, repeat: 1 }, dance: { id, rep, repeat, index: null } }]
      : DANCES[id].moves.map((move, index) => ({ step: { kind: 'turn', move }, dance: { id, rep, repeat, index } })),
  );
}

function frames(start: CubeState, steps: Step[], opts: { whole?: boolean; stage?: StageId } = {}): { frames: Frame[]; end: CubeState } {
  const out: Frame[] = [];
  let cur = start;
  steps.forEach((step, i) => {
    const piece = opts.stage ? focusPiece(opts.stage, cur, steps.slice(i)) : null;
    splitStep(step, !!opts.whole).forEach((part, k) => {
      out.push({ ...part, before: cur, focus: piece ? pieceStickers(cur, piece) : [], note: k === 0 ? step.note : undefined });
      cur = applySteps(cur, [part.step]);
    });
  });
  return { frames: out, end: cur };
}

function makeRound(lesson: Lesson, kind: LessonSpec['kind']): Round {
  const setup = frames(solvedState(), lesson.setup);
  const solve = frames(setup.end, lesson.solution, { whole: kind === 'self', stage: lesson.stage });
  const cleanup = frames(solve.end, lesson.cleanup);
  return {
    lesson,
    setup: setup.frames,
    solve: solve.frames,
    cleanup: cleanup.frames,
    afterSetup: setup.end,
    afterSolve: solve.end,
    end: cleanup.end,
    // Match 7's goal is the final check itself; the tour and dance practice have no match goal.
    skipGoal: lesson.variant === 'tour' || lesson.stage === 7 || kind === 'dance',
  };
}

export function startSession(match: MatchSpec, spec: LessonSpec, plays: number): Session {
  return {
    match,
    spec,
    rounds: buildRounds(spec, plays).map(l => makeRound(l, spec.kind)),
    round: 0,
    phase: 'hold',
    index: 0,
    revealed: 0,
    hintsUsed: 0,
    misses: 0,
    noted: false,
    rescueState: null,
  };
}

const cur = (s: Session) => s.rounds[s.round];
const isSelf = (s: Session) => s.spec.kind === 'self';

/** A note to read before the current step; a self lesson reads its note once, before the child starts. */
function pendingNote(s: Session): string | undefined {
  if (s.phase !== 'solve' || s.noted) return undefined;
  const { solve } = cur(s);
  return isSelf(s) ? solve.find(f => f.note)?.note : solve[s.index]?.note;
}

function frameText(f: Frame): { say: string; speech: string } {
  const name = f.dance ? DANCES[f.dance.id].name : '';
  if (f.dance?.index === null && f.dance.rep > 1) {
    const say = `Làm lại điệu ${name}`;
    return { say, speech: say };
  }
  const { text, speech } = describeStep(f.step, f.before);
  return { say: text, speech: f.dance?.index === 0 ? `Điệu ${name}. ${speech}` : speech };
}

function enterSetup(s: Session): Session {
  const base = { ...s, index: 0, revealed: 0 };
  return cur(s).setup.length ? { ...base, phase: 'setup' } : enterSolve(base);
}
function enterSolve(s: Session): Session {
  return { ...s, phase: 'solve', index: 0, revealed: 0, noted: false };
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
  const base = {
    phase: s.phase, round: s.round, rounds: s.rounds.length, index: 0, count: 0, intro: null, note: false,
    dance: null, focus: [], step: null, showStep: false, canHint: false, asks: false,
  };
  const says = (text: string) => ({ say: text, speech: text });
  const stepped = (f: Frame) => ({ ...frameText(f), step: f.step, before: f.before, dance: f.dance, focus: f.focus, showStep: true });
  const framed = (label: string, list: Frame[]): SessionView => ({ ...base, label, ...stepped(list[s.index]), index: s.index, count: list.length });
  const note = pendingNote(s);
  switch (s.phase) {
    case 'hold': {
      const intro = s.round === 0 ? s.spec.intro : null;
      return { ...base, label: 'Cầm khối', say: HOLD_TEXT, speech: intro ? `${intro} ${HOLD_TEXT}` : HOLD_TEXT, intro, before: solvedState() };
    }
    case 'setup':
      return framed('Tạo đề', r.setup);
    case 'solve':
      if (note) return { ...base, label: 'Nhớ nhé', ...says(note), note: true, before: r.solve[s.index].before, index: s.index, count: r.solve.length };
      if (!isSelf(s)) return framed('Giải', r.solve);
      if (s.revealed === 0) {
        return { ...base, label: 'Tự sút', ...says(SELF_TEXT), before: r.afterSetup, count: r.solve.length, canHint: r.solve.length > 0 };
      }
      return {
        ...base,
        label: 'Tự sút',
        ...stepped(r.solve[s.revealed - 1]),
        index: s.revealed,
        count: r.solve.length,
        canHint: s.revealed < r.solve.length,
      };
    case 'goal':
      return { ...base, label: 'Kiểm tra', ...says(s.match.goal), before: r.afterSolve, asks: true };
    case 'cleanup':
      return framed('Về như mới', r.cleanup);
    case 'check':
      return { ...base, label: 'Kiểm tra', ...says(CHECK_TEXT), before: r.end, asks: true };
    case 'rescue':
      return { ...base, label: 'Cứu bóng', ...says(RESCUE_TEXT), before: s.rescueState ?? r.afterSetup };
    case 'done':
      return { ...base, label: 'Xong', ...says(`Giỏi lắm! Con được ${starsOf(s)} sao.`), before: r.end };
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
      if (pendingNote(s)) return { ...s, noted: true };
      if (isSelf(s)) return enterGoal(s);
      return s.index + 1 < r.solve.length ? { ...s, index: s.index + 1, noted: false } : enterGoal(s);
    case 'cleanup':
      return s.index + 1 < r.cleanup.length ? { ...s, index: s.index + 1 } : { ...s, phase: 'check', index: 0 };
    default:
      return s;
  }
}

/** Reveal the next solution step (self lessons only). */
export function hint(s: Session): Session {
  if (s.phase !== 'solve' || !isSelf(s) || pendingNote(s) || s.revealed >= cur(s).solve.length) return s;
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
