// Which piece should the child watch? Found by looking ahead in the lesson's own solution.
import { WHITE, YELLOW, type Color, type CubeState } from './cube';
import { CORNER_SLOTS, EDGE_SLOTS, pieceSolved, type PieceSlot } from './pieces';
import type { StageId } from './stages';
import { applySteps, type Step } from './steps';

const DFR = CORNER_SLOTS.find(c => c.pos.join() === '1,-1,1')!;
const colorsAt = (s: CubeState, slot: PieceSlot) => slot.stickers.map(i => s[i] as Color);

/** Where a piece (named by its colours) lies now. */
export function pieceStickers(s: CubeState, colors: readonly Color[]): number[] {
  const slots = colors.length === 3 ? CORNER_SLOTS : EDGE_SLOTS;
  return slots.find(slot => colors.every(c => colorsAt(s, slot).includes(c)))?.stickers ?? [];
}

const WATCHED: Partial<Record<StageId, { slots: readonly PieceSlot[]; ok(colors: Color[]): boolean }>> = {
  3: { slots: CORNER_SLOTS, ok: c => c.includes(WHITE) },
  4: { slots: EDGE_SLOTS, ok: c => !c.includes(WHITE) && !c.includes(YELLOW) },
};

/** Colours of the piece the upcoming steps bring home (or twist, in match 7); null when no single piece matters. */
export function focusPiece(stage: StageId, before: CubeState, upcoming: readonly Step[]): Color[] | null {
  if (stage === 7) {
    const k = upcoming.findIndex(s => s.kind === 'dance');
    const next = upcoming[k];
    if (next?.kind !== 'dance' || next.dance !== 'thangMay') return null;
    return colorsAt(applySteps(before, upcoming.slice(0, k)), DFR);
  }
  const watched = WATCHED[stage];
  if (!watched) return null;
  const todo = watched.slots
    .filter(slot => !pieceSolved(before, slot))
    .map(slot => colorsAt(before, slot))
    .filter(watched.ok);
  let cur = before;
  for (const step of upcoming) {
    cur = applySteps(cur, [step]);
    const home = todo.find(colors => watched.slots.some(slot => pieceStickers(cur, colors) === slot.stickers && pieceSolved(cur, slot)));
    if (home) return home;
  }
  return null;
}

export function focusStickers(stage: StageId, before: CubeState, upcoming: readonly Step[]): number[] {
  const colors = focusPiece(stage, before, upcoming);
  return colors ? pieceStickers(before, colors) : [];
}
