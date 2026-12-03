import { describe, it, expect } from 'vitest';
import { applyMoves, applySteps, equalStates, expandSteps, isSolved, solvedState, TEMP_MESS_NOTE, type LessonVariant } from '../engine';
import { MATCHES, type LessonKind, type LessonSpec } from '../content/matches';
import { answer, expectedState, hint, next, resumeAfterRescue, starsOf, startSession, view, type Phase, type Session } from './session';

const M1 = MATCHES[0];
const M2 = MATCHES[1];
const words = (s: string) => s.trim().split(/\s+/).length;
/** Longest sentence of a spoken line. */
const longest = (s: string) => Math.max(...s.split(/(?<=[.!?])\s+/).map(words));
const spec = (variant: LessonVariant, kind: LessonKind = 'watch'): LessonSpec => ({ title: 'Thử', kind, intro: 'Thử nhé!', rounds: [{ variant, seed: 1 }] });
const start = (match: number, variant: LessonVariant, kind?: LessonKind) => startSession(MATCHES[match - 1], spec(variant, kind), 0);
const toSolve = (s: Session) => {
  s = answer(s, true);
  while (s.phase === 'setup') s = next(s);
  return s;
};

/** Drive a session to the end answering "yes"; returns visited phases in order (deduplicated runs). */
function playThrough(s: Session, onView?: (s: Session) => void): { s: Session; phases: Phase[] } {
  const phases: Phase[] = [];
  for (let guard = 0; guard < 2000 && s.phase !== 'done'; guard++) {
    onView?.(s);
    if (phases[phases.length - 1] !== s.phase) phases.push(s.phase);
    const v = view(s);
    s = v.asks || s.phase === 'hold' ? answer(s, true) : next(s);
  }
  phases.push(s.phase);
  return { s, phases };
}

