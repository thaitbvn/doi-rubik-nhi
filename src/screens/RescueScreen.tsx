import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { applySteps, describeStep, expandSteps, holdInstruction, locateMistake, solvedState, validateFacelets, type Color, type CubeState, type Step } from '../engine';
import CubeView from '../cube3d/CubeView';
import { STICKER_HEX } from '../cube3d/palette';
import { orientToPainter } from '../app/orient';
import { requestRecovery } from '../app/recoveryClient';
import { loadTicket, saveTicket } from '../app/rescueTicket';
import { navigate } from '../app/router';
import { speak } from '../app/speech';
import { COLOR_WORD, validationMessage } from '../content/validationText';
import BigButton from '../ui/BigButton';
import { IconBack, IconCheck, IconReplay } from '../ui/icons';
import ParentGate from '../ui/ParentGate';
import PlayerLayout from '../ui/PlayerLayout';
import './rescue.css';

const FACES: { label: string; start: number; col: number; row: number }[] = [
  { label: 'TRÊN', start: 0, col: 2, row: 1 },
  { label: 'TRÁI', start: 36, col: 1, row: 2 },
  { label: 'TRƯỚC', start: 18, col: 2, row: 2 },
  { label: 'PHẢI', start: 9, col: 3, row: 2 },
  { label: 'SAU', start: 45, col: 4, row: 2 },
  { label: 'DƯỚI', start: 27, col: 2, row: 3 },
];
const PALETTE = [0, 1, 2, 3, 4, 5] as Color[];
const NAME = ['Trắng', 'Đỏ', 'Xanh lá', 'Vàng', 'Cam', 'Xanh dương'];
const CENTERS = new Set([4, 13, 22, 31, 40, 49]);

type Stage = { name: 'gate' } | { name: 'paint' } | { name: 'solving' } | { name: 'play'; start: CubeState; steps: Step[]; index: number };

