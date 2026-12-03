import { useEffect, useRef, useState } from 'react';
import { applyMove, type CubeState, type Move } from '../engine';
import type { CubeScene } from './CubeScene';

export interface CubeViewProps {
  state: CubeState;
  /** Moves to animate from `state` each time `playKey` changes (a dance is several moves). */
  moves?: Move[] | null;
  playKey?: number;
  speed?: 'normal' | 'fast';
  arrow?: Move | null;
  highlight?: number[];
  label?: string;
  onBusyChange?(busy: boolean): void;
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

export default function CubeView({ state, moves, playKey = 0, speed = 'normal', arrow = null, highlight, label, onBusyChange }: CubeViewProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<CubeScene | null>(null);
  const [ready, setReady] = useState(false);
  const busyCb = useRef(onBusyChange);
  busyCb.current = onBusyChange;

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

  useEffect(() => {
    scene.current?.setHighlight(highlight ?? []);
  }, [highlight, ready]);

  // Show `state`; when there are moves, demonstrate them after a short pause.
  useEffect(() => {
    const sc = scene.current;
    if (!sc) return;
    sc.setState(state);
    if (!moves?.length) return;
    let cancelled = false;
    busyCb.current?.(true);
    (async () => {
      await new Promise(r => setTimeout(r, LEAD_IN));
      let cur = state;
      for (const m of moves) {
        if (cancelled) return;
        await sc.play(m, DURATION[speed]);
        cur = applyMove(cur, m);
        if (!cancelled) sc.setState(cur);
      }
      if (!cancelled) busyCb.current?.(false);
    })();
    return () => {
      cancelled = true;
      busyCb.current?.(false);
    };
    // playKey restarts the demonstration on "Xem lại".
  }, [state, moves, playKey, speed, ready]);

  return (
    <div ref={wrap} style={{ position: 'absolute', inset: 0 }}>
      <canvas ref={canvas} role="img" aria-label={label ?? 'Khối Rubik'} style={{ width: '100%', height: '100%', display: 'block' }} />
      {arrow?.turns === 2 && <span className="cube-x2" aria-hidden="true">×2</span>}
    </div>
  );
}
