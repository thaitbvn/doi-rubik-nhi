import { CENTER, WHITE, type Color, type CubeState } from '../cube';
import { CORNER_SLOTS, findCorner, pieceSolved } from '../pieces';
import { isStageComplete } from '../stages';
import { applySteps } from '../steps';
import { StepBuilder, turnsUntil, Y_COST } from './builder';
import type { StageResult } from './types';

const slotAt = (pos: string) => CORNER_SLOTS.findIndex(c => c.pos.join() === pos);
const DFR = slotAt('1,-1,1');
const UFR = slotAt('1,1,1');

const whiteCorners = (s: CubeState) =>
  CORNER_SLOTS.map((c, i) => ({ i, c })).filter(({ c }) => c.stickers.some(j => s[j] === WHITE));

/** Trận 3 – Góc trắng: bring each white corner above its slot, then Thang máy until it is home. */
export function solveStage3(s: CubeState): StageResult {
  if (!isStageComplete(2, s)) throw new Error('Trận 3 cần dấu cộng trắng xong trước');
  const b = new StepBuilder(s);
  while (!isStageComplete(3, b.cur)) {
    const todo = whiteCorners(b.cur).filter(({ c }) => !pieceSolved(b.cur, c));
    const top = todo.filter(({ c }) => c.pos[1] === 1);
    if (top.length === 0) {
      // Lift a wrong bottom corner: hold it at front-right-bottom, one Thang máy.
      const { c } = todo[0];
      const target = c.pos.join();
      b.rotate('y', turnsUntil(b.cur, 'y', x => sameSlot(x, b.cur, target)));
      b.dance('thangMay', 1);
      continue;
    }
    const colors = top[0].c.stickers.map(j => b.cur[j]).filter(x => x !== WHITE) as Color[];
    const ks = [0, 1, 2, 3].filter(k => {
      const x = k ? applySteps(b.cur, [{ kind: 'rotate', move: { axis: 'y', turns: k as 1 | 2 | 3 } }]) : b.cur;
      const fr = [x[CENTER.F], x[CENTER.R]];
      return colors.every(col => fr.includes(col));
    });
    b.rotate('y', ks.sort((p, q) => Y_COST[p] - Y_COST[q])[0]);
    const piece: [Color, Color, Color] = [WHITE, colors[0], colors[1]];
    b.turn('U', turnsUntil(b.cur, 'U', x => findCorner(x, piece).slot === UFR));
    let n = 1;
    while (n <= 5 && !pieceSolved(applySteps(b.cur, [{ kind: 'dance', dance: 'thangMay', repeat: n }]), CORNER_SLOTS[DFR])) n++;
    if (n > 5) throw new Error('Thang máy không đưa được góc về chỗ');
    b.dance('thangMay', n);
  }
  return { stage: 3, steps: b.result(), end: b.cur };
}

/**
 * After rotating `x` (a y-rotation of `orig`), is the corner that sat at `origPos` in `orig`
 * now at front-right-bottom? Tracked by its colours.
 */
function sameSlot(x: CubeState, orig: CubeState, origPos: string): boolean {
  const slot = CORNER_SLOTS.find(c => c.pos.join() === origPos)!;
  const colors = slot.stickers.map(j => orig[j]) as [Color, Color, Color];
  return findCorner(x, colors).slot === DFR;
}
