import { describe, it, expect } from 'vitest';
import { CORNER_SLOTS, EDGE_SLOTS } from './pieces';
import { applyMoves, KID_FACES } from './moves';
import { parseMoves } from './notation';
import { mulberry32, randomMoves } from './rng';
import { validateFacelets, type ValidationError } from './validate';
import { locateMistake } from './locate';
import { FACES, solvedState, type Color, type CubeState } from './cube';

type Slot = { stickers: number[] };
const swapPieces = (s: CubeState, a: Slot, b: Slot) => {
  const out = Array.from(s);
  a.stickers.forEach((i, k) => { out[b.stickers[k]] = s[i]; out[i] = s[b.stickers[k]]; });
  return out;
};
const twist = (s: CubeState, c: Slot) => {
  const out = Array.from(s);
  c.stickers.forEach((i, k) => { out[i] = s[c.stickers[(k + 1) % 3]]; });
  return out;
};
const flip = (s: CubeState, e: Slot) => {
  const out = Array.from(s);
  [out[e.stickers[0]], out[e.stickers[1]]] = [s[e.stickers[1]], s[e.stickers[0]]];
  return out;
};
const changed = (a: ArrayLike<number>, b: ArrayLike<number>) => Array.from(a).flatMap((x, i) => (x === b[i] ? [] : [i])).sort((x, y) => x - y);
const errorOf = (p: number[]) => { const r = validateFacelets(p as Color[]); return r.ok ? null : r.error; };

describe('locateMistake', () => {
  it('points at the two squares of two swapped edges', () => {
    const S = solvedState();
    const painted = swapPieces(S, EDGE_SLOTS[0], EDGE_SLOTS[1]);
    expect(errorOf(painted)).toBe('parity');
    expect(locateMistake(painted as Color[], S, 'parity')).toEqual(changed(painted, S));
  });

  it('finds the painting mistake after a few wrong turns by the child, for each kind of error', () => {
    const rng = mulberry32(17);
    const cases: [ValidationError, (t: CubeState) => number[]][] = [
      ['parity', t => (rng() < 0.5
        ? swapPieces(t, EDGE_SLOTS[Math.floor(rng() * 6)], EDGE_SLOTS[6 + Math.floor(rng() * 6)])
        : swapPieces(t, CORNER_SLOTS[Math.floor(rng() * 4)], CORNER_SLOTS[4 + Math.floor(rng() * 4)]))],
      ['corner-twist', t => twist(t, CORNER_SLOTS[Math.floor(rng() * 8)])],
      ['edge-flip', t => flip(t, EDGE_SLOTS[Math.floor(rng() * 12)])],
    ];
    let ran = 0;
    for (let k = 0; k < 120; k++) {
      // What the lesson expected, then up to 2 wrong turns by the child, then one painting mistake.
      const expected = applyMoves(solvedState(), randomMoves(rng, 12, { faces: KID_FACES }));
      const real = applyMoves(expected, randomMoves(rng, k % 3, { faces: FACES }));
      const [kind, mistake] = cases[k % 3];
      const painted = mistake(real);
      if (errorOf(painted) !== kind) continue; // e.g. a swap of two identical-looking squares
      expect(locateMistake(painted as Color[], expected, kind), `${kind} #${k}`).toEqual(changed(painted, real));
      ran++;
    }
    expect(ran).toBeGreaterThanOrEqual(100);
  });

  it('says nothing when the cube is too far from what was expected to guess', () => {
    const real = applyMoves(solvedState(), parseMoves("R U2 F' L D2 B R' U F2 D' L2 B'"));
    const painted = swapPieces(real, EDGE_SLOTS[2], EDGE_SLOTS[9]);
    expect(errorOf(painted)).toBe('parity');
    expect(locateMistake(painted as Color[], solvedState(), 'parity')).toEqual([]);
  });
});
