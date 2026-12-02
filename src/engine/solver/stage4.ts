import { CENTER, YELLOW, type Color, type CubeState } from '../cube';
import { EDGE_SLOTS, findEdge, pieceSolved } from '../pieces';
import { isStageComplete } from '../stages';
import { StepBuilder, turnsUntil, Y_COST } from './builder';
import type { StageResult } from './types';

const slotAt = (pos: string) => EDGE_SLOTS.findIndex(e => e.pos.join() === pos);
const UF = slotAt('0,1,1');
const FR = slotAt('1,0,1');

/** Trận 4 – Tầng giữa: line the edge up as a "T" in front, then Rẽ phải or Rẽ trái. */
export function solveStage4(s: CubeState): StageResult {
  if (!isStageComplete(3, s)) throw new Error('Trận 4 cần tầng 1 xong trước');
  const b = new StepBuilder(s);
  while (!isStageComplete(4, b.cur)) {
    const top = EDGE_SLOTS.filter(e => e.pos[1] === 1 && !e.stickers.some(j => b.cur[j] === YELLOW));
    if (top.length) {
      const options = top.map(e => {
        const t = b.cur[e.stickers[0]] as Color; // on the top face
        const f = b.cur[e.stickers[1]] as Color; // on the side
        return { t, f, k: turnsUntil(b.cur, 'y', x => x[CENTER.F] === f) };
      });
      options.sort((p, q) => Y_COST[p.k] - Y_COST[q.k]);
      const { t, f, k } = options[0];
      b.rotate('y', k);
      b.turn('U', turnsUntil(b.cur, 'U', x => findEdge(x, f, t).slot === UF));
      b.dance(t === b.cur[CENTER.R] ? 'rePhai' : 'reTrai');
      continue;
    }
    // Every top edge is yellow: pop a wrong middle edge out from front-right.
    const stuck = EDGE_SLOTS.find(e => e.pos[1] === 0 && !pieceSolved(b.cur, e))!;
    const colors = stuck.stickers.map(j => b.cur[j]) as [Color, Color];
    b.rotate('y', turnsUntil(b.cur, 'y', x => findEdge(x, colors[0], colors[1]).slot === FR));
    b.dance('rePhai');
  }
  return { stage: 4, steps: b.result(), end: b.cur };
}
