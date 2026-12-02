import { CENTER, STICKERS, type Color, type CubeState, type Sticker, type Vec3 } from './cube';

export interface PieceSlot {
  stickers: number[];
  pos: Vec3;
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const groups = new Map<string, Sticker[]>();
for (const s of STICKERS) {
  const key = s.pos.join(',');
  groups.set(key, [...(groups.get(key) ?? []), s]);
}

/** U/D sticker first, then the other two clockwise as seen from outside the corner. */
function cornerSlot(list: Sticker[]): PieceSlot {
  const first = list.find(s => s.normal[1] !== 0)!;
  const rest = list.filter(s => s !== first);
  const pos = first.pos;
  const second = rest.find(s => dot(cross(first.normal, s.normal), pos) < 0)!;
  const third = rest.find(s => s !== second)!;
  return { stickers: [first.index, second.index, third.index], pos };
}

/** Reference sticker first: on U/D for U/D-layer edges, on F/B for middle-layer edges. */
function edgeSlot(list: Sticker[]): PieceSlot {
  const ref = list.find(s => s.normal[1] !== 0) ?? list.find(s => s.normal[2] !== 0)!;
  const other = list.find(s => s !== ref)!;
  return { stickers: [ref.index, other.index], pos: ref.pos };
}

const lists = [...groups.values()];
export const CORNER_SLOTS: readonly PieceSlot[] = lists.filter(l => l.length === 3).map(cornerSlot);
export const EDGE_SLOTS: readonly PieceSlot[] = lists.filter(l => l.length === 2).map(edgeSlot);

const centerOf = (s: CubeState, sticker: number) => s[CENTER[STICKERS[sticker].face]];

/** Every sticker of the piece matches the centre of the face it sits on. */
export function pieceSolved(s: CubeState, slot: PieceSlot): boolean {
  return slot.stickers.every(i => s[i] === centerOf(s, i));
}

export const udColors = (s: CubeState): Color[] => [s[CENTER.U] as Color, s[CENTER.D] as Color];
export const fbColors = (s: CubeState): Color[] => [s[CENTER.F] as Color, s[CENTER.B] as Color];

function sameSet(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every(x => b.includes(x)) && b.every(x => a.includes(x));
}

export function findEdge(s: CubeState, a: Color, b: Color): { slot: number; flipped: boolean } {
  const ud = udColors(s);
  const fb = fbColors(s);
  const ref = ud.includes(a) || (!ud.includes(b) && fb.includes(a)) ? a : b;
  for (let i = 0; i < EDGE_SLOTS.length; i++) {
    const st = EDGE_SLOTS[i].stickers;
    if (sameSet(st.map(j => s[j]), [a, b])) return { slot: i, flipped: s[st[0]] !== ref };
  }
  throw new Error(`Không tìm thấy cạnh ${a}-${b}`);
}

export function findCorner(s: CubeState, colors: [Color, Color, Color]): { slot: number; twist: 0 | 1 | 2 } {
  const ud = udColors(s);
  for (let i = 0; i < CORNER_SLOTS.length; i++) {
    const st = CORNER_SLOTS[i].stickers;
    const cols = st.map(j => s[j]);
    if (sameSet(cols, colors)) return { slot: i, twist: cols.findIndex(c => ud.includes(c as Color)) as 0 | 1 | 2 };
  }
  throw new Error(`Không tìm thấy góc ${colors.join('-')}`);
}
