// Rules of the two dance games. No lives, no scores lost: a wrong tap just lets the child try again.
import { DANCES, applyMove, applyMoves, parseMoves, shortMove, solvedState, type CubeState, type DanceId, type Move, type Rng } from '../engine';

const same = (a: Move, b: Move) => a.axis === b.axis && a.turns === b.turns;

function shuffle<T>(rng: Rng, list: readonly T[]): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The cube as held while dancing: yellow up, green in front. */
export const danceStart = (): CubeState => applyMoves(solvedState(), parseMoves('z2'));

// — Xếp đội hình: put the moves of a dance in order —

export interface OrderGame {
  dance: DanceId;
  pool: { move: Move; used: boolean }[];
  placed: Move[];
  /** Tile of the last wrong tap. */
  wrong: number | null;
  /** Wrong taps since the last right one. */
  misses: number;
}

export function startOrder(dance: DanceId, rng: Rng): OrderGame {
  const { moves } = DANCES[dance];
  let mixed = shuffle(rng, moves);
  while (mixed.every((m, i) => same(m, moves[i]))) mixed = shuffle(rng, moves);
  return { dance, pool: mixed.map(move => ({ move, used: false })), placed: [], wrong: null, misses: 0 };
}

export function placeTile(g: OrderGame, i: number): OrderGame {
  const tile = g.pool[i];
  if (!tile || tile.used) return g;
  if (!same(tile.move, DANCES[g.dance].moves[g.placed.length])) return { ...g, wrong: i, misses: g.misses + 1 };
  return { ...g, wrong: null, misses: 0, placed: [...g.placed, tile.move], pool: g.pool.map((t, k) => (k === i ? { ...t, used: true } : t)) };
}

/** After two wrong taps the right tile lights up. */
export function tileHint(g: OrderGame): number | null {
  if (g.misses < 2) return null;
  return g.pool.findIndex(t => !t.used && same(t.move, DANCES[g.dance].moves[g.placed.length]));
}

export const orderDone = (g: OrderGame) => g.placed.length === g.pool.length;

// — Sút penalty: watch one turn, pick its name —

export interface Shot {
  before: CubeState;
  move: Move;
  options: Move[];
}

export interface PenaltyGame {
  shots: Shot[];
  current: number;
  missed: number | null;
}

const reversed = (m: Move): Move => ({ axis: m.axis, turns: (4 - m.turns) as Move['turns'] });

export function startPenalty(dances: readonly DanceId[], count: number, rng: Rng): PenaltyGame {
  const moves = dances.flatMap(d => DANCES[d].moves);
  const everything = [...moves, ...moves.map(reversed)];
  const shots: Shot[] = [];
  let before = danceStart();
  let prev: Move | null = null;
  while (shots.length < count) {
    const move = moves[Math.floor(rng() * moves.length)];
    if (prev && same(prev, move)) continue;
    // The opposite direction is the choice worth telling apart; a half turn has none.
    const options = [move];
    for (const m of [reversed(move), ...shuffle(rng, everything)]) {
      if (options.length < 3 && !options.some(o => shortMove(o) === shortMove(m))) options.push(m);
    }
    shots.push({ before, move, options: shuffle(rng, options) });
    before = applyMove(before, move);
    prev = move;
  }
  return { shots, current: 0, missed: null };
}

export function shoot(g: PenaltyGame, option: number): PenaltyGame {
  const shot = g.shots[g.current];
  if (!shot) return g;
  return same(shot.options[option], shot.move) ? { ...g, current: g.current + 1, missed: null } : { ...g, missed: option };
}

export const penaltyDone = (g: PenaltyGame) => g.current >= g.shots.length;
