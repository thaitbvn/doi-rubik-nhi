import { describe, it, expect } from 'vitest';
import { STICKERS, applyMove, parseMoves, type Move, type Vec3 } from '../engine';
import { arrowPath, moveRotation, rotateVec } from './geometry';
import { STICKER_HEX } from './palette';

const mv = (t: string): Move => parseMoves(t)[0];
const close = (a: Vec3, b: Vec3) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 5));
const key = (p: Vec3, n: Vec3) => p.map((x, i) => Math.round(2 * x + n[i])).join(',');

describe('palette', () => {
  it('uses the colours measured from the child’s cube', () => {
    expect(STICKER_HEX).toEqual({ 0: '#F4F4F1', 1: '#E90100', 2: '#00BF29', 3: '#ECF900', 4: '#FF7504', 5: '#0064FF' });
  });
});

describe('moveRotation', () => {
  it('turns the right layer clockwise as seen from the right', () => {
    const r = moveRotation(mv('R'));
    expect(r.axis).toEqual([1, 0, 0]);
    expect(r.angle).toBeCloseTo(-Math.PI / 2);
    expect(r.inLayer([1, 0, 0])).toBe(true);
    expect(r.inLayer([0, 0, 0])).toBe(false);
    expect(moveRotation(mv("R'")).angle).toBeCloseTo(Math.PI / 2);
    expect(moveRotation(mv('R2')).angle).toBeCloseTo(-Math.PI);
    expect(moveRotation(mv('y')).inLayer([-1, -1, -1])).toBe(true);
  });
  it('moves every sticker exactly where the engine moves its colour', () => {
    const ids = Uint8Array.from({ length: 54 }, (_, i) => i);
    const byKey = new Map(STICKERS.map(s => [key(s.pos, s.normal), s.index]));
    for (const t of ['U', 'D', 'R', 'L', 'F'].flatMap(f => [f, f + "'", f + '2'])) {
      const m = mv(t);
      const after = applyMove(ids, m);
      const rot = moveRotation(m);
      for (const s of STICKERS) {
        const moved = rot.inLayer(s.pos);
        const p = moved ? rotateVec(s.pos, rot.axis, rot.angle) : s.pos;
        const n = moved ? rotateVec(s.normal, rot.axis, rot.angle) : s.normal;
        expect(after[byKey.get(key(p, n))!]).toBe(s.index);
      }
    }
  });
});

describe('arrowPath', () => {
  it('runs over the turning layer from the start face to the end face', () => {
    const r = arrowPath(mv('R'));
    close(r[0], [1, -0.9, 1.56]);
    close(r[r.length - 1], [1, 1.56, -0.9]);
    expect(arrowPath(mv("R'"))).toEqual(r.slice().reverse());
    const u = arrowPath(mv('U'));
    close(u[0], [1.56, 1, -0.9]);
    close(u[u.length - 1], [-0.9, 1, 1.56]);
  });
});
