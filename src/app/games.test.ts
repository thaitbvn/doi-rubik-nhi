import { describe, it, expect } from 'vitest';
import { CENTER, DANCES, YELLOW, applyMove, equalStates, mulberry32, shortMove, type DanceId } from '../engine';
import { orderDone, penaltyDone, placeTile, shoot, startOrder, startPenalty, tileHint } from './games';

const IDS = Object.keys(DANCES) as DanceId[];
const key = (m: { axis: string; turns: number }) => m.axis + m.turns;

describe('Xếp đội hình', () => {
  it('mixes the moves of the dance, never already in order', () => {
    for (const id of IDS) for (let seed = 1; seed <= 40; seed++) {
      const g = startOrder(id, mulberry32(seed));
      const right = DANCES[id].moves.map(key);
      const mixed = g.pool.map(t => key(t.move));
      expect(mixed.slice().sort()).toEqual(right.slice().sort());
      expect(mixed).not.toEqual(right);
    }
  });
  it('takes the next right move, and keeps a wrong one in the pool without any penalty', () => {
    let g = startOrder('thangMay', mulberry32(3));
    const at = (k: string) => g.pool.findIndex(t => key(t.move) === k);
    g = placeTile(g, at('U1'));
    expect(g.placed).toEqual([]);
    expect(g.wrong).toBe(at('U1'));
    g = placeTile(g, at('R1'));
    expect(g.placed.map(key)).toEqual(['R1']);
    expect(g.wrong).toBeNull();
    expect(g.pool[at('R1')].used).toBe(true);
    const again = placeTile(g, at('R1')); // double tap
    expect(again).toBe(g);
    for (const k of ['U1', 'R3', 'U3']) g = placeTile(g, at(k));
    expect(orderDone(g)).toBe(true);
  });
  it('lights up the right tile after two wrong taps', () => {
    let g = startOrder('thangMay', mulberry32(3));
    const at = (k: string) => g.pool.findIndex(t => key(t.move) === k);
    g = placeTile(g, at('U1'));
    expect(tileHint(g)).toBeNull();
    g = placeTile(g, at('R3'));
    expect(tileHint(g)).toBe(at('R1'));
    g = placeTile(g, at('R1'));
    expect(tileHint(g)).toBeNull();
  });
  it('accepts either copy of a repeated move', () => {
    let g = startOrder('rePhai', mulberry32(1));
    const copies = g.pool.flatMap((t, i) => (key(t.move) === 'U1' ? [i] : []));
    expect(copies.length).toBe(2);
    g = placeTile(g, copies[1]);
    expect(g.placed.length).toBe(1);
    for (let guard = 0; guard < 80 && !orderDone(g); guard++) {
      for (let i = 0; i < g.pool.length; i++) g = placeTile(g, i);
    }
    expect(g.placed.map(key)).toEqual(DANCES.rePhai.moves.map(key));
  });
});

describe('Sút penalty', () => {
  it('asks five fair questions about the dance', () => {
    for (const ids of [...IDS.map(i => [i]), ['rePhai', 'reTrai'] as DanceId[]]) for (let seed = 1; seed <= 30; seed++) {
      const g = startPenalty(ids, 5, mulberry32(seed));
      expect(g.shots.length).toBe(5);
      const moves = new Set(ids.flatMap(i => DANCES[i].moves.map(key)));
      g.shots.forEach((s, i) => {
        expect(s.before[CENTER.U]).toBe(YELLOW);
        expect(moves.has(key(s.move))).toBe(true);
        expect(s.options.length).toBe(3);
        expect(new Set(s.options.map(shortMove)).size).toBe(3);
        expect(s.options.filter(o => key(o) === key(s.move)).length).toBe(1);
        if (i) {
          expect(equalStates(s.before, applyMove(g.shots[i - 1].before, g.shots[i - 1].move))).toBe(true);
          expect(key(s.move)).not.toBe(key(g.shots[i - 1].move));
        }
      });
    }
  });
  it('a miss lets the child shoot again; a goal moves on', () => {
    let g = startPenalty(['thangMay'], 5, mulberry32(8));
    for (let k = 0; k < 5; k++) {
      const shot = g.shots[g.current];
      const right = shot.options.findIndex(o => key(o) === key(shot.move));
      const wrong = (right + 1) % 3;
      g = shoot(g, wrong);
      expect(g.current).toBe(k);
      expect(g.missed).toBe(wrong);
      g = shoot(g, right);
      expect(g.current).toBe(k + 1);
      expect(g.missed).toBeNull();
    }
    expect(penaltyDone(g)).toBe(true);
    expect(shoot(g, 0)).toBe(g);
  });
});
