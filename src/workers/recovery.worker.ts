/// <reference lib="webworker" />
import { planRecovery } from '../engine/recovery';

self.onmessage = (e: MessageEvent<{ state: number[] }>) => {
  try {
    const steps = planRecovery(Uint8Array.from(e.data.state));
    self.postMessage({ steps });
  } catch (err) {
    self.postMessage({ error: String(err) });
  }
};
