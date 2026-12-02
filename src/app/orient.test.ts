import { describe, it, expect } from 'vitest';
import { CENTER, FACES, GREEN, WHITE, applyMoves, isSolved, mulberry32, parseMoves, randomMoves, solvedState } from '../engine';
import { orientToPainter } from './orient';

describe('orientToPainter', () => {
  it('turns any held cube to white up, green front without changing it', () => {
    const rng = mulberry32(5);
    const ups = ['', 'x', 'x2', "x'", 'z', "z'"];
    const spins = ['', 'y', 'y2', "y'"];
    for (let k = 0; k < 20; k++) {
      const scrambled = applyMoves(solvedState(), randomMoves(rng, 20, { faces: FACES }));
      for (const u of ups) for (const sp of spins) {
        const held = applyMoves(scrambled, parseMoves(`${u} ${sp}`));
        const out = orientToPainter(held);
        expect(out[CENTER.U]).toBe(WHITE);
        expect(out[CENTER.F]).toBe(GREEN);
        expect(Array.from(out).sort().join()).toBe(Array.from(held).sort().join());
      }
    }
    expect(isSolved(orientToPainter(applyMoves(solvedState(), parseMoves('z2 y'))))).toBe(true);
  });
});
