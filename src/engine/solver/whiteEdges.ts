import { CENTER, STICKERS, WHITE, YELLOW, type CubeState } from '../cube';
import { EDGE_SLOTS, pieceSolved } from '../pieces';

const centerColor = (s: CubeState, sticker: number) => s[CENTER[STICKERS[sticker].face]];

/** Side colours of white edges lying around the yellow centre with white on the yellow face. */
export function petals(s: CubeState): number[] {
  const out: number[] = [];
  for (const e of EDGE_SLOTS) {
    const [a, b] = e.stickers;
    if (s[a] === WHITE && centerColor(s, a) === YELLOW) out.push(s[b]);
    else if (s[b] === WHITE && centerColor(s, b) === YELLOW) out.push(s[a]);
  }
  return out;
}

/** White edges that are already home in the cross. */
export function placedCross(s: CubeState): number[] {
  return EDGE_SLOTS.filter(e => e.stickers.some(i => s[i] === WHITE) && pieceSolved(s, e)).map(
    e => s[e.stickers.find(i => s[i] !== WHITE)!],
  );
}
