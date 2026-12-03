// The child's team: made-up animals. One joins for each match won, the rest for full solves.
import type { Progress } from '../app/progress';

export interface Player {
  name: string;
  role: 'Thủ môn' | 'Hậu vệ' | 'Tiền vệ' | 'Tiền đạo';
  number: number;
  unlock: { match: number } | { solves: number };
  /** Place on the pitch, in percent. */
  spot: [number, number];
  look: { jersey: string; fur: string; ears: string; earColor?: string; muzzle?: string };
}

const pointy = 'M19 24L22 10L29 20H37L44 10L47 24Z';
const tufts = 'M20 22L24 10L29 19H37L42 10L46 22Z';
/** Two circles, mirrored around the middle of the face. */
const round = (x: number, y: number, r: number) =>
  [x, 66 - x].map(c => `M${c - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join('');

export const PLAYERS: Player[] = [
  { name: 'Mèo Gôn', role: 'Thủ môn', number: 1, unlock: { match: 1 }, spot: [50, 78], look: { jersey: '#E23B3B', fur: '#8C8C99', ears: pointy } },
  { name: 'Sóc Tia Chớp', role: 'Tiền vệ', number: 8, unlock: { match: 2 }, spot: [50, 34], look: { jersey: '#2F6FE0', fur: '#C77B3A', ears: tufts, muzzle: '#F3D2A8' } },
  { name: 'Gấu Lá Chắn', role: 'Hậu vệ', number: 3, unlock: { match: 3 }, spot: [14, 58], look: { jersey: '#2F6FE0', fur: '#9A6238', ears: round(21, 21, 7), muzzle: '#E8C9A4' } },
  { name: 'Thỏ Bật Cao', role: 'Hậu vệ', number: 4, unlock: { match: 4 }, spot: [38, 58],
    look: { jersey: '#2F6FE0', fur: '#E9E4DD', ears: 'M22 16a4.5 11 0 1 0 9 0a4.5 11 0 1 0-9 0ZM35 16a4.5 11 0 1 0 9 0a4.5 11 0 1 0-9 0Z', muzzle: '#F7C9CF' } },
  { name: 'Ếch Nhảy Xa', role: 'Hậu vệ', number: 5, unlock: { match: 5 }, spot: [62, 58], look: { jersey: '#2F6FE0', fur: '#5DB85B', ears: round(24, 20, 6), muzzle: '#CDEBB4' } },
  { name: 'Cáo Nhanh Trí', role: 'Hậu vệ', number: 2, unlock: { match: 6 }, spot: [86, 58], look: { jersey: '#2F6FE0', fur: '#EF8632', ears: pointy, muzzle: '#FFF3E2' } },
  { name: 'Khỉ Dẻo Dai', role: 'Tiền vệ', number: 6, unlock: { match: 7 }, spot: [24, 34], look: { jersey: '#2F6FE0', fur: '#7B5234', ears: round(16, 33, 6), earColor: '#E3B98C', muzzle: '#E3B98C' } },
  { name: 'Trúc Khéo Léo', role: 'Tiền vệ', number: 7, unlock: { solves: 1 }, spot: [76, 34], look: { jersey: '#2F6FE0', fur: '#F4F4F1', ears: round(21, 21, 7), earColor: '#2B2F3A' } },
  { name: 'Chuột Lướt Gió', role: 'Tiền đạo', number: 11, unlock: { solves: 3 }, spot: [22, 6], look: { jersey: '#2F6FE0', fur: '#A9B1BD', ears: round(19, 21, 9) } },
  { name: 'Hổ Sút Xa', role: 'Tiền đạo', number: 9, unlock: { solves: 5 }, spot: [50, 4], look: { jersey: '#2F6FE0', fur: '#F4A23A', ears: round(21, 21, 6), earColor: '#3A2A1C', muzzle: '#FFF3E2' } },
  { name: 'Sư Tử Vàng', role: 'Tiền đạo', number: 10, unlock: { solves: 10 }, spot: [78, 6], look: { jersey: '#2F6FE0', fur: '#F6C667', ears: round(33, 34, 23), earColor: '#A8622A', muzzle: '#FFEFD0' } },
];

/** Full solves come with "Trận đấu thật", so those players stay closed for now. */
export function isPlayerOpen(player: Player, p: Progress): boolean {
  return 'match' in player.unlock && p.matchesWon.includes(player.unlock.match);
}

export function newestPlayer(p: Progress): Player | null {
  const last = Math.max(...p.matchesWon);
  return PLAYERS.find(x => 'match' in x.unlock && x.unlock.match === last) ?? null;
}

export const unlockHint = ({ unlock }: Player) => ('match' in unlock ? `Thắng Trận ${unlock.match}` : `Giải trọn lần ${unlock.solves}`);
