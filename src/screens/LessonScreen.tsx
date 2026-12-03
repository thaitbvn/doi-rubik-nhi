import { useEffect, useMemo, useRef, useState } from 'react';
import { expandSteps } from '../engine';
import CubeView from '../cube3d/CubeView';
import { useProgress } from '../app/ProgressContext';
import { isUnlocked, playsOf } from '../app/progress';
import { clearTicket, loadTicket, saveTicket } from '../app/rescueTicket';
import { navigate } from '../app/router';
import { answer, expectedState, hint, next, resumeAfterRescue, starsOf, startSession, view, type Session } from '../app/session';
import { speak } from '../app/speech';
import { MATCHES, lessonsInMatch } from '../content/matches';
import BigButton from '../ui/BigButton';
import DanceCard from '../ui/DanceCard';
import { IconBack, IconBulb, IconCheck, IconReplay, IconStar } from '../ui/icons';
import PlayerLayout from '../ui/PlayerLayout';

interface Props {
  match: number;
  lesson: number;
}

const FOCUS_CAPTION: Record<number, string> = {
  3: 'Góc nhấp nháy là góc cần đưa về chỗ',
  4: 'Cạnh nhấp nháy là cạnh cần đưa về chỗ',
  7: 'Góc nhấp nháy là góc cần vặn',
};

function initialSession(match: number, lesson: number, plays: number): Session | null {
  const m = MATCHES.find(x => x.id === match);
  const spec = m?.lessons[lesson];
  if (!m || !spec) return null;
  const fresh = startSession(m, spec, plays);
  const t = loadTicket();
  if (t?.rescued && t.match === match && t.lesson === lesson) {
    clearTicket();
    const restored = startSession(m, spec, t.plays);
    return resumeAfterRescue({ ...restored, round: Math.min(t.round, restored.rounds.length - 1), hintsUsed: t.hintsUsed, misses: t.misses, phase: 'rescue' });
  }
  return fresh;
}

