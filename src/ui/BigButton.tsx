import type { ReactNode } from 'react';

interface Props {
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  onClick?(): void;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}

/** Kid-sized button: primary is sunny yellow with a pressed-shadow, secondary is outlined navy. */
export default function BigButton({ variant = 'primary', disabled, onClick, children, className = '', ariaLabel }: Props) {
  return (
    <button type="button" className={`big-btn big-btn--${variant} ${className}`} disabled={disabled} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </button>
  );
}
