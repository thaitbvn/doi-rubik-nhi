import { it, expect, vi } from 'vitest';
import Cube from 'cubejs';

it('importing recovery does not initialise the two-phase solver', async () => {
  const spy = vi.spyOn(Cube, 'initSolver');
  await import('./recovery');
  expect(spy).not.toHaveBeenCalled();
  spy.mockRestore();
});
