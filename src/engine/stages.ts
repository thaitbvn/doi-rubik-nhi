import { CENTER, STICKERS, WHITE, YELLOW, isSolved, type CubeState } from './cube';
import { CORNER_SLOTS, EDGE_SLOTS, pieceSolved, type PieceSlot } from './pieces';

export type StageId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const STAGE_NAMES: Record<StageId, string> = {
  1: 'Bông hoa trắng',
  2: 'Dấu cộng trắng',
  3: 'Góc trắng',
  4: 'Tầng giữa',
  5: 'Dấu cộng vàng',
  6: 'Cạnh vàng',
  7: 'Góc vàng',
};

const has = (s: CubeState, slot: PieceSlot, color: number) => slot.stickers.some(i => s[i] === color);
const centerColor = (s: CubeState, sticker: number) => s[CENTER[STICKERS[sticker].face]];

/** The sticker of `color` on this piece sits on the face whose centre is `faceColor`. */
function colorOnFace(s: CubeState, slot: PieceSlot, color: number, faceColor: number): boolean {
  return slot.stickers.some(i => s[i] === color && centerColor(s, i) === faceColor);
}

const whiteEdges = (s: CubeState) => EDGE_SLOTS.filter(e => has(s, e, WHITE));
const yellowEdges = (s: CubeState) => EDGE_SLOTS.filter(e => has(s, e, YELLOW));

function daisy(s: CubeState): boolean {
  return whiteEdges(s).every(e => colorOnFace(s, e, WHITE, YELLOW));
}
function whiteCross(s: CubeState): boolean {
  return whiteEdges(s).every(e => pieceSolved(s, e));
}
function firstLayer(s: CubeState): boolean {
  return whiteCross(s) && CORNER_SLOTS.filter(c => has(s, c, WHITE)).every(c => pieceSolved(s, c));
}
function twoLayers(s: CubeState): boolean {
  return firstLayer(s) && EDGE_SLOTS.filter(e => !has(s, e, WHITE) && !has(s, e, YELLOW)).every(e => pieceSolved(s, e));
}
function yellowCross(s: CubeState): boolean {
  return twoLayers(s) && yellowEdges(s).every(e => colorOnFace(s, e, YELLOW, YELLOW));
}
function yellowEdgesSolved(s: CubeState): boolean {
  return yellowCross(s) && yellowEdges(s).every(e => pieceSolved(s, e));
}

export function isStageComplete(stage: StageId, s: CubeState): boolean {
  switch (stage) {
    case 1: return daisy(s);
    case 2: return whiteCross(s);
    case 3: return firstLayer(s);
    case 4: return twoLayers(s);
    case 5: return yellowCross(s);
    case 6: return yellowEdgesSolved(s);
    case 7: return isSolved(s);
  }
}

/** Every yellow corner sits between the three centres of its colours (twist ignored). */
export function yellowCornersPlaced(s: CubeState): boolean {
  return CORNER_SLOTS.filter(c => has(s, c, YELLOW)).every(c => {
    const piece = c.stickers.map(i => s[i]).sort().join();
    const home = c.stickers.map(i => centerColor(s, i)).sort().join();
    return piece === home;
  });
}
