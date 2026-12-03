import { useState } from 'react';
import { useProgress } from '../app/ProgressContext';
import { navigate } from '../app/router';
import { MATCHES } from '../content/matches';
import { PLAYERS, isPlayerOpen, newestPlayer, unlockHint, type Player } from '../content/players';
import { IconBack, IconCup } from '../ui/icons';
import PlayerBadge from '../ui/PlayerBadge';
import Tron from '../ui/Tron';
import './rewards.css';

export default function RewardsScreen() {
  const { progress } = useProgress();
  const newest = newestPlayer(progress);
  const [picked, setPicked] = useState<Player | null>(newest);
  const won = (id: number) => progress.matchesWon.includes(id);
  const open = PLAYERS.filter(p => isPlayerOpen(p, progress)).length;

  return (
    <main className="rewards">
      <header className="rewards__top">
        <button type="button" className="round-btn" aria-label="Về bản đồ" onClick={() => navigate({ name: 'map' })}>
          <IconBack />
        </button>
        <h1>Tủ cúp của con</h1>
        <span className="rewards__count">{`${progress.matchesWon.length} cúp · ${open}/${PLAYERS.length} cầu thủ`}</span>
      </header>

      <section className="shelf" aria-label="Cúp các trận">
        <ol>
          {MATCHES.map(m => (
            <li key={m.id} className={won(m.id) ? '' : 'shelf__empty'} aria-label={`Trận ${m.id}, ${m.name}: ${won(m.id) ? 'đã có cúp' : 'chưa có cúp'}`}>
              <IconCup size={64} fill={won(m.id) ? '#FFC531' : 'none'} stroke={won(m.id) ? '#FFC531' : '#FFFFFF'} />
              <span>{`${m.id} · ${m.name}`}</span>
            </li>
          ))}
        </ol>
        <div className="shelf__wood" aria-hidden="true" />
      </section>

      <div className="rewards__body">
        <section className="team" aria-label="Đội hình">
          <h2>Đội hình của con</h2>
          <div className="team__pitch">
            <div className="team__line team__line--edge" aria-hidden="true" />
            <div className="team__line team__line--box" aria-hidden="true" />
            <div className="team__line team__line--circle" aria-hidden="true" />
            {PLAYERS.map(p => {
              const style = { left: `${p.spot[0]}%`, top: `calc(${p.spot[1]}% + 6px)` };
              return isPlayerOpen(p, progress) ? (
                <button key={p.number} type="button" className="mate" style={style} aria-label={p.name} aria-pressed={p === picked} onClick={() => setPicked(p)}>
                  <PlayerBadge player={p} size={66} />
                  <span className="mate__name">{p.name}</span>
                </button>
              ) : (
                <div key={p.number} className="mate mate--closed" style={style}>
                  <span className="mate__ball" aria-hidden="true">?</span>
                  <span className="mate__hint">{unlockHint(p)}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card" aria-label="Thẻ cầu thủ">
          <h2>{picked && picked === newest ? 'Thẻ mới!' : 'Thẻ cầu thủ'}</h2>
          <article className="card__frame">
            <div className="card__face">
              {picked ? (
                <>
                  <PlayerBadge player={picked} size={170} card />
                  <span className="card__name">{picked.name}</span>
                  <span className="card__role">{`${picked.role} · Áo số ${picked.number}`}</span>
                </>
              ) : (
                <Tron size={150} />
              )}
            </div>
            <p>
              {picked && 'match' in picked.unlock ? `Con có thẻ này nhờ thắng Trận ${picked.unlock.match}!` : 'Thắng Trận 1 để có thẻ đầu tiên nhé!'}
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
