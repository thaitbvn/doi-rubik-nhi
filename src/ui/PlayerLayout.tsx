import type { ReactNode } from 'react';
import { CENTER, COLOR_NAME_VI, type Color, type CubeState } from '../engine';
import { STICKER_HEX } from '../cube3d/palette';
import { IconSpeaker } from './icons';
import Tron from './Tron';
import './player.css';

interface Props {
  header: ReactNode;
  cube: ReactNode;
  /** How to hold the real cube; left out in screen-only games. */
  holding?: CubeState;
  say: string;
  onSpeak(): void;
  progress?: ReactNode;
  actions: ReactNode;
  footnote?: string;
  /** Small line under the cube, e.g. what the blinking piece is. */
  caption?: string;
}

function Chip({ label, color }: { label: string; color: Color }) {
  return (
    <span className="hold-chip">
      <span className="hold-chip__swatch" style={{ background: STICKER_HEX[color] }} aria-hidden="true" />
      {`${label}: ${COLOR_NAME_VI[color]}`}
    </span>
  );
}

/** Shared lesson/recovery layout: cube on the left, Tròn and the big buttons on the right. */
export default function PlayerLayout({ header, cube, holding, say, onSpeak, progress, actions, footnote, caption }: Props) {
  return (
    <div className="player">
      {header}
      <main className="player__main">
        <section className="player__stage" aria-label="Khối Rubik">
          {holding && (
            <div className="player__hold">
              <span className="player__hold-label">Cầm khối:</span>
              <Chip label="Trên" color={holding[CENTER.U] as Color} />
              <Chip label="Trước" color={holding[CENTER.F] as Color} />
            </div>
          )}
          <div className="player__cube">{cube}</div>
          {caption && <p className="player__caption">{caption}</p>}
        </section>
        <section className="player__side" aria-label="Hướng dẫn">
          <div className="player__talk">
            <Tron size={112} />
            <div className="bubble player__bubble">
              <p data-testid="say" aria-live="polite">{say}</p>
              <button type="button" className="player__speak" aria-label="Nghe lại" onClick={onSpeak}>
                <IconSpeaker size={32} />
              </button>
            </div>
          </div>
          {progress}
          <div className="player__actions">{actions}</div>
          {footnote && <p className="player__foot">{footnote}</p>}
        </section>
      </main>
    </div>
  );
}
