import { describe, it, expect } from 'vitest';
import { FACES, applyMoves, applySteps, isSolved, mulberry32, randomMoves, solvedState, turnSteps } from '../engine';
import { requestRecovery } from './recoveryClient';

class FailingWorker {
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  postMessage() { setTimeout(() => this.onerror?.(new Event('error')), 0); }
  terminate() {}
}
class ReplyWorker {
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  postMessage() { setTimeout(() => this.onmessage?.({ data: { steps: turnSteps("U'") } } as MessageEvent), 0); }
  terminate() {}
}

describe('requestRecovery', () => {
  it('falls back to the main thread when the worker fails', async () => {
    const s = applyMoves(solvedState(), randomMoves(mulberry32(3), 20, { faces: FACES }));
    const steps = await requestRecovery(s, () => new FailingWorker() as unknown as Worker);
    expect(isSolved(applySteps(s, steps))).toBe(true);
  }, 30_000);
  it('uses the worker answer when it arrives', async () => {
    const steps = await requestRecovery(solvedState(), () => new ReplyWorker() as unknown as Worker);
    expect(steps).toEqual(turnSteps("U'"));
  });
});
