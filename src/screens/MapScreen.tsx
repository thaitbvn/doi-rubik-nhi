import { useState, type CSSProperties } from 'react';
import { useProgress } from '../app/ProgressContext';
import { isUnlocked, lessonKey, totalStars, type Progress } from '../app/progress';
import { navigate } from '../app/router';
import { DANCES } from '../engine';
import { MATCHES, lessonsInMatch, type MatchSpec } from '../content/matches';
import BigButton from '../ui/BigButton';
import { IconCup, IconGear, IconLock, IconPlay, IconStar } from '../ui/icons';
import Tron from '../ui/Tron';
import './map.css';

// Node centres on the 740×660 board from the approved design.
const SPOTS: [number, number][] = [[90, 560], [260, 480], [450, 540], [620, 430], [460, 320], [270, 250], [440, 130]];
const PATH = 'M90 560 C 160 540, 190 480, 260 480 S 390 560, 450 540 S 600 490, 620 430 S 540 330, 460 320 S 300 290, 270 250 S 340 140, 440 130 S 590 90, 650 110';

type NodeState = 'won' | 'now' | 'locked';
const STATE_WORD: Record<NodeState, string> = { won: 'đã thắng', now: 'đang đá', locked: 'chưa mở' };

/** The match to show in the side panel: first unwon playable match, else the last playable one. */
export function currentMatch(p: Progress): MatchSpec {
  const playable = MATCHES.filter(m => m.lessons.length > 0);
  return playable.find(m => !p.matchesWon.includes(m.id) && isUnlocked(p, m.id, 0, lessonsInMatch)) ?? playable[playable.length - 1];
}

/** Next lesson to play in a match: first unlocked lesson without stars, else the final again. */
export function nextLesson(p: Progress, m: MatchSpec): number {
  const i = m.lessons.findIndex((_, k) => isUnlocked(p, m.id, k, lessonsInMatch) && !p.lessons[lessonKey(m.id, k)]?.stars);
  return i >= 0 ? i : m.lessons.length - 1;
}

const pct = (x: number, total: number) => `${(x / total) * 100}%`;

export default function MapScreen() {
  const { progress } = useProgress();
  const current = currentMatch(progress);
  const [picked, setPicked] = useState<number | null>(null);
  const now = MATCHES.find(m => m.id === picked) ?? current;
  const stateOf = (m: MatchSpec): NodeState => {
    if (progress.matchesWon.includes(m.id)) return 'won';
    return m.id === current.id ? 'now' : 'locked';
  };
  const next = nextLesson(progress, now);
  const allWon = MATCHES.every(m => progress.matchesWon.includes(m.id));

  return (
    <main className="map pitch">
      <h1 className="sr-only">Giải đấu</h1>
      <header className="map__top">
        <div className="map__hello">
          <Tron size={72} />
          <span>Chào con!</span>
        </div>
        <div className="map__actions">
          <div className="pill map__total">
            <IconStar size={28} />
            <span>{`${totalStars(progress)} sao`}</span>
          </div>
          <button type="button" className="pill map__cups" onClick={() => navigate({ name: 'rewards' })}>
            <IconCup size={30} fill="#FFC531" stroke="#13294B" />
            Tủ cúp
          </button>
          <button type="button" className="round-btn map__home" aria-label="Góc bố mẹ" onClick={() => navigate({ name: 'parent' })}>
            <IconGear size={28} />
          </button>
        </div>
      </header>

      <div className="map__body">
        <div className="map__board">
          <svg className="map__path" viewBox="0 0 740 660" aria-hidden="true" preserveAspectRatio="none">
            <path d={PATH} fill="none" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="7" strokeLinecap="round" strokeDasharray="2 18" />
          </svg>
          {MATCHES.map((m, i) => {
            const st = stateOf(m);
            const [x, y] = SPOTS[i];
            const stars = m.lessons.reduce((n, _, k) => n + (progress.lessons[lessonKey(m.id, k)]?.stars ?? 0), 0);
            const style: CSSProperties = { left: pct(x, 740), top: pct(y - 44, 660) };
            const label = `Trận ${m.id}: ${m.name}, ${STATE_WORD[st]}`;
            return (
              <div key={m.id} className={`node node--${st}`} style={style}>
                {st === 'now' ? (
                  <button type="button" className="node__ball" aria-label={label} onClick={() => (now.id === m.id ? navigate({ name: 'lesson', match: m.id, lesson: next }) : setPicked(null))}>
                    {m.id}
                  </button>
                ) : st === 'won' ? (
                  <button type="button" className="node__ball" aria-label={label} onClick={() => setPicked(m.id)}>
                    <IconCup size={44} fill="#13294B" stroke="#13294B" />
                  </button>
                ) : (
                  <div className="node__ball" role="img" aria-label={label}>
                    <IconLock size={34} />
                  </div>
                )}
                {st === 'won' && stars > 0 && (
                  <div className="node__stars" aria-hidden="true">
                    {Array.from({ length: Math.min(3, Math.round(stars / m.lessons.length)) }, (_, k) => <IconStar key={k} size={22} />)}
                  </div>
                )}
                <span className="node__label">{`${m.id} · ${m.name}`}</span>
              </div>
            );
          })}
          <div className="node node--final" style={{ left: pct(650, 740), top: pct(6, 660) }}>
            <div className="node__ball" role="img" aria-label={`Trận đấu thật, ${allWon ? 'sắp có' : 'mở khi thắng đủ 7 trận'}`}>
              <IconCup size={60} fill="#FFC531" stroke="#FFC531" />
            </div>
            <span className="node__label">Trận đấu thật</span>
            <span className="node__soon">{allWon ? 'Sắp có' : 'Mở khi thắng đủ 7 trận'}</span>
          </div>
        </div>

        <section className="panel" aria-label="Trận đang đá">
          <div>
            <p className="panel__eyebrow">{progress.matchesWon.includes(now.id) ? 'Trận đã thắng · chơi lại' : 'Trận đang đá'}</p>
            <h2 className="panel__title">{`Trận ${now.id} · ${now.name}`}</h2>
            {now.dances.length > 0 && <p className="panel__dance">{`Điệu mới: ${now.dances.map(d => DANCES[d].name).join(', ')}`}</p>}
          </div>
          <ol className="panel__list">
            {now.lessons.map((l, k) => {
              const rec = progress.lessons[lessonKey(now.id, k)];
              const open = isUnlocked(progress, now.id, k, lessonsInMatch);
              const isNext = k === next && open;
              const meta = rec?.stars ? `${rec.stars} sao` : isNext ? 'Đang đá' : open ? '' : 'Chưa mở';
              return (
                <li key={k}>
                  <button
                    type="button"
                    className={`lesson-row${isNext ? ' lesson-row--now' : ''}`}
                    disabled={!open}
                    onClick={() => navigate({ name: 'lesson', match: now.id, lesson: k })}
                  >
                    {open ? <IconPlay size={30} /> : <IconLock size={30} />}
                    <span className="lesson-row__name">{l.title}</span>
                    <span className="lesson-row__meta">{meta}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <BigButton className="panel__go" onClick={() => navigate({ name: 'lesson', match: now.id, lesson: next })}>
            <IconPlay size={44} />
            Đá tiếp
          </BigButton>
        </section>
      </div>
    </main>
  );
}
