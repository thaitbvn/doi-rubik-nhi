import type { Axis, Move } from './moves';

const TOKEN = /^([URFDLBxyz])(2|'|)$/;

export function parseMoves(text: string): Move[] {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(tok => {
      const m = TOKEN.exec(tok);
      if (!m) throw new Error(`Ký hiệu không hợp lệ: ${tok}`);
      const turns = m[2] === '2' ? 2 : m[2] === "'" ? 3 : 1;
      return { axis: m[1] as Axis, turns };
    });
}

export function formatMoves(ms: readonly Move[]): string {
  return ms.map(m => m.axis + (m.turns === 2 ? '2' : m.turns === 3 ? "'" : '')).join(' ');
}
