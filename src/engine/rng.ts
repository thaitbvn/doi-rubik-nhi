import type { FaceName } from './cube';
import type { Move } from './moves';

export type Rng = () => number;

/** Small deterministic PRNG returning floats in [0, 1). */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random face turns; never the same face twice in a row. */
export function randomMoves(rng: Rng, n: number, opts: { faces: readonly FaceName[] }): Move[] {
  const out: Move[] = [];
  let prev: FaceName | null = null;
  while (out.length < n) {
    const face = opts.faces[Math.floor(rng() * opts.faces.length)];
    if (face === prev) continue;
    out.push({ axis: face, turns: (1 + Math.floor(rng() * 3)) as 1 | 2 | 3 });
    prev = face;
  }
  return out;
}
