import { CENTER, GREEN, WHITE, applyMoves, parseMoves, type CubeState } from '../engine';

const UPS = ['', 'x', 'x2', "x'", 'z', "z'"];
const SPINS = ['', 'y', 'y2', "y'"];
const ROTATIONS = UPS.flatMap(u => SPINS.map(s => parseMoves(`${u} ${s}`)));

/** Turn the whole cube so it is held as the painter shows it: white up, green front. */
export function orientToPainter(s: CubeState): CubeState {
  for (const r of ROTATIONS) {
    const t = applyMoves(s, r);
    if (t[CENTER.U] === WHITE && t[CENTER.F] === GREEN) return t;
  }
  return new Uint8Array(s);
}
