import type { Color } from '../engine';

/** Sticker colours measured from a photo of the child's own cube (see spec §7). */
export const STICKER_HEX: Record<Color, string> = {
  0: '#F4F4F1', // trắng
  1: '#E90100', // đỏ
  2: '#00BF29', // xanh lá
  3: '#ECF900', // vàng
  4: '#FF7504', // cam
  5: '#0064FF', // xanh dương
};

export const CUBE_BODY_HEX = '#1B2030';
export const HIGHLIGHT_HEX = '#FFC531';
// Navy with a white edge: readable on every sticker colour, white included.
export const ARROW_HEX = '#13294B';
export const ARROW_EDGE_HEX = '#FFFFFF';
