import { solvedState } from './cube';
import { applyMoves } from './moves';
import { parseMoves } from './notation';

export const S = solvedState();
export const after = (t: string) => applyMoves(S, parseMoves(t));
