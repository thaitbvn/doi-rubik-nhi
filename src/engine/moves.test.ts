import { describe, it, expect } from 'vitest';
import { equalStates, CENTER, FACES, WHITE, RED, GREEN, YELLOW, ORANGE, BLUE } from './cube';
import { applyMove, applyMoves, invertMoves, moveSticker, simplifyMoves } from './moves';
import { parseMoves, formatMoves } from './notation';
import { mulberry32, randomMoves } from './rng';
import { S, after } from './testUtils';

describe('moves', () => {
  it('every axis has order 4', () => {
    for (const a of ['U', 'R', 'F', 'D', 'L', 'B', 'x', 'y', 'z'] as const) {
      expect(equalStates(applyMoves(S, Array(4).fill({ axis: a, turns: 1 })), S)).toBe(true);
      expect(equalStates(applyMoves(S, [{ axis: a, turns: 1 }, { axis: a, turns: 3 }]), S)).toBe(true);
      expect(equalStates(applyMoves(S, [{ axis: a, turns: 1 }]), S)).toBe(false);
    }
  });
  it('Thang máy x6 is identity', () => expect(equalStates(after("R U R' U' ".repeat(6)), S)).toBe(true));
  it('R lifts the front-right column', () => {
    const s = after('R');
    expect([20, 23, 26].map(i => s[i])).toEqual([YELLOW, YELLOW, YELLOW]); // F3 F6 F9
    expect([2, 5, 8].map(i => s[i])).toEqual([GREEN, GREEN, GREEN]);       // U3 U6 U9
    expect([45, 48, 51].map(i => s[i])).toEqual([WHITE, WHITE, WHITE]);    // B1 B4 B7
    expect([29, 32, 35].map(i => s[i])).toEqual([BLUE, BLUE, BLUE]);       // D3 D6 D9
  });
  it('U moves the front row to the left', () => {
    const s = after('U');
    expect([18, 19, 20].map(i => s[i])).toEqual([RED, RED, RED]);
    expect([36, 37, 38].map(i => s[i])).toEqual([GREEN, GREEN, GREEN]);
  });
  it('rotations move centres', () => {
    expect(after('y')[CENTER.F]).toBe(RED);
    expect(after('x')[CENTER.U]).toBe(GREEN);
    const z2 = after('z2');
    expect([z2[CENTER.U], z2[CENTER.F], z2[CENTER.R]]).toEqual([YELLOW, GREEN, ORANGE]);
  });
  it('parse/format round trip', () => {
    expect(formatMoves(parseMoves("R U R' U2 y' z2 F' D L2"))).toBe("R U R' U2 y' z2 F' D L2");
    expect(() => parseMoves('R U X')).toThrow();
  });
  it('invert undoes random sequences', () => {
    const rng = mulberry32(1);
    for (let k = 0; k < 50; k++) {
      const m = randomMoves(rng, 20, { faces: FACES });
      expect(equalStates(applyMoves(applyMoves(S, m), invertMoves(m)), S)).toBe(true);
    }
  });
  it('randomMoves never repeats a face back to back', () => {
    const m = randomMoves(mulberry32(7), 200, { faces: FACES });
    for (let i = 1; i < m.length; i++) expect(m[i].axis).not.toBe(m[i - 1].axis);
  });
  it('simplify', () => {
    const f = (t: string) => formatMoves(simplifyMoves(parseMoves(t)));
    expect(f('U U')).toBe('U2');
    expect(f("U U'")).toBe('');
    expect(f('U2 U')).toBe("U'");
    expect(f("R U U' R'")).toBe('');
    expect(f('y y')).toBe('y2');
  });
  it('moveSticker follows one sticker through a move', () => {
    const rng = mulberry32(5);
    for (const m of [...randomMoves(rng, 20, { faces: FACES }), ...parseMoves("x y' z2")]) {
      for (let i = 0; i < 54; i++) {
        const marked = new Uint8Array(54);
        marked[i] = 1;
        expect(applyMove(marked, m)[moveSticker(i, m)]).toBe(1);
      }
    }
  });
});
