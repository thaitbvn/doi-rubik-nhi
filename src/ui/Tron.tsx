/** Tròn, the talking football who guides the child. */
export default function Tron({ size = 240 }: { size?: number }) {
  const id = `tron-ball-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 120 124" role="img" aria-label="Tròn, quả bóng dẫn đường">
      <defs>
        <clipPath id={id}>
          <circle cx="60" cy="62" r="50" />
        </clipPath>
      </defs>
      <ellipse cx="60" cy="117" rx="34" ry="5" fill="#13294B" opacity="0.18" />
      <circle cx="60" cy="62" r="50" fill="#FFFFFF" />
      <g clipPath={`url(#${id})`} fill="#13294B">
        <polygon points="60,16 71.4,24.3 67.1,37.7 52.9,37.7 48.6,24.3" />
        <polygon points="14,50 27.3,59.7 22.2,75.3 5.8,75.3 0.7,59.7" />
        <polygon points="106,50 119.3,59.7 114.2,75.3 97.8,75.3 92.7,59.7" />
        <polygon points="60,104 71.4,112.3 67.1,125.7 52.9,125.7 48.6,112.3" />
      </g>
      <g stroke="#13294B" strokeWidth="2" strokeLinecap="round" opacity="0.55">
        <line x1="48.6" y1="24.3" x2="34" y2="20" />
        <line x1="71.4" y1="24.3" x2="86" y2="20" />
        <line x1="27.3" y1="59.7" x2="34" y2="44" />
        <line x1="92.7" y1="59.7" x2="86" y2="44" />
        <line x1="22.2" y1="75.3" x2="32" y2="92" />
        <line x1="97.8" y1="75.3" x2="88" y2="92" />
      </g>
      <circle cx="60" cy="62" r="50" fill="none" stroke="#13294B" strokeWidth="4" />
      <ellipse cx="46" cy="60" rx="6.5" ry="8.5" fill="#13294B" />
      <ellipse cx="74" cy="60" rx="6.5" ry="8.5" fill="#13294B" />
      <circle cx="48.5" cy="56.5" r="2.4" fill="#FFFFFF" />
      <circle cx="76.5" cy="56.5" r="2.4" fill="#FFFFFF" />
      <circle cx="36" cy="75" r="6" fill="#FF8FA0" opacity="0.75" />
      <circle cx="84" cy="75" r="6" fill="#FF8FA0" opacity="0.75" />
      <path d="M49 76 Q60 87 71 76" fill="none" stroke="#13294B" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
