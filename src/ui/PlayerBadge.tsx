import type { Player } from '../content/players';

interface Props {
  player: Player;
  size: number;
  /** The big card version: shirt number, and read out by screen readers. */
  card?: boolean;
}

export default function PlayerBadge({ player, size, card }: Props) {
  const { jersey, fur, ears, earColor, muzzle } = player.look;
  const a11y = card ? { role: 'img', 'aria-label': `${player.name} mặc áo số ${player.number}` } : { 'aria-hidden': true };
  return (
    <svg width={size} height={size} viewBox="0 0 66 66" {...a11y}>
      <circle cx="33" cy="33" r="31" fill={jersey} stroke="#FFFFFF" strokeWidth={card ? 0 : 3} />
      <path d={ears} fill={earColor ?? fur} />
      <circle cx="33" cy="34" r="17" fill={fur} />
      {muzzle && <ellipse cx="33" cy="39" rx="9" ry="6.5" fill={muzzle} />}
      <circle cx="27" cy="32" r="2.6" fill="#13294B" />
      <circle cx="39" cy="32" r="2.6" fill="#13294B" />
      <path d="M28.5 40 Q33 44 37.5 40" fill="none" stroke="#13294B" strokeWidth="2.4" strokeLinecap="round" />
      {card && (
        <text x="33" y="62" textAnchor="middle" fontFamily="Baloo 2, Nunito, sans-serif" fontWeight="800" fontSize="9" fill="#FFFFFF">
          {player.number}
        </text>
      )}
    </svg>
  );
}
