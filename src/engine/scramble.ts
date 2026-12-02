import { KID_FACES, type Move } from './moves';
import { randomMoves, type Rng } from './rng';

/** Scramble for a real match: 15–20 turns of the faces the child knows. */
export function makeScramble(rng: Rng, length = 18): Move[] {
  const n = Math.min(20, Math.max(15, Math.round(length)));
  return randomMoves(rng, n, { faces: KID_FACES });
}
