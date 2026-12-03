import { describe, it, expect } from 'vitest';
import { STICKERS, applyMove, parseMoves, type Move, type Vec3 } from '../engine';
import { arrowShape, moveRotation, rotateVec } from './geometry';
import { STICKER_HEX } from './palette';

const mv = (t: string): Move => parseMoves(t)[0];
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

describe('arrowShape', () => {
  const KID_MOVES = ['U', 'D', 'R', 'L', 'F', 'x', 'y', 'z'].flatMap(f => [f, f + "'", f + '2']);
  const dot = (a: Vec3, b: Vec3) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const sub = (a: Vec3, b: Vec3) => a.map((x, i) => x - b[i]) as Vec3;
  const mid = (a: Vec3, b: Vec3) => a.map((x, i) => (x + b[i]) / 2) as Vec3;
  const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  it('points the way the stickers travel, for every move a child makes', () => {
    for (const t of KID_MOVES) {
      const m = mv(t);
      const [tip, left, right] = arrowShape(m)!.head;
      const base = mid(left, right);
      const { axis, angle } = moveRotation(m);
      const travel = cross(axis, base).map(x => x * Math.sign(angle)) as Vec3;
      const dir = sub(tip, base);
      expect(dot(dir, travel) / Math.sqrt(dot(dir, dir) * dot(travel, travel)), t).toBeGreaterThan(0.9);
    }
  });
  it('lies flat on top of a face the child can see, fully inside its edges', () => {
    for (const t of KID_MOVES) {
      const { head } = arrowShape(mv(t))!;
      // Exactly one of up / front / right is constant, and it sits just above the stickers (1.486).
      const flat = [0, 1, 2].filter(i => head.every(p => p[i] > 1.49 && Math.abs(p[i] - head[0][i]) < 1e-6));
      expect(flat.length, t).toBe(1);
      for (const p of head) p.forEach((x, i) => i !== flat[0] && expect(Math.abs(x), t).toBeLessThanOrEqual(1.5));
    }
  });
  it('has a head clearly wider than its body', () => {
    const { body, head } = arrowShape(mv('R'))!;
    const width = (a: Vec3, b: Vec3) => Math.sqrt(dot(sub(a, b), sub(a, b)));
    expect(width(head[1], head[2])).toBeGreaterThan(2 * width(...body[0]));
  });
  it('has no arrow for the back face', () => {
    expect(arrowShape(mv('B'))).toBeNull();
  });
});
