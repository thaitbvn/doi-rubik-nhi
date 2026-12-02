// Gentle messages for the parent when the painted cube cannot be a real cube.
import type { ValidationError } from '../engine';

export const COLOR_WORD = ['trắng', 'đỏ', 'xanh lá', 'vàng', 'cam', 'xanh dương'];

export function validationMessage(error: ValidationError, colors: readonly number[]): string {
  switch (error) {
    case 'color-count': {
      const counts = [0, 0, 0, 0, 0, 0];
      colors.forEach(c => counts[c]++);
      const wrong = counts.flatMap((n, c) => (n === 9 ? [] : [`${COLOR_WORD[c]} đang có ${n} ô`]));
      return wrong.map((w, i) => `${i === 0 ? 'Màu' : 'màu'} ${w}`).join(', ') + '. Mỗi màu cần đúng 9 ô.';
    }
    case 'invalid-piece':
      return 'Có vài ô tô nhầm: các ô viền cam không thể nằm cạnh nhau trên khối thật.';
    case 'corner-twist':
      return 'Có một góc bị tô lệch màu. Bố mẹ xem lại các ô ở góc nhé.';
    case 'edge-flip':
      return 'Có một cạnh bị tô đảo màu. Bố mẹ xem lại các ô ở cạnh nhé.';
    case 'parity':
      return 'Có hai miếng bị tô đổi chỗ cho nhau. Bố mẹ xem lại từng mặt nhé.';
    case 'centers':
      return 'Tâm các mặt phải đúng màu khi cầm trắng trên, xanh lá trước.';
  }
}
