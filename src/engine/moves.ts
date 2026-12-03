import { FACES, STICKERS, type CubeState, type FaceName, type Vec3 } from './cube';

export type Axis = FaceName | 'x' | 'y' | 'z';
export interface Move {
  axis: Axis;
  turns: 1 | 2 | 3; // 3 = prime (counter-clockwise quarter turn)
}

/** Faces a child may be asked to turn: never B. */
export const KID_FACES: readonly FaceName[] = ['U', 'D', 'R', 'L', 'F'];
export const ALL_FACES = FACES;

const AXIS_NORMAL: Record<Axis, Vec3> = {
  U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1],
  x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1],
};
const WHOLE_CUBE = new Set<Axis>(['x', 'y', 'z']);

/** Clockwise quarter turn about n, seen from the tip of n: n(n·v) − n×v. */
function rotCW(n: Vec3, v: Vec3): Vec3 {
  const d = n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
  const cross: Vec3 = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]];
  return [n[0] * d - cross[0], n[1] * d - cross[1], n[2] * d - cross[2]];
}

const keyOf = (pos: Vec3, normal: Vec3) => pos.map((p, i) => 2 * p + normal[i]).join(',');
const INDEX_BY_KEY = new Map(STICKERS.map(s => [keyOf(s.pos, s.normal), s.index]));

/** perm[i] = j: the sticker at i moves to j. */
function quarterPerm(axis: Axis): Int8Array {
  const n = AXIS_NORMAL[axis];
  const perm = new Int8Array(54);
  for (const s of STICKERS) {
    const inLayer = WHOLE_CUBE.has(axis) || s.pos[0] * n[0] + s.pos[1] * n[1] + s.pos[2] * n[2] === 1;
    perm[s.index] = inLayer ? INDEX_BY_KEY.get(keyOf(rotCW(n, s.pos), rotCW(n, s.normal)))! : s.index;
  }
  return perm;
}

function compose(a: Int8Array, b: Int8Array): Int8Array {
  // a then b
  const out = new Int8Array(54);
  for (let i = 0; i < 54; i++) out[i] = b[a[i]];
  return out;
}

const PERMS = new Map<string, Int8Array>();
for (const axis of Object.keys(AXIS_NORMAL) as Axis[]) {
  const q = quarterPerm(axis);
  const h = compose(q, q);
  PERMS.set(axis + 1, q);
  PERMS.set(axis + 2, h);
  PERMS.set(axis + 3, compose(h, q));
}

export function applyMove(s: CubeState, m: Move): CubeState {
  const perm = PERMS.get(m.axis + m.turns)!;
  const out = new Uint8Array(54);
  for (let i = 0; i < 54; i++) out[perm[i]] = s[i];
  return out;
}

/** Where the sticker at `index` lands after a move. */
export function moveSticker(index: number, m: Move): number {
  return PERMS.get(m.axis + m.turns)![index];
}

export function applyMoves(s: CubeState, ms: readonly Move[]): CubeState {
  let cur = s;
  for (const m of ms) cur = applyMove(cur, m);
  return cur === s ? new Uint8Array(s) : cur;
}

export function invertMoves(ms: readonly Move[]): Move[] {
  return ms
    .slice()
    .reverse()
    .map(m => ({ axis: m.axis, turns: (4 - m.turns) as 1 | 2 | 3 }));
}

/** Merge adjacent moves on the same axis; cancellations cascade. */
export function simplifyMoves(ms: readonly Move[]): Move[] {
  const out: Move[] = [];
  for (const m of ms) {
    const top = out[out.length - 1];
    if (top && top.axis === m.axis) {
      const t = (top.turns + m.turns) % 4;
      if (t === 0) out.pop();
      else out[out.length - 1] = { axis: m.axis, turns: t as 1 | 2 | 3 };
    } else {
      out.push({ ...m });
    }
  }
  return out;
}
