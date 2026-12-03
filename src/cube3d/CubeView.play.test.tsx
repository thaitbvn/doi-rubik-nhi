// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { DANCES, moveSticker, parseMoves, solvedState } from '../engine';
import CubeView from './CubeView';

const log = vi.hoisted(() => [] as string[]);
vi.mock('./CubeScene', () => ({
  CubeScene: class {
    setState() {}
    resize() {}
    dispose() {}
    setArrow(m: { axis: string; turns: number } | null) {
      log.push(`arrow ${m ? m.axis + m.turns : '-'}`);
    }
    setHighlight(list: number[]) {
      log.push(`glow ${list.join()}`);
    }
    play(m: { axis: string; turns: number }) {
      log.push(`play ${m.axis}${m.turns}`);
      return new Promise(r => setTimeout(r, 5));
    }
  },
}));

describe('CubeView playing a dance', () => {
  beforeEach(() => {
    log.length = 0;
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as never);
  });

  it('moves the arrow, the glow and the tile along with every move', async () => {
    const onMove = vi.fn();
    const state = solvedState();
    const moves = DANCES.thangMay.moves;
    render(<CubeView state={state} moves={moves} playKey={1} arrow={moves[0]} highlight={[8]} onMove={onMove} />);
    await waitFor(() => expect(onMove).toHaveBeenLastCalledWith(null), { timeout: 3000 });
    expect(onMove.mock.calls.map(c => c[0])).toEqual([0, 1, 2, 3, null]);
    const arrowAtPlay = log.flatMap((l, i) => (l.startsWith('play') ? [log.slice(0, i).reverse().find(x => x.startsWith('arrow'))] : []));
    expect(arrowAtPlay).toEqual(['arrow R1', 'arrow U1', 'arrow R3', 'arrow U3']);
    const end = moves.reduce((i, m) => moveSticker(i, m), 8);
    expect(log.filter(l => l.startsWith('glow')).pop()).toBe(`glow ${end}`);
    await waitFor(() => expect(log.filter(l => l.startsWith('arrow')).pop()).toBe('arrow -'));
  });

  it('keeps the arrow of a single move on screen', async () => {
    const onBusyChange = vi.fn();
    const moves = parseMoves('R');
    render(<CubeView state={solvedState()} moves={moves} playKey={1} arrow={moves[0]} onBusyChange={onBusyChange} />);
    await waitFor(() => expect(onBusyChange).toHaveBeenLastCalledWith(false), { timeout: 3000 });
    expect(log.filter(l => l.startsWith('arrow')).pop()).toBe('arrow R1');
  });
});
