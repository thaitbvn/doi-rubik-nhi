import { CENTER, type Color, type CubeState } from './cube';
import { DANCES } from './dances';
import { applyMove, type Move } from './moves';
import type { Step } from './steps';

export const COLOR_NAME_VI: Record<Color, string> = {
  0: 'TRẮNG',
  1: 'ĐỎ',
  2: 'XANH LÁ',
  3: 'VÀNG',
  4: 'CAM',
  5: 'XANH DƯƠNG',
};

// [turns = 1, turns = 3 (prime), turns = 2]
const TURN_TEXT: Record<string, [string, string, string]> = {
  R: ['Mặt phải đi lên', 'Mặt phải đi xuống', 'Mặt phải đi lên 2 lần'],
  L: ['Mặt trái đi xuống', 'Mặt trái đi lên', 'Mặt trái đi xuống 2 lần'],
  U: ['Mặt trên sang trái', 'Mặt trên sang phải', 'Mặt trên sang trái 2 lần'],
  D: ['Mặt dưới sang phải', 'Mặt dưới sang trái', 'Mặt dưới sang phải 2 lần'],
  F: ['Mặt trước xoay theo chiều kim đồng hồ', 'Mặt trước xoay ngược chiều kim đồng hồ', 'Mặt trước xoay 2 lần'],
};

// Tile labels on the dance card: the arrow icon above them shows the direction too.
const SHORT_TEXT: Record<string, [string, string]> = {
  R: ['Phải lên', 'Phải xuống'],
  L: ['Trái xuống', 'Trái lên'],
  U: ['Trên sang trái', 'Trên sang phải'],
  D: ['Dưới sang phải', 'Dưới sang trái'],
  F: ['Trước xuôi chiều', 'Trước ngược chiều'],
};

export function shortMove(move: Move): string {
  const row = SHORT_TEXT[move.axis];
  if (!row) throw new Error(`Không có nhãn cho nước ${move.axis}`);
  return move.turns === 2 ? `${row[0]} 2 lần` : row[move.turns === 1 ? 0 : 1];
}

const up = (s: CubeState) => COLOR_NAME_VI[s[CENTER.U] as Color];
const front = (s: CubeState) => COLOR_NAME_VI[s[CENTER.F] as Color];

export function orientationLabel(s: CubeState): string {
  return `Trên: ${up(s)} · Trước: ${front(s)}`;
}

export function holdInstruction(s: CubeState): string {
  return `Cầm khối: tâm ${up(s)} ở trên, ${front(s)} ở trước`;
}

function rotationText(move: Move, before: CubeState): string {
  const after = applyMove(before, move);
  if (move.axis === 'y') return `Xoay cả khối để tâm ${front(after)} hướng về phía con`;
  if (move.turns === 2) return `Lật ngược khối: tâm ${up(after)} ở trên, ${front(after)} ở trước`;
  return holdInstruction(after);
}

export function describeStep(step: Step, before: CubeState): { text: string; speech: string } {
  let text: string;
  if (step.kind === 'dance') {
    const name = DANCES[step.dance].name;
    text = step.repeat > 1 ? `Làm điệu ${name} ${step.repeat} lần` : `Làm điệu ${name}`;
  } else if (step.kind === 'rotate') {
    text = rotationText(step.move, before);
  } else {
    const row = TURN_TEXT[step.move.axis];
    if (!row) throw new Error(`Không có câu hướng dẫn cho nước ${step.move.axis}`);
    text = row[step.move.turns === 1 ? 0 : step.move.turns === 3 ? 1 : 2];
  }
  return { text, speech: text };
}
