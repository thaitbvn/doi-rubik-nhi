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
export interface ArrowShape {
  /** Left/right edge pairs of the flat band, from tail to head. */
  body: [Vec3, Vec3][];
  /** Flat triangle lying on the end face: tip, left, right. */
  head: [Vec3, Vec3, Vec3];
}

const SURFACE = 1.55; // just above the stickers (1.486)
const BEND = 0.3;
const BODY_HALF = 0.16;
const HEAD_HALF = 0.42;
const HEAD_FROM = 0.2;
const HEAD_TO = -0.85;

/**
 * Flat arrow laid on the turning layer, across two faces the child can see. `outline` grows it into
 * a slightly lower backing shape. Half turns use the same arrow; the view adds "×2".
 */
export function arrowShape(m: Move, outline = 0): ArrowShape | null {
  const faces = PATH_FACES[m.axis];
  if (!faces) return null;
  const [e1, e2] = m.turns === 3 ? [faces[1], faces[0]] : faces;
  const n = AXIS[m.axis];
  const layer = WHOLE.has(m.axis) ? 0 : 1;
  const s = SURFACE - (outline ? 0.02 : 0);
  // a: distance along the start face's normal, b: along the end face's normal, w: sideways.
  const at = (a: number, b: number, w: number) => [0, 1, 2].map(i => n[i] * (layer + w) + e1[i] * a + e2[i] * b) as Vec3;

  const line: [number, number][] = [[s, -0.95 - outline]];
  for (let k = 0; k <= 6; k++) {
    const t = (k / 6) * (Math.PI / 2);
    line.push([s - BEND + BEND * Math.cos(t), s - BEND + BEND * Math.sin(t)]);
  }
  line.push([HEAD_FROM, s]);

  const half = BODY_HALF + outline;
  const wide = HEAD_HALF + outline * 1.1;
  return {
    body: line.map(([a, b]) => [at(a, b, -half), at(a, b, half)]),
    head: [at(HEAD_TO - outline * 1.8, s, 0), at(HEAD_FROM + outline, s, -wide), at(HEAD_FROM + outline, s, wide)],
  };
}
