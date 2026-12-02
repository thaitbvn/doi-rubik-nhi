import { describe, it, expect } from 'vitest';
import { applySteps, equalStates, solvedState } from '../engine';
import { MATCHES } from '../content/matches';
import { answer, expectedState, hint, next, resumeAfterRescue, starsOf, startSession, view, type Phase, type Session } from './session';

const M1 = MATCHES[0];
const M2 = MATCHES[1];
const words = (s: string) => s.trim().split(/\s+/).length;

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
});
