import { BLUE, CENTER, FACES, GREEN, ORANGE, RED, WHITE, YELLOW, solvedState, type Color, type CubeState, type FaceName } from './cube';
import { CORNER_SLOTS, EDGE_SLOTS } from './pieces';

export type ValidationError = 'centers' | 'color-count' | 'invalid-piece' | 'corner-twist' | 'edge-flip' | 'parity';
export type ValidationResult =
  | { ok: true; state: CubeState }
  | { ok: false; error: ValidationError; suspects: number[] };

// The painter holds the cube white up, green front (red on the right).
const PAINT_CENTERS: Record<FaceName, Color> = { U: WHITE, R: RED, F: GREEN, D: YELLOW, L: ORANGE, B: BLUE };
const UD: number[] = [WHITE, YELLOW];
const FB: number[] = [GREEN, BLUE];

const keyOf = (cols: number[]) => cols.slice().sort((a, b) => a - b).join(',');
const SOLVED = solvedState();
const CORNER_REF = new Map(CORNER_SLOTS.map((slot, id) => [keyOf(slot.stickers.map(i => SOLVED[i])), { id, seq: slot.stickers.map(i => SOLVED[i]) }]));
const EDGE_REF = new Map(EDGE_SLOTS.map((slot, id) => [keyOf(slot.stickers.map(i => SOLVED[i])), id]));

function permParity(perm: number[]): number {
  const seen = new Array(perm.length).fill(false);
  let cycles = 0;
  for (let i = 0; i < perm.length; i++) {
    if (seen[i]) continue;
    cycles++;
    for (let j = i; !seen[j]; j = perm[j]) seen[j] = true;
  }
  return (perm.length - cycles) % 2;
}

function duplicates(ids: number[]): Set<number> {
  const seen = new Set<number>();
  const dup = new Set<number>();
  for (const id of ids) (seen.has(id) ? dup : seen).add(id);
  return dup;
}

export function validateFacelets(colors: readonly Color[]): ValidationResult {
  const c = Array.from(colors, x => x as number);
  if (c.length !== 54 || c.some(x => !Number.isInteger(x) || x < 0 || x > 5)) {
    return { ok: false, error: 'color-count', suspects: [] };
  }
  if (FACES.some(f => c[CENTER[f]] !== PAINT_CENTERS[f])) return { ok: false, error: 'centers', suspects: [] };

  const counts = [0, 0, 0, 0, 0, 0];
  c.forEach(x => counts[x]++);
  if (counts.some(n => n !== 9)) {
    const centers = new Set(Object.values(CENTER));
    const suspects = c.flatMap((x, i) => (counts[x] > 9 && !centers.has(i) ? [i] : []));
    return { ok: false, error: 'color-count', suspects };
  }

  const bad: number[] = [];
  const cornerIds: number[] = [];
  let twist = 0;
  CORNER_SLOTS.forEach((slot, i) => {
    const cols = slot.stickers.map(j => c[j]);
    const ref = CORNER_REF.get(keyOf(cols));
    const k = cols.findIndex(x => UD.includes(x));
    const seq = k < 0 ? [] : [cols[k], cols[(k + 1) % 3], cols[(k + 2) % 3]];
    if (!ref || seq.join() !== ref.seq.join()) {
      bad.push(...slot.stickers);
      cornerIds[i] = -1 - i;
    } else {
      cornerIds[i] = ref.id;
      twist += k;
    }
  });
  const edgeIds: number[] = [];
  let flip = 0;
  EDGE_SLOTS.forEach((slot, i) => {
    const cols = slot.stickers.map(j => c[j]);
    const id = EDGE_REF.get(keyOf(cols));
    if (id === undefined) {
      bad.push(...slot.stickers);
      edgeIds[i] = -1 - i;
    } else {
      edgeIds[i] = id;
      const ref = cols.find(x => UD.includes(x)) ?? cols.find(x => FB.includes(x));
      if (cols[0] !== ref) flip++;
    }
  });
  const dupC = duplicates(cornerIds);
  const dupE = duplicates(edgeIds);
  CORNER_SLOTS.forEach((slot, i) => dupC.has(cornerIds[i]) && bad.push(...slot.stickers));
  EDGE_SLOTS.forEach((slot, i) => dupE.has(edgeIds[i]) && bad.push(...slot.stickers));
  if (bad.length) return { ok: false, error: 'invalid-piece', suspects: [...new Set(bad)] };

  if (twist % 3 !== 0) return { ok: false, error: 'corner-twist', suspects: [] };
  if (flip % 2 !== 0) return { ok: false, error: 'edge-flip', suspects: [] };
  if (permParity(cornerIds) !== permParity(edgeIds)) return { ok: false, error: 'parity', suspects: [] };
  return { ok: true, state: Uint8Array.from(c) };
}

export function toKociembaString(s: CubeState): string {
  const faceOfColor = new Map<number, FaceName>(FACES.map(f => [s[CENTER[f]], f]));
  return Array.from(s, x => faceOfColor.get(x)!).join('');
}
