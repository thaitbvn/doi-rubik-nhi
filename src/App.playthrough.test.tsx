// @vitest-environment jsdom
// A child plays the whole league: every lesson of every match, from an empty start to the seventh cup.
import { describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { CubeViewProps } from './cube3d/CubeView';
import App from './App';
import { loadProgress } from './app/progress';
import { speak } from './app/speech';
import { MATCHES } from './content/matches';
import { applyMoves, isSolved, shortMove, solvedState, type CubeState } from './engine';

const cube = vi.hoisted(() => ({ props: null as CubeViewProps | null }));
vi.mock('./cube3d/CubeView', () => ({
  default: (p: CubeViewProps) => {
    cube.props = p;
    return <div data-testid="cube" />;
  },
}));
vi.mock('./app/speech', () => ({ speak: vi.fn(), unlockSpeech: vi.fn(), stopSpeech: vi.fn() }));

const primary = () => document.querySelector<HTMLButtonElement>('.big-btn--primary');
const phase = () => screen.queryByTestId('phase')?.textContent;
const tiles = () => [...document.querySelectorAll<HTMLButtonElement>('.game-tile:not(:disabled)')];
const go = (hash: string) => act(async () => {
  window.location.hash = hash;
  window.dispatchEvent(new HashChangeEvent('hashchange'));
});

function playGames() {
  for (let guard = 0; guard < 200 && (phase() === 'Xếp đội hình' || phase() === 'Sút penalty'); guard++) {
    const done = primary();
    if (done) fireEvent.click(done);
    else if (phase() === 'Sút penalty') fireEvent.click(tiles().find(b => b.textContent === shortMove(cube.props!.moves![0]))!);
    else for (const t of tiles()) fireEvent.click(t);
  }
}

/** Follow the pictures with a real cube: it must always look like the one on screen. */
function playLesson(where: string) {
  let real: CubeState = solvedState();
  for (let guard = 0; guard < 600 && !document.querySelector('.done__title'); guard++) {
    if (phase() === 'Cầm khối') {
      // A new puzzle: the cube is solved, and the child holds it white up again.
      expect(isSolved(real), where).toBe(true);
      real = solvedState();
    }
    expect(cube.props!.state, where).toEqual(real);
    for (const m of cube.props!.moves ?? []) expect('RLUDFxyz', where).toContain(m.axis);
    if (cube.props!.moves) real = applyMoves(real, cube.props!.moves);
    // "Tự sút": open every hint and do it, then say "Con làm xong rồi".
    const hintButton = screen.queryByText('Gợi ý');
    if (hintButton) {
      fireEvent.click(hintButton);
      continue;
    }
    fireEvent.click(primary()!);
  }
  expect(document.querySelector('.done__title'), where).toBeTruthy();
  expect(isSolved(real), where).toBe(true);
}

describe('the whole league', () => {
  it('can be played from the first lesson to the seventh cup', async () => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.hash = '#/map';
    render(<App />);
    const total = MATCHES.reduce((n, m) => n + m.lessons.length, 0);
    for (let i = 0; i < total; i++) {
      await go('#/map');
      fireEvent.click(screen.getByText('Đá tiếp'));
      const hash = window.location.hash;
      await go(hash);
      playGames();
      playLesson(hash);
    }
    expect(loadProgress().matchesWon).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(Object.keys(loadProgress().lessons).length).toBe(total);
    await go('#/rewards');
    expect(screen.getByText('7 cúp · 7/11 cầu thủ')).toBeTruthy();
    for (const [said] of vi.mocked(speak).mock.calls) {
      for (const s of said.split(/[.!?:]\s+/)) expect(s.trim().split(/\s+/).length, said).toBeLessThanOrEqual(12);
      expect(said.replace('chữ L vàng', '')).not.toMatch(/(?<!\p{L})[RULDFB](?!\p{L})/u);
    }
  }, 60_000);
});
