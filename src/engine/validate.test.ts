import { describe, it, expect } from 'vitest';
import { CENTER, FACES, RED, WHITE, GREEN, type Color } from './cube';
import { applyMoves } from './moves';
import { mulberry32, randomMoves } from './rng';
import { CORNER_SLOTS, EDGE_SLOTS, findCorner, findEdge, pieceSolved } from './pieces';
import { toKociembaString, validateFacelets } from './validate';
import { S, after } from './testUtils';

const colors = (s: Uint8Array) => Array.from(s) as Color[];
function swap(i: number, j: number, base: Color[] = colors(S)): Color[] {
  const c = base.slice();
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

describe('pieces', () => {
  it('has 8 corner and 12 edge slots', () => {
    expect(CORNER_SLOTS.length).toBe(8);
    expect(EDGE_SLOTS.length).toBe(12);
    expect(CORNER_SLOTS.every(c => c.stickers.length === 3)).toBe(true);
    expect(EDGE_SLOTS.every(e => e.stickers.length === 2)).toBe(true);
  });
  it('orders corner stickers U/D first, then clockwise (URF = U9, R1, F3)', () => {
    const urf = CORNER_SLOTS.find(c => c.pos.join() === '1,1,1')!;
    expect(urf.stickers).toEqual([8, 9, 20]);
  });
  it('every piece is solved on a solved cube', () => {
    for (const slot of [...CORNER_SLOTS, ...EDGE_SLOTS]) expect(pieceSolved(S, slot)).toBe(true);
  });
  it('finds the white-red edge at BR after R', () => {
    const found = findEdge(after('R'), WHITE, RED);
    expect(EDGE_SLOTS[found.slot].pos).toEqual([1, 0, -1]);
  });
  it('finds the white-green-red corner and its twist', () => {
    const found = findCorner(S, [WHITE, GREEN, RED]);
    expect(CORNER_SLOTS[found.slot].pos).toEqual([1, 1, 1]);
    expect(found.twist).toBe(0);
  });
});

describe('validateFacelets', () => {
  it('accepts the solved cube and 200 random scrambles', () => {
    expect(validateFacelets(colors(S)).ok).toBe(true);
    const rng = mulberry32(11);
    for (let k = 0; k < 200; k++) {
      const s = applyMoves(S, randomMoves(rng, 25, { faces: FACES }));
      expect(validateFacelets(colors(s)).ok).toBe(true);
    }
  });
  it('rejects a wrong centre', () => {
    const c = colors(S);
    c[CENTER.F] = RED;
    expect(validateFacelets(c)).toMatchObject({ ok: false, error: 'centers' });
  });
  it('rejects a wrong colour count and points at the painted sticker', () => {
    const c = colors(S);
    c[18] = WHITE;
    const r = validateFacelets(c);
    expect(r).toMatchObject({ ok: false, error: 'color-count' });
    if (!r.ok) expect(r.suspects).toContain(18);
  });
  it('rejects pieces that cannot exist', () => {
    const r = validateFacelets(swap(19, 27));
    expect(r).toMatchObject({ ok: false, error: 'invalid-piece' });
    if (!r.ok) expect(r.suspects).toEqual(expect.arrayContaining([19, 27]));
  });
  it('rejects a mirror-image corner', () => {
    const r = validateFacelets(swap(9, 20));
    expect(r).toMatchObject({ ok: false, error: 'invalid-piece' });
  });
  it('rejects a single twisted corner', () => {
    const c = colors(S);
    [c[8], c[9], c[20]] = [c[20], c[8], c[9]];
    expect(validateFacelets(c)).toMatchObject({ ok: false, error: 'corner-twist' });
  });
  it('rejects a single flipped edge', () => {
    expect(validateFacelets(swap(7, 19))).toMatchObject({ ok: false, error: 'edge-flip' });
  });
  it('rejects two swapped edges (parity)', () => {
    expect(validateFacelets(swap(19, 10, swap(7, 5)))).toMatchObject({ ok: false, error: 'parity' });
  });
  it('builds the Kociemba string', () => {
    expect(toKociembaString(S)).toBe('U'.repeat(9) + 'R'.repeat(9) + 'F'.repeat(9) + 'D'.repeat(9) + 'L'.repeat(9) + 'B'.repeat(9));
  });
});
