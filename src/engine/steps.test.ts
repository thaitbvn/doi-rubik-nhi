import { describe, it, expect } from 'vitest';
import { equalStates } from './cube';
import { formatMoves } from './notation';
import { mulberry32 } from './rng';
import { DANCES, type DanceId } from './dances';
import { applySteps, expandSteps, invertSteps, isKidSafe, simplifySteps, turnSteps, type Step } from './steps';
import { S } from './testUtils';

describe('dances', () => {
  it('match the spec exactly', () => {
    const expected: Record<DanceId, [string, string]> = {
      thangMay: ['Thang máy', "R U R' U'"],
      rePhai: ['Rẽ phải', "U R U' R' U' F' U F"],
      reTrai: ['Rẽ trái', "U' L' U L U F U' F'"],
      thangMayKep: ['Thang máy kẹp', "F R U R' U' F'"],
      xoayBong: ['Xoáy bóng', "R U R' U R U2 R'"],
      doiGoc: ['Đổi góc', "U R U' L' U R' U' L"],
    };
    for (const id of Object.keys(expected) as DanceId[]) {
      expect(DANCES[id].id).toBe(id);
      expect(DANCES[id].name).toBe(expected[id][0]);
      expect(formatMoves(DANCES[id].moves)).toBe(expected[id][1]);
    }
  });
});

describe('steps', () => {
  it('expands repeated dances', () => {
    expect(expandSteps([{ kind: 'dance', dance: 'thangMay', repeat: 3 }]).length).toBe(12);
  });
  it('Thang máy x6 returns to start', () => {
    expect(equalStates(applySteps(S, [{ kind: 'dance', dance: 'thangMay', repeat: 6 }]), S)).toBe(true);
  });
  it('invertSteps undoes random step sequences', () => {
    const rng = mulberry32(3);
    const ids = Object.keys(DANCES) as DanceId[];
    for (let k = 0; k < 30; k++) {
      const steps: Step[] = [];
      for (let i = 0; i < 8; i++) {
        const r = rng();
        if (r < 0.4) steps.push(...turnSteps(['U', "R'", 'F2', 'D', "L'"][Math.floor(rng() * 5)]));
        else if (r < 0.6) steps.push(...turnSteps(['y', "y'", 'z2'][Math.floor(rng() * 3)]));
        else steps.push({ kind: 'dance', dance: ids[Math.floor(rng() * ids.length)], repeat: 1 + Math.floor(rng() * 3) });
      }
      const there = applySteps(S, steps);
      expect(equalStates(applySteps(there, invertSteps(steps)), S)).toBe(true);
    }
  });
  it('isKidSafe rejects B and accepts kid moves and rotations', () => {
    expect(isKidSafe(turnSteps('R B'))).toBe(false);
    expect(isKidSafe(turnSteps("R U' y z2 F2"))).toBe(true);
    expect(isKidSafe([{ kind: 'dance', dance: 'thangMay', repeat: 0 }])).toBe(false);
  });
  it('turnSteps marks rotations as rotate steps', () => {
    expect(turnSteps("R y'").map(s => s.kind)).toEqual(['turn', 'rotate']);
  });
  it('simplifySteps merges turns but keeps dances', () => {
    expect(simplifySteps(turnSteps('U U'))).toEqual(turnSteps('U2'));
    const mixed: Step[] = [...turnSteps('U'), { kind: 'dance', dance: 'thangMay', repeat: 1 }, ...turnSteps("U'")];
    expect(simplifySteps(mixed)).toEqual(mixed);
  });
  it('simplifySteps keeps a note on a merged step', () => {
    const steps: Step[] = [{ ...turnSteps('U')[0], note: 'chú ý' }, ...turnSteps('U')];
    expect(simplifySteps(steps)).toEqual([{ ...turnSteps('U2')[0], note: 'chú ý' }]);
  });
});
