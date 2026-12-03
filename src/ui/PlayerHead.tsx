import { navigate } from '../app/router';
import { IconBack, IconStar } from './icons';

interface Props {
  title: string;
  sub: string;
  chip: string;
  /** Stars so far; left out in games, which give none. */
  stars?: number;
}

export default function PlayerHead({ title, sub, chip, stars }: Props) {
  return (
    <header className="player-head">
      <div className="player-head__left">
        <button type="button" className="round-btn" aria-label="Về bản đồ" onClick={() => navigate({ name: 'map' })}>
          <IconBack />
        </button>
        <div className="player-head__titles">
          <h1 className="player-head__title">{title}</h1>
          <span className="player-head__sub">{sub}</span>
        </div>
      </div>
      <div className="player-head__right">
        {stars !== undefined && (
          <div className="player-head__stars" role="img" aria-label={`${stars} trên 3 sao`}>
            {[0, 1, 2].map(i => <IconStar key={i} size={30} filled={i < stars} />)}
          </div>
        )}
        <span className="player-head__chip" data-testid="phase">{chip}</span>
      </div>
    </header>
  );
}