export default function RescueScreen({ gateNumbers }: { gateNumbers?: [number, number] }) {
  const ticket = useMemo(() => loadTicket(), []);
  const [stage, setStage] = useState<Stage>({ name: 'gate' });
  // What the app expected the cube to look like: the pre-filled picture, and the reference for guessing mistakes.
  const reference = useMemo(() => orientToPainter(ticket ? Uint8Array.from(ticket.expected) : solvedState()), [ticket]);
  const [paint, setPaint] = useState<number[]>(() => Array.from(reference));
  const [selected, setSelected] = useState<Color>(1);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [suspects, setSuspects] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [playKey, setPlayKey] = useState(0);

  const preview = useMemo(() => Uint8Array.from(paint), [paint]);
  const counts = useMemo(() => {
    const c = [0, 0, 0, 0, 0, 0];
    paint.forEach(x => c[x]++);
    return c;
  }, [paint]);

  const back = () => {
    if (ticket?.match && ticket.lesson !== null) navigate({ name: 'lesson', match: ticket.match, lesson: ticket.lesson });
    else navigate({ name: 'map' });
  };
  const finish = () => {
    if (ticket && ticket.match !== null && ticket.lesson !== null) {
      saveTicket({ ...ticket, rescued: true });
      navigate({ name: 'lesson', match: ticket.match, lesson: ticket.lesson });
    } else navigate({ name: 'map' });
  };

  const check = (): CubeState | null => {
    const r = validateFacelets(paint as Color[]);
    if (r.ok) {
      setSuspects([]);
      setMessage({ text: 'Khối tô đúng rồi! Bấm "Xong, giải tiếp".', ok: true });
      return r.state;
    }
    const located = r.error === 'parity' || r.error === 'corner-twist' || r.error === 'edge-flip'
      ? locateMistake(paint as Color[], reference, r.error)
      : r.suspects;
    setSuspects(located);
    setMessage({ text: validationMessage(r.error, paint, located.length > 0), ok: false });
    return null;
  };
  const solve = async () => {
    const state = check();
    if (!state) return;
    setStage({ name: 'solving' });
    try {
      const steps = await requestRecovery(state);
      setStage({ name: 'play', start: state, steps, index: -1 });
    } catch {
      setStage({ name: 'paint' });
      setMessage({ text: 'Tròn chưa tính được. Bố mẹ bấm "Xong, giải tiếp" để thử lại nhé.', ok: false });
    }
  };

  const header = (
    <header className="player-head">
      <div className="player-head__left">
        <button type="button" className="round-btn" aria-label="Quay lại" onClick={back}>
          <IconBack />
        </button>
        <div className="player-head__titles">
          <h1 className="player-head__title">Cứu bóng</h1>
          <span className="player-head__sub">Bố mẹ tô màu cho giống khối thật, Tròn sẽ chỉ cách đưa về như mới.</span>
        </div>
      </div>
    </header>
  );

  if (stage.name === 'gate') {
    return (
      <div className="rescue rescue--gate">
        {header}
        <ParentGate numbers={gateNumbers} onPass={() => setStage({ name: 'paint' })} title="Cứu bóng dành cho bố mẹ" />
      </div>
    );
  }

  if (stage.name === 'play') return <RecoveryPlayer stage={stage} setStage={setStage} header={header} busy={busy} setBusy={setBusy} playKey={playKey} setPlayKey={setPlayKey} onDone={finish} />;

  return (
    <div className="rescue">
      {header}
      <main className="rescue__main">
        <section className="rescue__net-card">
          <p className="rescue__hold">Cầm khối: tâm TRẮNG ở trên, tâm XANH LÁ hướng về phía mình.</p>
          <p className="rescue__how">Tô mặt Trái, Phải, Sau: xoay cả khối, luôn giữ tâm trắng ở trên. Tô mặt Dưới: lật khối cho mặt dưới hướng về mình, tâm xanh lá ở phía trên.</p>
          <div className="rescue__net" role="group" aria-label="Khối trải phẳng">
            {FACES.map(f => (
              <div key={f.label} className="rescue__face" style={{ gridColumn: f.col, gridRow: f.row }}>
                <span className="rescue__face-label">{f.label}</span>
                <div className="rescue__cells">
                  {Array.from({ length: 9 }, (_, pos) => {
                    const idx = f.start + pos;
                    const color = paint[idx];
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`rescue__cell${suspects.includes(idx) ? ' rescue__cell--suspect' : ''}`}
                        disabled={CENTERS.has(idx)}
                        aria-label={`Mặt ${f.label.toLowerCase()}, ô ${pos + 1}, màu ${COLOR_WORD[color]}`}
                        style={{ background: STICKER_HEX[color as Color] }}
                        onClick={() => {
                          setPaint(p => p.map((c, i) => (i === idx ? selected : c)));
                          setSuspects([]);
                          setMessage(null);
                        }}
                      >
                        {CENTERS.has(idx) && <span className="rescue__lock" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
        <aside className="rescue__side">
          <section className="rescue__card" aria-label="Chọn màu">
            <h2 className="rescue__card-title">Chọn màu để tô</h2>
            <div className="rescue__palette">
              {PALETTE.map(c => (
                <button key={c} type="button" className={`rescue__swatch${selected === c ? ' rescue__swatch--on' : ''}`} aria-pressed={selected === c} onClick={() => setSelected(c)}>
                  <span className="rescue__swatch-color" style={{ background: STICKER_HEX[c] }} aria-hidden="true" />
                  <span className="rescue__swatch-name">{NAME[c]}</span>
                  <span className={`rescue__swatch-count${counts[c] === 9 ? '' : ' rescue__swatch-count--bad'}`}>{`${counts[c]}/9`}</span>
                </button>
              ))}
            </div>
          </section>
          <section className="rescue__card rescue__preview" aria-label="Xem trước">
            <div className="rescue__preview-cube">
              <CubeView state={preview} highlight={suspects} label="Khối bố mẹ vừa tô" />
            </div>
            <p className="rescue__preview-text">Hình này phải giống khối trong tay khi nhìn từ góc trên bên phải.</p>
          </section>
          {message && (
            <div role="status" className={`rescue__msg${message.ok ? ' rescue__msg--ok' : ''}`}>{message.text}</div>
          )}
          {stage.name === 'solving' && <div role="status" className="rescue__msg rescue__msg--ok">Tròn đang tính…</div>}
          <div className="rescue__actions">
            <button type="button" className="rescue__btn" onClick={check}>Kiểm tra</button>
            <button type="button" className="rescue__btn rescue__btn--go" disabled={stage.name === 'solving'} onClick={solve}>Xong, giải tiếp</button>
          </div>
        </aside>
      </main>
    </div>
  );
}

interface PlayerProps {
  stage: Extract<Stage, { name: 'play' }>;
  setStage(s: Stage): void;
  header: ReactNode;
  busy: boolean;
  setBusy(b: boolean): void;
  playKey: number;
  setPlayKey(f: (k: number) => number): void;
  onDone(): void;
}

/** Step-by-step playback of the recovery: index -1 is "hold the cube like this". */
function RecoveryPlayer({ stage, setStage, header, busy, setBusy, playKey, setPlayKey, onDone }: PlayerProps) {
  const { start, steps, index } = stage;
  const before = useMemo(() => applySteps(start, steps.slice(0, Math.max(0, index))), [start, steps, index]);
  const step = index >= 0 && index < steps.length ? steps[index] : null;
  const moves = useMemo(() => (step ? expandSteps([step]) : null), [step]);
  const finished = index >= steps.length;
  const say = steps.length === 0
    ? 'Khối đã như mới rồi!'
    : finished
      ? 'Xong rồi! Khối đã như mới.'
      : step
        ? describeStep(step, before).text
        : holdInstruction(start);

  useEffect(() => speak(say), [say, index]);
  useEffect(() => {
    if (moves) setPlayKey(k => k + 1);
  }, [moves, setPlayKey]);

  const done = steps.length === 0 || finished;
  return (
    <PlayerLayout
      header={header}
      holding={before}
      say={say}
      onSpeak={() => speak(say)}
      progress={
        steps.length > 0 && !finished ? (
          <div className="progress-card">
            <div className="progress-card__row">
              <span className="progress-card__phase">Về như mới</span>
              <span className="progress-card__count">{`Bước ${Math.max(0, index) + 1}/${steps.length}`}</span>
            </div>
          </div>
        ) : null
      }
      actions={
        done ? (
          <BigButton onClick={onDone}><IconCheck size={40} />Quay lại bài</BigButton>
        ) : (
          <>
            {step && (
              <BigButton variant="secondary" disabled={busy} onClick={() => setPlayKey(k => k + 1)}><IconReplay size={34} />Xem lại</BigButton>
            )}
            <BigButton disabled={busy} onClick={() => setStage({ ...stage, index: index + 1 })}><IconCheck size={40} />Con xong rồi</BigButton>
          </>
        )
      }
      cube={<CubeView state={finished ? applySteps(start, steps) : before} moves={finished ? null : moves} playKey={playKey} arrow={moves ? moves[0] : null} onBusyChange={setBusy} />}
    />
  );
}
