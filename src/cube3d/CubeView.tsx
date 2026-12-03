import { useEffect, useRef, useState } from 'react';
import { applyMove, moveSticker, type CubeState, type Move } from '../engine';
import type { CubeScene } from './CubeScene';

export interface CubeViewProps {
  state: CubeState;
  /** Moves to animate from `state` each time `playKey` changes (a dance is several moves). */
  moves?: Move[] | null;
  playKey?: number;
  speed?: 'normal' | 'fast';
  arrow?: Move | null;
  /** Stickers to ring in `state`; the rings follow the pieces as they turn. */
  highlight?: number[];
  label?: string;
  onBusyChange?(busy: boolean): void;
  /** While several moves play: which one is turning now, then null. */
  onMove?(index: number | null): void;
}

const DURATION = { normal: 600, fast: 250 };
const LEAD_IN = 400;

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function CubeView({ state, moves, playKey = 0, speed = 'normal', arrow = null, highlight, label, onBusyChange, onMove }: CubeViewProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<CubeScene | null>(null);
  const [ready, setReady] = useState(false);
  const [turning, setTurning] = useState<Move | null>(null);
  const busyCb = useRef(onBusyChange);
  busyCb.current = onBusyChange;
  const moveCb = useRef(onMove);
  moveCb.current = onMove;
  const glowKey = (highlight ?? []).join();

  // Create the scene once (skipped where WebGL is missing, e.g. tests).
  useEffect(() => {
    if (!canvas.current || !webglAvailable()) return;
    let disposed = false;
    let observer: ResizeObserver | undefined;
    import('./CubeScene').then(({ CubeScene }) => {
      if (disposed || !canvas.current || !wrap.current) return;
      const sc = new CubeScene(canvas.current);
      scene.current = sc;
      const fit = () => sc.resize(wrap.current!.clientWidth, wrap.current!.clientHeight);
      fit();
      observer = new ResizeObserver(fit);
      observer.observe(wrap.current);
      setReady(true);
    });
    return () => {
      disposed = true;
      observer?.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.setArrow(arrow);
  }, [arrow, ready]);

  // Show `state`; when there are moves, demonstrate them after a short pause.
  useEffect(() => {
    const sc = scene.current;
    if (!sc) return;
    let glow = glowKey ? glowKey.split(',').map(Number) : [];
    sc.setState(state);
    sc.setHighlight(glow);
    if (!moves?.length) return;
    const many = moves.length > 1;
    let cancelled = false;
    busyCb.current?.(true);
    const point = (i: number) => {
      sc.setArrow(moves[i]);
      setTurning(moves[i]);
      moveCb.current?.(i);
    };
    (async () => {
      if (many) point(0);
      await new Promise(r => setTimeout(r, LEAD_IN));
      let cur = state;
      for (const [i, m] of moves.entries()) {
        if (cancelled) return;
        if (many && i > 0) point(i);
        await sc.play(m, DURATION[speed]);
        cur = applyMove(cur, m);
        glow = glow.map(s => moveSticker(s, m));
        if (cancelled) return;
        sc.setState(cur);
        sc.setHighlight(glow);
      }
      if (many) {
        sc.setArrow(null);
        setTurning(null);
        moveCb.current?.(null);
      }
      busyCb.current?.(false);
    })();
    return () => {
      cancelled = true;
      if (many) {
        setTurning(null);
        moveCb.current?.(null);
      }
      busyCb.current?.(false);
    };
    // playKey restarts the demonstration on "Xem lại".
  }, [state, moves, playKey, speed, ready, glowKey]);

  const shown = moves && moves.length > 1 ? turning : arrow;
  return (
    <div ref={wrap} style={{ position: 'absolute', inset: 0 }}>
      <canvas ref={canvas} role="img" aria-label={label ?? 'Khối Rubik'} style={{ width: '100%', height: '100%', display: 'block' }} />
      {shown?.turns === 2 && <span className="cube-x2" aria-hidden="true">×2</span>}
    </div>
  );
}