describe('lesson session', () => {
  it('walks a watch lesson through every phase and ends with 3 stars', () => {
    const start = startSession(M1, M1.lessons[1], 0);
    let cube = solvedState();
    const { s, phases } = playThrough(start, cur => {
      const v = view(cur);
      if (cur.phase === 'setup' || cur.phase === 'solve' || cur.phase === 'cleanup') {
        expect(equalStates(v.before, cube)).toBe(true);
        cube = applySteps(cube, [v.step!]);
      }
      expect(words(v.say)).toBeLessThanOrEqual(12);
    });
    expect(phases).toEqual(['hold', 'solve', 'goal', 'cleanup', 'check', 'done']);
    expect(starsOf(s)).toBe(3);
    expect(view(s).say).toBe('Giỏi lắm! Con được 3 sao.');
  });
  it('skips the goal question for the tour', () => {
    expect(playThrough(startSession(M1, M1.lessons[0], 0)).phases).toEqual(['hold', 'solve', 'check', 'done']);
  });
  it('hides steps in a self lesson until a hint, and a hint costs a star', () => {
    let s = startSession(M1, M1.lessons[3], 0);
    s = next(s); // hold → setup
    while (s.phase === 'setup') s = next(s);
    expect(s.phase).toBe('solve');
    expect(view(s).showStep).toBe(false);
    expect(view(s).canHint).toBe(true);
    s = hint(s);
    expect(view(s).showStep).toBe(true);
    expect(view(s).step).toEqual(s.rounds[0].solve[0].step);
    const { s: end } = playThrough(s);
    expect(starsOf(end)).toBe(2);
  });
  it('plays all three rounds of a final', () => {
    const rounds = new Set<number>();
    const { s } = playThrough(startSession(M2, M2.lessons[3], 0), cur => rounds.add(cur.round));
    expect([...rounds]).toEqual([0, 1, 2]);
    expect(s.phase).toBe('done');
  });
  it('sends a "not yet" to Cứu bóng and resumes at the round setup', () => {
    let s = startSession(M1, M1.lessons[2], 0);
    s = answer(s, true);
    while (s.phase !== 'goal') s = next(s);
    const expected = view(s).before;
    s = answer(s, false);
    expect(s.phase).toBe('rescue');
    expect(view(s).say).toBe('Khối hơi khác Tròn nghĩ rồi, nhờ bố mẹ Cứu bóng nhé!');
    expect(equalStates(expectedState(s), expected)).toBe(true);
    s = resumeAfterRescue(s);
    expect(s.phase).toBe('hold');
    expect(view(s).say).toBe('Cầm khối như mới: tâm TRẮNG ở trên, XANH LÁ ở trước');
    s = answer(s, true);
    expect(s.phase).toBe('setup');
    expect(s.index).toBe(0);
    expect(starsOf(playThrough(s).s)).toBeLessThanOrEqual(2);
  });
  it('asks the child to hold the cube again before every new round of a final', () => {
    let s = answer(startSession(M2, M2.lessons[3], 1), true);
    for (let guard = 0; guard < 500 && s.round === 0; guard++) s = view(s).asks ? answer(s, true) : next(s);
    expect(s.round).toBe(1);
    expect(s.phase).toBe('hold');
    expect(view(s).say).toBe('Cầm khối như mới: tâm TRẮNG ở trên, XANH LÁ ở trước');
  });
  it('a scrambled cube at the start also goes to Cứu bóng', () => {
    const s = answer(startSession(M1, M1.lessons[1], 0), false);
    expect(s.phase).toBe('rescue');
    expect(equalStates(expectedState(s), solvedState())).toBe(true);
  });
  it('expectedState follows the steps already done', () => {
    let s = answer(startSession(M2, M2.lessons[1], 0), true);
    const round = s.rounds[0];
    s = next(next(s));
    expect(equalStates(expectedState(s), applySteps(solvedState(), round.lesson.setup.slice(0, 2)))).toBe(true);
  });

  describe('dances', () => {
    const VARIANTS: [number, LessonVariant][] = [
      [3, 'corner-3'], [3, 'corner-5'], [3, 'cycle-thangMay'], [4, 'edge-right'], [5, 'yellow-l'], [6, 'sides-2'], [7, 'twist'], [7, 'swap-twist'],
    ];
    it('keeps the picture equal to the real cube at every step', () => {
      for (const [m, v] of VARIANTS) {
        let cube = solvedState();
        const { s } = playThrough(start(m, v), cur => {
          const w = view(cur);
          if (w.phase !== 'hold') expect(equalStates(w.before, cube)).toBe(true);
          expect(longest(w.say)).toBeLessThanOrEqual(12);
          expect(longest(w.speech)).toBeLessThanOrEqual(12);
          if (w.step) cube = applyMoves(cube, expandSteps([w.step]));
        });
        expect(s.phase).toBe('done');
        expect(isSolved(cube)).toBe(true);
      }
    });
    it('shows the first round of a dance move by move, then the whole dance at once', () => {
      let s = toSolve(start(3, 'corner-3'));
      const seen: unknown[] = [];
      while (s.phase === 'solve') {
        const { dance } = view(s);
        seen.push([dance!.rep, dance!.index]);
        expect(dance).toMatchObject({ id: 'thangMay', repeat: 3 });
        s = next(s);
      }
      expect(seen).toEqual([[1, 0], [1, 1], [1, 2], [1, 3], [2, null], [3, null]]);
    });
    it('says the name of the dance before its first move', () => {
      let s = toSolve(start(3, 'corner-3'));
      expect(view(s).say).toBe('Mặt phải đi lên');
      expect(view(s).speech).toBe('Điệu Thang máy. Mặt phải đi lên');
      s = next(s);
      expect(view(s).speech).toBe('Mặt trên sang trái');
      s = next(next(next(s)));
      expect(view(s).say).toBe('Làm lại điệu Thang máy');
    });
    it('a hint in a self lesson opens one whole round of the dance', () => {
      let s = toSolve(start(3, 'corner-1', 'self'));
      expect(view(s).dance).toBeNull();
      s = hint(s);
      expect(view(s).dance).toEqual({ id: 'thangMay', rep: 1, repeat: 1, index: null });
      expect(view(s).say).toBe('Làm điệu Thang máy');
      expect(view(s).canHint).toBe(false);
    });
    it('reads the note before its step, without moving the cube', () => {
      let s = toSolve(start(7, 'twist'));
      for (let i = 0; i < 50 && !view(s).note; i++) s = next(s);
      const note = view(s);
      expect(note.say).toBe(TEMP_MESS_NOTE);
      expect(note.step).toBeNull();
      s = next(s);
      const after = view(s);
      expect(after.note).toBe(false);
      expect(after.dance).toMatchObject({ id: 'thangMay', rep: 1, index: 0 });
      expect(after.index).toBe(note.index);
      expect(equalStates(after.before, note.before)).toBe(true);
      let notes = 0;
      for (; s.phase === 'solve'; s = next(s)) notes += view(s).note ? 1 : 0;
      expect(notes).toBe(0);
    });
    it('a self lesson shows the note once, before the child starts', () => {
      let s = toSolve(start(7, 'twist', 'self'));
      expect(view(s).note).toBe(true);
      expect(view(s).canHint).toBe(false);
      expect(hint(s)).toBe(s);
      s = next(s);
      expect(s.phase).toBe('solve');
      expect(view(s).note).toBe(false);
      expect(view(s).say).toBe('Con tự làm nhé! Quên thì bấm Gợi ý.');
      expect(view(s).canHint).toBe(true);
      for (let i = 0; i < 50 && view(s).canHint; i++) {
        s = hint(s);
        expect(view(s).note).toBe(false);
      }
    });
    it('highlights the same piece through a dance and drops it at home', () => {
      let s = toSolve(start(3, 'corner-3'));
      const colors = () => view(s).focus.map(i => view(s).before[i]).sort().join();
      const want = colors();
      expect(want.split(',').length).toBe(3);
      for (; s.phase === 'solve'; s = next(s)) expect(colors()).toBe(want);
      expect(view(s).focus).toEqual([]);
    });
    it('asks "như mới chưa" only once in match 7 and in practice', () => {
      expect(playThrough(start(7, 'swap-1')).phases).toEqual(['hold', 'setup', 'solve', 'check', 'done']);
      expect(playThrough(start(3, 'cycle-thangMay', 'dance')).phases).toEqual(['hold', 'setup', 'solve', 'check', 'done']);
      expect(playThrough(start(3, 'corner-1')).phases).toEqual(['hold', 'setup', 'solve', 'goal', 'check', 'done']);
    });
    it('introduces the lesson once, while the child picks up the cube', () => {
      const s = start(3, 'corner-1');
      expect(view(s).intro).toBe('Thử nhé!');
      expect(view(s).speech).toBe('Thử nhé! Cầm khối như mới: tâm TRẮNG ở trên, XANH LÁ ở trước');
      expect(view(answer(s, true)).intro).toBeNull();
    });
  });
});
