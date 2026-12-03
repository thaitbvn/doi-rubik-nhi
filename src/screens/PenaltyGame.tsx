import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import CubeView from '../cube3d/CubeView';
import { penaltyDone, shoot, startPenalty } from '../app/games';
import { speak } from '../app/speech';
import { mulberry32, type DanceId } from '../engine';
import BigButton from '../ui/BigButton';
import { IconCheck, IconReplay } from '../ui/icons';
import PlayerLayout from '../ui/PlayerLayout';
import GameTile from './GameTile';

const SHOTS = 5;

interface Props {
  dances: readonly DanceId[];
  seed: number;
  header: ReactNode;
  onDone(): void;
}

/** "Sút penalty": watch the cube turn once, then pick the name of the move. */
export default function PenaltyGame({ dances, seed, header, onDone }: Props) {
  const [game, setGame] = useState(() => startPenalty(dances, SHOTS, mulberry32(seed)));
  const [playKey, setPlayKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const done = penaltyDone(game);
  const shot = game.shots[Math.min(game.current, SHOTS - 1)];
  const moves = useMemo(() => [shot.move], [shot]);

  const say = done ? 'Năm bàn thắng! Giờ con lấy khối thật nhé!'
    : game.missed !== null ? 'Bóng chạm cột! Nhìn lại rồi sút tiếp nhé!'
    : game.current ? 'Vào! Nhìn cú tiếp theo nhé!'
    : 'Nhìn khối xoay, rồi chọn đúng tên nhé!';
  // One shot per render; after that the turning cube keeps the tiles off.
  useEffect(() => {
    lock.current = false;
    speak(say);
  }, [game, say]);

  const tap = (i: number) => {
    if (lock.current) return;
    lock.current = true;
    const after = shoot(game, i);
    setGame(after);
    if (after.missed !== null) setPlayKey(k => k + 1);
  };

  return (
    <PlayerLayout
      header={header}
      say={say}
      onSpeak={() => speak(say)}
      cube={<CubeView state={shot.before} moves={moves} playKey={playKey} onBusyChange={setBusy} />}
      progress={
        <div className="progress-card">
          <div className="goal" role="img" aria-label={`${game.current} trên ${SHOTS} bàn`}>
            {game.shots.map((_, i) => <span key={i} className={`goal__ball${i < game.current ? ' goal__ball--in' : ''}`} />)}
          </div>
          {!done && (
            <div className="game-tiles game-tiles--shots">
              {shot.options.map((m, i) => <GameTile key={`${game.current}-${i}`} move={m} disabled={busy} onClick={() => tap(i)} />)}
            </div>
          )}
        </div>
      }
      actions={
        done ? (
          <BigButton onClick={onDone}><IconCheck size={40} />Lấy khối thật</BigButton>
        ) : (
          <BigButton variant="secondary" disabled={busy} onClick={() => setPlayKey(k => k + 1)}><IconReplay size={34} />Xem lại</BigButton>
        )
      }
    />
  );
}
