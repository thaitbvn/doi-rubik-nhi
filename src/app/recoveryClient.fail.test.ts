import { it, expect, vi } from 'vitest';
import { solvedState } from '../engine';
import { requestRecovery } from './recoveryClient';

vi.mock('../engine/recovery', () => ({
  planRecovery: () => {
    throw new Error('solver unavailable');
  },
}));

class FailingWorker {
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  postMessage() { setTimeout(() => this.onerror?.(new Event('error')), 0); }
  terminate() {}
}

it('rejects (never hangs) when the worker and the main-thread fallback both fail', async () => {
  await expect(requestRecovery(solvedState(), () => new FailingWorker() as unknown as Worker)).rejects.toThrow();
});
