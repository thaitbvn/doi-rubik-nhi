import { describe, it, expect } from 'vitest';
import { WHITE, YELLOW } from './cube';
import { focusStickers } from './focus';
import { buildLesson } from './lessons';
import { STICKERS } from './cube';
import { applySteps } from './steps';
import { S } from './testUtils';

const first = (variant: Parameters<typeof buildLesson>[0], seed = 1, align = false) => {
  const l = buildLesson(variant, seed, align);
  const before = applySteps(S, l.setup);
  return { before, stickers: focusStickers(l.stage, before, l.solution) };
};

describe('focusStickers', () => {
  it('points at the white corner about to go home (match 3)', () => {
    const { before, stickers } = first('corner-1');
    expect(stickers.length).toBe(3);
    expect(stickers.some(i => before[i] === WHITE)).toBe(true);
    expect(new Set(stickers.map(i => STICKERS[i].pos.join())).size).toBe(1);
    expect(STICKERS[stickers[0]].pos).toEqual([1, 1, 1]); // above its slot: front-right-top
  });
  it('points at the middle edge about to go home (match 4)', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const { before, stickers } = first('edge-any', seed, true);
      expect(stickers.length).toBe(2);
      expect(stickers.every(i => before[i] !== WHITE && before[i] !== YELLOW)).toBe(true);
    }
  });
  it('points at the corner being twisted when match 7 uses Thang máy', () => {
    const l = buildLesson('twist', 1);
    const k = l.solution.findIndex(s => s.kind === 'dance');
    const before = applySteps(applySteps(S, l.setup), l.solution.slice(0, k));
    const stickers = focusStickers(7, before, l.solution.slice(k));
    expect(stickers.map(i => STICKERS[i].pos.join())).toEqual(Array(3).fill('1,-1,1'));
  });
  it('stays quiet where many pieces move together', () => {
    expect(first('yellow-line').stickers).toEqual([]);
    expect(first('sides-1').stickers).toEqual([]);
    expect(first('daisy-middle').stickers).toEqual([]);
    expect(first('swap-1').stickers).toEqual([]);
  });
});
