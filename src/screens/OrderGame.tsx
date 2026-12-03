import { useEffect, useMemo, useState, type ReactNode } from 'react';
import CubeView from '../cube3d/CubeView';
import { danceStart, orderDone, placeTile, startOrder, tileHint } from '../app/games';
import { speak } from '../app/speech';
import { DANCES, applyMoves, mulberry32, shortMove, type DanceId } from '../engine';
import BigButton from '../ui/BigButton';
import { IconCheck, IconMove, IconReplay } from '../ui/icons';
import PlayerLayout from '../ui/PlayerLayout';
import GameTile from './GameTile';

interface Props {
  dance: DanceId;
  seed: number;
  header: ReactNode;
  onDone(): void;
}

/** "Xếp đội hình": watch the dance, then put its moves in order; the cube does each one. */
export default function OrderGame({ dance, seed, header, onDone }: Props) {
  const { name, moves: all } = DANCES[dance];
  const [game, setGame] = useState(() => startOrder(dance, mulberry32(seed)));
  const [demo, setDemo] = useState(true);
  const [playKey, setPlayKey] = useState(0);
  const { placed } = game;
  const done = orderDone(game);
  const hint = tileHint(game);
  const state = useMemo(() => applyMoves(danceStart(), demo ? [] : placed.slice(0, -1)), [demo, placed]);
  const moves = useMemo(() => (demo ? all : placed.slice(-1)), [demo, placed, all]);

  const say = done ? `Đúng điệu ${name} rồi! Con giỏi lắm!`
    : hint !== null ? 'Con nhìn ô đang sáng nhé!'
    : game.wrong !== null ? 'Nước này chưa tới lượt, con thử nước khác nhé!'
    : placed.length ? `${shortMove(placed[placed.length - 1])}! Tiếp theo là gì?`
    : `Đặt khối xuống nhé! Xem điệu ${name} rồi xếp lại.`;
  useEffect(() => speak(say), [say, game]);

  const tap = (i: number) => {
    const after = placeTile(game, i);
    setGame(after);
    if (after.placed !== placed) setDemo(false);
  };
  const watch = () => {
    setDemo(true);
    setPlayKey(k => k + 1);
  };

  return (
    <PlayerLayout
      header={header}
      say={say}
      onSpeak={() => speak(say)}
      cube={<CubeView state={state} moves={moves} playKey={playKey} />}
      progress={
        <div className="progress-card">
          <div className="progress-card__row">
            <h2 className="progress-card__phase">{`Điệu ${name}`}</h2>
            <span className="progress-card__count">{`${placed.length}/${all.length} nước`}</span>
          </div>
          <ol className="game-slots">
            {all.map((_, i) => (
              <li key={i} className={`game-slot${i < placed.length ? ' game-slot--on' : i === placed.length ? ' game-slot--next' : ''}`}>
                {i < placed.length ? <IconMove move={placed[i]} size={30} /> : i + 1}
              </li>
            ))}
          </ol>
          {!done && (
            <div className="game-tiles">
              {game.pool.map((t, i) => <GameTile key={i} move={t.move} disabled={t.used} glow={i === hint} onClick={() => tap(i)} />)}
            </div>
          )}
        </div>
      }
      actions={
        <>
          <BigButton variant="secondary" onClick={watch}><IconReplay size={34} />Xem điệu</BigButton>
          {done && <BigButton onClick={onDone}><IconCheck size={40} />Chơi tiếp</BigButton>}
        </>
      }
    />
  );
}