export default function LessonScreen({ match, lesson }: Props) {
  const { progress, finishLesson } = useProgress();
  const plays = playsOf(progress, match, lesson);
  const [session, setSession] = useState<Session | null>(() => initialSession(match, lesson, plays));
  const [busy, setBusy] = useState(false);
  const [playKey, setPlayKey] = useState(0);
  const [playing, setPlaying] = useState<number | null>(null);
  const lock = useRef(false);
  const saved = useRef(false);

  const v = session ? view(session) : null;
  const moves = useMemo(() => (v?.step && v.showStep ? expandSteps([v.step]) : null), [v?.step, v?.showStep]);

  // One action per render: guards double taps that land before the cube reports "busy".
  useEffect(() => {
    lock.current = false;
  }, [session]);
  useEffect(() => {
    if (v) speak(v.speech);
  }, [v?.speech, session?.phase, session?.index, session?.revealed, session?.round, session?.noted]);
  useEffect(() => {
    if (moves) setPlayKey(k => k + 1);
  }, [moves]);
  useEffect(() => {
    if (session?.phase === 'done' && !saved.current) {
      saved.current = true;
      finishLesson(match, lesson, starsOf(session), session.spec.kind === 'final');
    }
  }, [session, match, lesson, finishLesson]);

  const m = MATCHES.find(x => x.id === match);
  if (!session || !v || !m) {
    return (
      <main className="player" style={{ padding: 40, gap: 24 }}>
        <p style={{ fontSize: 32, fontWeight: 800 }}>Bài này chưa có.</p>
        <BigButton onClick={() => navigate({ name: 'map' })}>Về bản đồ</BigButton>
      </main>
    );
  }

  const act = (f: (s: Session) => Session) => {
    if (lock.current) return;
    lock.current = true;
    setSession(s => (s ? f(s) : s));
  };
  const callParents = () => {
    saveTicket({
      match, lesson, plays, round: session.round, hintsUsed: session.hintsUsed, misses: session.misses,
      expected: Array.from(expectedState(session)),
    });
    navigate({ name: 'rescue' });
  };
  const nextLessonIndex = lesson + 1 < lessonsInMatch(match) ? lesson + 1 : null;
  const goNext = () => {
    if (nextLessonIndex !== null && isUnlocked(progress, match, nextLessonIndex, lessonsInMatch)) {
      navigate({ name: 'lesson', match, lesson: nextLessonIndex });
    } else navigate({ name: 'map' });
  };

  const stepping = v.showStep && !!v.step;
  const stars = starsOf(session);
  let actions;
  switch (v.phase) {
    case 'hold':
      actions = (
        <>
          <BigButton variant="secondary" onClick={() => act(s => answer(s, false))}>Khối đang bị rối</BigButton>
          <BigButton disabled={busy} onClick={() => act(s => answer(s, true))}><IconCheck size={40} />Con xong rồi</BigButton>
        </>
      );
      break;
    case 'goal':
    case 'check':
      actions = (
        <>
          <BigButton variant="secondary" onClick={() => act(s => answer(s, false))}>{v.phase === 'goal' ? 'Chưa' : 'Không giống'}</BigButton>
          <BigButton onClick={() => act(s => answer(s, true))}><IconCheck size={40} />Có rồi!</BigButton>
        </>
      );
      break;
    case 'rescue':
      actions = <BigButton onClick={callParents}>Gọi bố mẹ</BigButton>;
      break;
    case 'done':
      actions = (
        <>
          <BigButton variant="secondary" onClick={() => navigate({ name: 'map' })}>Về bản đồ</BigButton>
          <BigButton onClick={goNext}>{nextLessonIndex !== null ? 'Bài tiếp' : 'Về bản đồ'}</BigButton>
        </>
      );
      break;
    default:
      actions = (
        <>
          {v.canHint && (
            <BigButton variant="secondary" onClick={() => act(hint)}><IconBulb size={32} />Gợi ý</BigButton>
          )}
          {stepping && (
            <BigButton variant="secondary" disabled={busy} onClick={() => setPlayKey(k => k + 1)}><IconReplay size={34} />Xem lại</BigButton>
          )}
          <BigButton disabled={busy} onClick={() => act(next)}>
            <IconCheck size={40} />
            {v.note ? 'Con hiểu rồi' : session.spec.kind === 'self' && v.phase === 'solve' ? 'Con làm xong rồi' : 'Con xong rồi'}
          </BigButton>
        </>
      );
  }

  const header = (
    <header className="player-head">
      <div className="player-head__left">
        <button type="button" className="round-btn" aria-label="Về bản đồ" onClick={() => navigate({ name: 'map' })}>
          <IconBack />
        </button>
        <div className="player-head__titles">
          <h1 className="player-head__title">{`Trận ${m.id} · ${m.name}`}</h1>
          <span className="player-head__sub">
            {`Bài ${lesson + 1} · ${session.spec.title}`}
            {v.rounds > 1 ? ` · Đề ${v.round + 1}/${v.rounds}` : ''}
          </span>
        </div>
      </div>
      <div className="player-head__right">
        <div className="player-head__stars" role="img" aria-label={`${stars} trên 3 sao`}>
          {[0, 1, 2].map(i => <IconStar key={i} size={30} filled={i < stars} />)}
        </div>
        <span className="player-head__chip" data-testid="phase">{v.label}</span>
      </div>
    </header>
  );

  const isSelfSolve = session.spec.kind === 'self' && v.phase === 'solve';
  const progressCard =
    v.phase === 'done' ? (
      <div className="progress-card done">
        <div className="done__stars" aria-label={`${stars} sao`} role="img">
          {[0, 1, 2].map(i => <IconStar key={i} size={52} filled={i < stars} />)}
        </div>
        <p className="done__title">{session.spec.kind === 'final' ? 'Thắng trận!' : 'Xong bài!'}</p>
      </div>
    ) : v.dance ? (
      <DanceCard
        dance={v.dance.id}
        rep={v.dance.rep}
        repeat={v.dance.repeat}
        index={v.dance.index}
        playing={playing}
        progress={v.count ? (v.index + (isSelfSolve ? 0 : 1)) / v.count : undefined}
      />
    ) : v.intro ? (
      <p className="intro-card">{v.intro}</p>
    ) : v.count > 0 && !v.note ? (
      <div className="progress-card">
        <div className="progress-card__row">
          <span className="progress-card__phase">{v.label}</span>
          <span className="progress-card__count">{`Bước ${Math.max(1, v.index + (isSelfSolve ? 0 : 1))}/${v.count}`}</span>
        </div>
        <div className="progress-card__bar" aria-hidden="true">
          <div className="progress-card__fill" style={{ width: `${((v.index + 1) / v.count) * 100}%` }} />
        </div>
      </div>
    ) : null;

  return (
    <PlayerLayout
      header={header}
      holding={v.before}
      say={v.say}
      onSpeak={() => speak(v.speech)}
      progress={progressCard}
      actions={actions}
      caption={v.focus.length ? FOCUS_CAPTION[match] : undefined}
      footnote={stepping ? 'Con xoay khối thật xong thì bấm nút vàng.' : undefined}
      cube={
        <CubeView
          state={v.before}
          moves={moves}
          playKey={playKey}
          speed={v.phase === 'setup' || v.phase === 'cleanup' ? 'fast' : 'normal'}
          arrow={moves ? moves[0] : null}
          highlight={v.focus}
          onBusyChange={setBusy}
          onMove={setPlaying}
        />
      }
    />
  );
}
