// Gentle messages for the parent when the painted cube cannot be a real cube.
import type { ValidationError } from '../engine';

export const COLOR_WORD = ['trắng', 'đỏ', 'xanh lá', 'vàng', 'cam', 'xanh dương'];

/** `located`: the likely wrong squares are outlined in orange on the net. */
export function validationMessage(error: ValidationError, colors: readonly number[], located = false): string {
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
      return located
        ? 'Có một góc bị tô lệch màu, nhiều khả năng là góc có viền cam. Bố mẹ so góc đó với khối thật nhé.'
        : 'Có một góc bị tô lệch màu. Bố mẹ xem lại các ô ở góc nhé.';
    case 'edge-flip':
      return located
        ? 'Có một cạnh bị tô đảo màu, nhiều khả năng là cạnh có viền cam. Bố mẹ so cạnh đó với khối thật nhé.'
        : 'Có một cạnh bị tô đảo màu. Bố mẹ xem lại các ô ở cạnh nhé.';
    case 'parity':
      return located
        ? 'Có hai miếng bị tô đổi chỗ cho nhau, nhiều khả năng ở các ô viền cam. Bố mẹ so các ô đó với khối thật nhé.'
        : 'Có hai miếng bị tô đổi chỗ cho nhau. Bố mẹ xem lại từng mặt, nhất là mặt Sau và mặt Dưới nhé.';
    case 'centers':
      return 'Tâm các mặt phải đúng màu khi cầm trắng trên, xanh lá trước.';
  }
}
