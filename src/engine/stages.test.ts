import { describe, it, expect } from 'vitest';
import { applyMoves } from './moves';
import { parseMoves } from './notation';
import { isStageComplete, STAGE_NAMES, yellowCornersPlaced, type StageId } from './stages';
import { after } from './testUtils';

const IDS: StageId[] = [1, 2, 3, 4, 5, 6, 7];
const st = (t: string) => IDS.map(k => isStageComplete(k, after(t)));

describe('stage predicates', () => {
  it('names the seven matches', () => {
    expect(IDS.map(k => STAGE_NAMES[k])).toEqual(['Bông hoa trắng', 'Dấu cộng trắng', 'Góc trắng', 'Tầng giữa', 'Dấu cộng vàng', 'Cạnh vàng', 'Góc vàng']);
  });
  it('solved: 1 false, 2-7 true', () => expect(st('')).toEqual([false, true, true, true, true, true, true]));
  it('daisy', () => expect(st('z2 F2 R2 L2 D2 U2 F2').slice(0, 2)).toEqual([true, false]));
  it('Thang máy breaks a white corner', () => expect(st("z2 R U R' U'").slice(1, 3)).toEqual([true, false]));
  it('Rẽ phải breaks the middle layer', () => expect(st("z2 U R U' R' U' F' U F").slice(2, 4)).toEqual([true, false]));
  it('Thang máy kẹp breaks the yellow cross', () => expect(st("z2 F R U R' U' F'").slice(3, 5)).toEqual([true, false]));
  it('Xoáy bóng breaks the yellow edges', () => expect(st("z2 R U R' U R U2 R'").slice(4, 6)).toEqual([true, false]));
  it('Đổi góc leaves only the yellow corners wrong', () => {
    const t = "z2 U R U' L' U R' U' L";
    expect(st(t).slice(5, 7)).toEqual([true, false]);
    expect(yellowCornersPlaced(after(t))).toBe(false);
    expect(yellowCornersPlaced(after(''))).toBe(true);
  });
  it('does not depend on how the cube is held', () => {
    for (const t of ['', 'z2 F2 R2 L2 D2 U2 F2', "z2 R U R' U'", "z2 U R U' R' U' F' U F", "z2 F R U R' U' F'", "z2 R U R' U R U2 R'", "z2 U R U' L' U R' U' L"]) {
      for (const turn of ['y', 'x2', "z'"]) {
        const held = applyMoves(after(t), parseMoves(turn));
        expect(IDS.map(k => isStageComplete(k, held))).toEqual(st(t));
      }
    }
  });
});
