import type { Axis, Move, Vec3 } from '../engine';

const AXIS: Record<Axis, Vec3> = {
  U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1],
  x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1],
};
const WHOLE = new Set<Axis>(['x', 'y', 'z']);
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Layer rotation for a move: clockwise seen from outside = negative angle about the outward normal. */
export function moveRotation(m: Move): { axis: Vec3; angle: number; inLayer(pos: Vec3): boolean } {
  const axis = AXIS[m.axis];
  const angle = m.turns === 1 ? -Math.PI / 2 : m.turns === 3 ? Math.PI / 2 : -Math.PI;
  const whole = WHOLE.has(m.axis);
  return { axis, angle, inLayer: pos => whole || Math.round(dot(pos, axis)) === 1 };
}

/** Rodrigues rotation of v about the unit axis k. */
export function rotateVec(v: Vec3, k: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const kv = dot(k, v);
  const cross: Vec3 = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return [0, 1, 2].map(i => v[i] * c + cross[i] * s + k[i] * kv * (1 - c)) as Vec3;
}

// Start face → end face the arrow travels across for a clockwise quarter turn.
const PATH_FACES: Partial<Record<Axis, [Vec3, Vec3]>> = {
  R: [AXIS.F, AXIS.U],
  L: [AXIS.U, AXIS.F],
  U: [AXIS.R, AXIS.F],
  D: [AXIS.F, AXIS.R],
  F: [AXIS.U, AXIS.R],
  x: [AXIS.F, AXIS.U],
  y: [AXIS.R, AXIS.F],
  z: [AXIS.U, AXIS.R],
};
const PATH_2D: [number, number][] = [
  [1.56, -0.9],
  [1.56, 1.25],
  [1.25, 1.56],
  [-0.9, 1.56],
];

/** Points of the curved arrow drawn just outside the turning layer (half turns reuse the quarter path). */
export function arrowPath(m: Move): Vec3[] {
  const faces = PATH_FACES[m.axis];
  if (!faces) return [];
  const [e1, e2] = faces;
  const n = AXIS[m.axis];
  const off = WHOLE.has(m.axis) ? 0 : 1;
  const pts = PATH_2D.map(([a, b]) => [0, 1, 2].map(i => n[i] * off + e1[i] * a + e2[i] * b) as Vec3);
  return m.turns === 3 ? pts.reverse() : pts;
}
