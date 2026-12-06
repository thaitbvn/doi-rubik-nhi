// Cứu bóng: guess which painted squares cause a parity / twist / flip error.
// Those errors say *what* is wrong but not *where*. The guess uses what the app expected the cube to
// look like: the real cube is that state plus a few wrong turns, so a correction that lands within a
// few turns of it is almost certainly the parent's painting mistake.
import { FACES, type Color, type CubeState } from './cube';
import { applyMove, type Move } from './moves';
import { CORNER_SLOTS, EDGE_SLOTS } from './pieces';
import { validateFacelets, type ValidationError } from './validate';

const key = (s: ArrayLike<number>) => Array.from(s).join('');
const MOVES: Move[] = FACES.flatMap(axis => ([1, 2, 3] as const).map(turns => ({ axis, turns })));

/** Every state within `depth` face turns of `start` (including the back face: a child may turn it by accident). */
function nearby(start: CubeState, depth: number): Set<string> {
  const seen = new Set([key(start)]);
  let frontier = [start];
  for (let d = 0; d < depth; d++) {
    const next: CubeState[] = [];
    for (const s of frontier) {
      for (const m of MOVES) {
        const t = applyMove(s, m);
        const k = key(t);
        if (!seen.has(k)) {
          seen.add(k);
          next.push(t);
        }
      }
    }
    frontier = next;
  }
  return seen;
}

/** All one-piece corrections for the error: swap two pieces, twist a corner or flip an edge. */
function corrections(p: readonly number[], error: ValidationError): number[][] {
  const out: number[][] = [];
  if (error === 'parity') {
    for (const slots of [EDGE_SLOTS, CORNER_SLOTS]) {
      for (let a = 0; a < slots.length; a++) {
        for (let b = a + 1; b < slots.length; b++) {
          const c = p.slice();
          slots[a].stickers.forEach((i, k) => {
            const j = slots[b].stickers[k];
            c[i] = p[j];
            c[j] = p[i];
          });
          out.push(c);
        }
      }
    }
  } else if (error === 'corner-twist') {
    for (const slot of CORNER_SLOTS) {
      for (const r of [1, 2]) {
        const c = p.slice();
        slot.stickers.forEach((i, k) => (c[i] = p[slot.stickers[(k + r) % 3]]));
        out.push(c);
      }
    }
  } else if (error === 'edge-flip') {
    for (const slot of EDGE_SLOTS) {
      const c = p.slice();
      const [i, j] = slot.stickers;
      [c[i], c[j]] = [p[j], p[i]];
      out.push(c);
    }
  }
  return out;
}

/**
 * Squares the parent most likely painted wrong, or [] when the cube is too far from `expected`
 * (more than `maxTurns` wrong turns) to say. Only for parity, corner-twist and edge-flip errors.
 */
export function locateMistake(painted: readonly Color[], expected: CubeState, error: ValidationError, maxTurns = 3): number[] {
  const p = Array.from(painted, x => x as number);
  const fixes = corrections(p, error).filter(c => validateFacelets(c as Color[]).ok);
  if (fixes.length === 0) return [];
  const near = nearby(expected, maxTurns);
  const hits = fixes.filter(c => near.has(key(c)));
  const squares = new Set(hits.flatMap(c => c.flatMap((x, i) => (x === p[i] ? [] : [i]))));
  // Several unrelated guesses would only confuse: show nothing rather than a scatter of squares.
  return squares.size > 0 && squares.size <= 8 ? [...squares].sort((a, b) => a - b) : [];
}
