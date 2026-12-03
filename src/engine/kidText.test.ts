import { describe, it, expect } from 'vitest';
import { applyMoves } from './moves';
import { parseMoves } from './notation';
import { DANCES } from './dances';
import { describeStep, holdInstruction, orientationLabel, shortMove } from './kidText';
import { turnSteps, type Step } from './steps';
import { S } from './testUtils';

const text = (t: string, before = S) => describeStep(turnSteps(t)[0], before).text;

describe('kid text', () => {
  it('describes every face turn', () => {
    const table: Record<string, [string, string, string]> = {
      R: ['Mặt phải đi lên', 'Mặt phải đi xuống', 'Mặt phải đi lên 2 lần'],
      L: ['Mặt trái đi xuống', 'Mặt trái đi lên', 'Mặt trái đi xuống 2 lần'],
      U: ['Mặt trên sang trái', 'Mặt trên sang phải', 'Mặt trên sang trái 2 lần'],
      D: ['Mặt dưới sang phải', 'Mặt dưới sang trái', 'Mặt dưới sang phải 2 lần'],
      F: ['Mặt trước xoay theo chiều kim đồng hồ', 'Mặt trước xoay ngược chiều kim đồng hồ', 'Mặt trước xoay 2 lần'],
    };
    for (const [face, [one, prime, two]] of Object.entries(table)) {
      expect(text(face)).toBe(one);
      expect(text(face + "'")).toBe(prime);
      expect(text(face + '2')).toBe(two);
    }
  });
  it('describes whole-cube rotations by centre colour', () => {
    expect(text('y')).toBe('Xoay cả khối để tâm ĐỎ hướng về phía con');
    expect(text('z2')).toBe('Lật ngược khối: tâm VÀNG ở trên, XANH LÁ ở trước');
    expect(text('x')).toBe('Cầm khối: tâm XANH LÁ ở trên, VÀNG ở trước');
  });
  it('describes dances', () => {
    expect(describeStep({ kind: 'dance', dance: 'thangMay', repeat: 1 }, S).text).toBe('Làm điệu Thang máy');
    expect(describeStep({ kind: 'dance', dance: 'thangMay', repeat: 3 }, S).text).toBe('Làm điệu Thang máy 3 lần');
  });
  it('labels the holding orientation', () => {
    expect(orientationLabel(S)).toBe('Trên: TRẮNG · Trước: XANH LÁ');
    expect(holdInstruction(S)).toBe('Cầm khối: tâm TRẮNG ở trên, XANH LÁ ở trước');
  });
  it('never says more than 12 words, in any of the 24 orientations', () => {
    const ups = ['', 'x', 'x2', "x'", 'z', "z'"];
    const spins = ['', 'y', 'y2', "y'"];
    const all = ['R', 'L', 'U', 'D', 'F'].flatMap(f => [f, f + "'", f + '2']).concat(['y', "y'", 'y2', 'z2', 'x2', 'x', "x'", 'z', "z'"]);
    const dances: Step[] = [{ kind: 'dance', dance: 'thangMayKep', repeat: 3 }];
    for (const u of ups) for (const sp of spins) {
      const st = applyMoves(S, parseMoves(`${u} ${sp}`));
      for (const step of [...all.flatMap(t => turnSteps(t)), ...dances]) {
        const words = describeStep(step, st).text.split(/\s+/).length;
        expect(words).toBeLessThanOrEqual(12);
      }
      expect(holdInstruction(st).split(/\s+/).length).toBeLessThanOrEqual(12);
    }
  });
  it('refuses back-face turns', () => {
    expect(() => text('B')).toThrow();
  });
  it('speech mirrors text for now', () => {
    const d = describeStep(turnSteps('R')[0], S);
    expect(d.speech).toBe(d.text);
  });
  it('has a short label for every move of every dance', () => {
    expect(DANCES.thangMay.moves.map(shortMove)).toEqual(['Phải lên', 'Trên sang trái', 'Phải xuống', 'Trên sang phải']);
    expect(shortMove(parseMoves('U2')[0])).toBe('Trên sang trái 2 lần');
    for (const d of Object.values(DANCES)) {
      const labels = new Map(d.moves.map(m => [`${m.axis}${m.turns}`, shortMove(m)]));
      expect(new Set(labels.values()).size).toBe(labels.size);
      for (const l of labels.values()) expect(l).not.toMatch(/\b[RULDF]\b/);
    }
  });
});
