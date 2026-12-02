// Cube model: 54 facelets in Kociemba order (U R F D L B, each face row-major).
// Axes: x → right (R), y → up (U), z → toward the viewer (F).

export type Color = 0 | 1 | 2 | 3 | 4 | 5;
export const WHITE = 0;
export const RED = 1;
export const GREEN = 2;
export const YELLOW = 3;
export const ORANGE = 4;
export const BLUE = 5;

export type FaceName = 'U' | 'R' | 'F' | 'D' | 'L' | 'B';
export const FACES: readonly FaceName[] = ['U', 'R', 'F', 'D', 'L', 'B'];

export type CubeState = Uint8Array;
export type Vec3 = [number, number, number];

export const CENTER: Record<FaceName, number> = { U: 4, R: 13, F: 22, D: 31, L: 40, B: 49 };

export interface Sticker {
  index: number;
  face: FaceName;
  pos: Vec3;
  normal: Vec3;
}

const NORMALS: Record<FaceName, Vec3> = {
  U: [0, 1, 0],
  R: [1, 0, 0],
  F: [0, 0, 1],
  D: [0, -1, 0],
  L: [-1, 0, 0],
  B: [0, 0, -1],
};

// Position of sticker (row r, column c) on each face, as seen from outside the face.
const POSITION: Record<FaceName, (r: number, c: number) => Vec3> = {
  U: (r, c) => [c - 1, 1, r - 1],
  R: (r, c) => [1, 1 - r, 1 - c],
  F: (r, c) => [c - 1, 1 - r, 1],
  D: (r, c) => [c - 1, -1, 1 - r],
  L: (r, c) => [-1, 1 - r, c - 1],
  B: (r, c) => [1 - c, 1 - r, -1],
};

export function stickerIndex(face: FaceName, row: number, col: number): number {
  return FACES.indexOf(face) * 9 + row * 3 + col;
}

export const STICKERS: readonly Sticker[] = FACES.flatMap(face =>
  [0, 1, 2].flatMap(r =>
    [0, 1, 2].map(c => ({
      index: stickerIndex(face, r, c),
      face,
      pos: POSITION[face](r, c),
      normal: NORMALS[face],
    })),
  ),
);

export function solvedState(): CubeState {
  const s = new Uint8Array(54);
  for (let i = 0; i < 54; i++) s[i] = Math.floor(i / 9);
  return s;
}

export function equalStates(a: CubeState, b: CubeState): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Every face shows a single colour (orientation-independent). */
export function isSolved(s: CubeState): boolean {
  for (let f = 0; f < 6; f++) {
    const c = s[f * 9 + 4];
    for (let i = 0; i < 9; i++) if (s[f * 9 + i] !== c) return false;
  }
  return true;
}
