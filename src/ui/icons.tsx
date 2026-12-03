// Inline stroke icons (no emoji), drawn on a 24×24 grid.
import type { SVGProps } from 'react';
import type { Move } from '../engine';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size: number, rest: SVGProps<SVGSVGElement>) => ({ width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true, ...rest });

export const IconCup = ({ size = 28, fill = '#FFC531', stroke = '#13294B', ...r }: P) => (
  <svg {...base(size, r)} fill={fill} stroke={stroke} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
    <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 21h8" fill="none" />
  </svg>
);
export const IconStar = ({ size = 28, filled = true, ...r }: P & { filled?: boolean }) => (
  <svg {...base(size, r)}>
    <path
      d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4-4.7-4.4 6.4-.8z"
      fill={filled ? '#FFC531' : 'none'}
      stroke={filled ? '#FFC531' : 'currentColor'}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </svg>
);
export const IconLock = ({ size = 28, ...r }: P) => (
  <svg {...base(size, r)} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
);
export const IconGear = ({ size = 28, ...r }: P) => (
  <svg {...base(size, r)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
    <circle cx="12" cy="12" r="3" />
    <circle cx="12" cy="12" r="7" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
  </svg>
);
export const IconPlay = ({ size = 40, ...r }: P) => (
  <svg {...base(size, r)}>
    <circle cx="12" cy="12" r="11" fill="#13294B" />
    <path d="M10 7.5l6 4.5-6 4.5z" fill="#FFC531" />
  </svg>
);
export const IconCheck = ({ size = 40, ...r }: P) => (
  <svg {...base(size, r)}>
    <circle cx="12" cy="12" r="11" fill="#13294B" />
    <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#FFC531" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const IconBack = ({ size = 30, ...r }: P) => (
  <svg {...base(size, r)} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const IconReplay = ({ size = 34, ...r }: P) => (
  <svg {...base(size, r)} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4v6h6" />
    <path d="M5.5 15a7.5 7.5 0 1 0 1.8-7.8L4 10" />
  </svg>
);
export const IconSpeaker = ({ size = 32, ...r }: P) => (
  <svg {...base(size, r)} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </svg>
);
export const IconBulb = ({ size = 32, ...r }: P) => (
  <svg {...base(size, r)} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
  </svg>
);
export const IconDone = ({ size = 30, ...r }: P) => (
  <svg {...base(size, r)} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
);

const ARROWS = {
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  left: 'M19 12H5M11 6l-6 6 6 6',
  right: 'M5 12h14M13 6l6 6-6 6',
  cw: 'M20 4v6h-6M18.5 15a7.5 7.5 0 1 1-1.8-7.8L20 10',
  ccw: 'M4 4v6h6M5.5 15a7.5 7.5 0 1 0 1.8-7.8L4 10',
};
// [clockwise, counter-clockwise] as the child sees the layer move.
const MOVE_ARROW: Record<string, [keyof typeof ARROWS, keyof typeof ARROWS]> = {
  R: ['up', 'down'],
  L: ['down', 'up'],
  U: ['left', 'right'],
  D: ['right', 'left'],
  F: ['cw', 'ccw'],
};
export const IconMove = ({ move, size = 30, ...r }: P & { move: Move }) => (
  <svg {...base(size, r)} fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={ARROWS[MOVE_ARROW[move.axis][move.turns === 3 ? 1 : 0]]} />
  </svg>
);
