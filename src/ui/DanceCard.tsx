import { DANCES, shortMove, type DanceId } from '../engine';
import { IconDone, IconMove } from './icons';
import './dance.css';

interface Props {
  dance: DanceId;
  rep?: number;
  repeat?: number;
  /** Move being done by the child, one at a time; null when the whole dance is one step. */
  index: number | null;
  /** Move the cube is showing right now while it plays the whole dance. */
  playing?: number | null;
  /** Progress through the lesson, 0–1. */
  progress?: number;
}

/** A dance as a named group with its moves (approved lesson artboard). */
export default function DanceCard({ dance, rep = 1, repeat = 1, index, playing = null, progress }: Props) {
  const { name, moves } = DANCES[dance];
  const current = index ?? playing;
  const round = repeat > 1 ? `Lần ${rep}/${repeat}` : '';
  const move = index === null ? (round ? '' : `${moves.length} nước`) : `Nước ${index + 1}/${moves.length}`;
  return (
    <div className={`progress-card dance-card dance-card--${moves.length > 4 ? 'long' : 'short'}`}>
      <div className="progress-card__row">
        <h2 className="progress-card__phase">{`Điệu ${name}`}</h2>
        <span className="progress-card__count">{[round, move].filter(Boolean).join(' · ')}</span>
      </div>
      <ol className="dance-card__moves">
        {moves.map((m, i) => {
          const state = i === current ? 'now' : index !== null && i < index ? 'done' : 'later';
          return (
            <li key={i} className={`dance-tile dance-tile--${state}`} aria-current={state === 'now' ? 'step' : undefined}>
              <span className="dance-tile__icon">{state === 'done' ? <IconDone size={30} /> : <IconMove move={m} size={30} />}</span>
              <span className="dance-tile__label">{shortMove(m)}</span>
            </li>
          );
        })}
      </ol>
      {progress !== undefined && (
        <div className="progress-card__bar" aria-hidden="true">
          <div className="progress-card__fill" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
    </div>
  );
}
