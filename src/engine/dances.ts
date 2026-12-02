import type { Move } from './moves';
import { parseMoves } from './notation';

export type DanceId = 'thangMay' | 'rePhai' | 'reTrai' | 'thangMayKep' | 'xoayBong' | 'doiGoc';

export interface Dance {
  id: DanceId;
  name: string;
  moves: Move[];
}

const def = (id: DanceId, name: string, moves: string): Dance => ({ id, name, moves: parseMoves(moves) });

/** The five named "dances" the child learns (Rẽ phải / Rẽ trái are one dance and its mirror). */
export const DANCES: Record<DanceId, Dance> = {
  thangMay: def('thangMay', 'Thang máy', "R U R' U'"),
  rePhai: def('rePhai', 'Rẽ phải', "U R U' R' U' F' U F"),
  reTrai: def('reTrai', 'Rẽ trái', "U' L' U L U F U' F'"),
  thangMayKep: def('thangMayKep', 'Thang máy kẹp', "F R U R' U' F'"),
  xoayBong: def('xoayBong', 'Xoáy bóng', "R U R' U R U2 R'"),
  doiGoc: def('doiGoc', 'Đổi góc', "U R U' L' U R' U' L"),
};
