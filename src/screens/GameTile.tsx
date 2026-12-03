import { shortMove, type Move } from '../engine';
import { IconMove } from '../ui/icons';

interface Props {
  move: Move;
  disabled?: boolean;
  glow?: boolean;
  onClick(): void;
}

/** A move the child can tap: arrow and name. */
export default function GameTile({ move, disabled, glow, onClick }: Props) {
  return (
    <button type="button" className={`game-tile${glow ? ' game-tile--glow' : ''}`} disabled={disabled} onClick={onClick}>
      <span className="game-tile__icon"><IconMove move={move} size={34} /></span>
      <span className="game-tile__label">{shortMove(move)}</span>
    </button>
  );
}
