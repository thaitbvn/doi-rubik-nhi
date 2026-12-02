import type { CubeState, Step } from '../engine';

export type WorkerFactory = () => Worker;

const defaultFactory: WorkerFactory = () =>
  new Worker(new URL('../workers/recovery.worker.ts', import.meta.url), { type: 'module' });

async function onMainThread(s: CubeState): Promise<Step[]> {
  const { planRecovery } = await import('../engine/recovery');
  return planRecovery(s);
}

/** Way back to a solved cube, computed in a worker; falls back to the main thread; rejects if both fail. */
export function requestRecovery(s: CubeState, makeWorker: WorkerFactory | null = defaultFactory, timeoutMs = 20_000): Promise<Step[]> {
  if (!makeWorker || typeof Worker === 'undefined' && makeWorker === defaultFactory) return onMainThread(s);
  return new Promise<Step[]>((resolve, reject) => {
    let settled = false;
    let worker: Worker | null = null;
    const fallback = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker?.terminate();
      onMainThread(s).then(resolve, reject);
    };
    const timer = setTimeout(fallback, timeoutMs);
    try {
      worker = makeWorker();
      worker.onmessage = (e: MessageEvent<{ steps?: Step[]; error?: string }>) => {
        if (settled) return;
        if (!e.data.steps) return fallback();
        settled = true;
        clearTimeout(timer);
        worker?.terminate();
        resolve(e.data.steps);
      };
      worker.onerror = fallback;
      worker.postMessage({ state: Array.from(s) });
    } catch {
      fallback();
    }
  });
}
