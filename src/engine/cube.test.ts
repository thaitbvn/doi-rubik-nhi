import { describe, it, expect } from 'vitest';
import { STICKERS, solvedState, stickerIndex, isSolved, CENTER, WHITE, GREEN, RED } from './cube';

describe('cube geometry', () => {
  it('has 54 stickers with unique points pos*2+normal', () => {
    const keys = new Set(STICKERS.map(s => s.pos.map((p, i) => 2 * p + s.normal[i]).join(',')));
    expect(STICKERS.length).toBe(54);
    expect(keys.size).toBe(54);
  });
  it('uses Kociemba layout', () => {
    expect(STICKERS[stickerIndex('U', 2, 2)].pos).toEqual([1, 1, 1]);   // U9 = UFR
    expect(STICKERS[stickerIndex('R', 0, 0)].pos).toEqual([1, 1, 1]);   // R1 = UFR
    expect(STICKERS[stickerIndex('D', 0, 0)].pos).toEqual([-1, -1, 1]); // D1 = DFL
    expect(STICKERS[stickerIndex('L', 0, 0)].pos).toEqual([-1, 1, -1]); // L1 = ULB
    expect(STICKERS[stickerIndex('B', 0, 0)].pos).toEqual([1, 1, -1]);  // B1 = UBR
  });
  it('solved state: 9 of each colour, standard centres', () => {
    const s = solvedState();
    for (let c = 0; c < 6; c++) expect(s.filter(x => x === c).length).toBe(9);
    expect([s[CENTER.U], s[CENTER.F], s[CENTER.R]]).toEqual([WHITE, GREEN, RED]);
    expect(isSolved(s)).toBe(true);
  });
});
