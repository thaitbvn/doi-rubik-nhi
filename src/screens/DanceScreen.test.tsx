// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { CubeViewProps } from '../cube3d/CubeView';
import App from '../App';
import { loadProgress, recordLesson, emptyProgress, saveProgress } from '../app/progress';
import { saveTicket } from '../app/rescueTicket';
import { speak } from '../app/speech';
import { DANCES, applyMoves, shortMove, type DanceId } from '../engine';
import { danceStart } from '../app/games';
import { MATCHES } from '../content/matches';

const cube = vi.hoisted(() => ({ props: null as CubeViewProps | null }));
vi.mock('../cube3d/CubeView', () => ({
  default: (p: CubeViewProps) => {
    cube.props = p;
    return <div data-testid="cube" />;
  },
}));
vi.mock('../app/speech', () => ({ speak: vi.fn(), unlockSpeech: vi.fn(), stopSpeech: vi.fn() }));

const DANCE_LESSONS = MATCHES.flatMap(m => m.lessons.flatMap((l, k) => (l.kind === 'dance' ? [[m.id, k] as const] : [])));

function open(match: number, lesson: number) {
  let p = emptyProgress();
  for (let m = 1; m < match; m++) p = recordLesson(p, m, 4, 3, true);
  for (let k = 0; k < lesson; k++) p = recordLesson(p, match, k, 3, false);
  saveProgress(p);
  window.location.hash = `#/lesson/${match}/${lesson}`;
  return render(<App />);
}
const primary = () => document.querySelector<HTMLButtonElement>('.big-btn--primary')!;
const bubble = () => screen.getByTestId('say').textContent ?? '';
const phase = () => screen.getByTestId('phase').textContent;
const tiles = () => screen.getAllByRole('button').filter(b => b.classList.contains('game-tile')) as HTMLButtonElement[];
const tile = (name: string) => tiles().find(b => b.textContent === name && !b.disabled)!;

function playOrder(id: DanceId) {
  for (const m of DANCES[id].moves) fireEvent.click(tile(shortMove(m)));
}
function playPenalty() {
  for (let i = 0; i < 5; i++) fireEvent.click(tile(shortMove(cube.props!.moves![0])));
}

describe('Tập điệu', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.mocked(speak).mockClear();
  });

  it.each(DANCE_LESSONS)('match %i lesson %i: both games, then the real cube gives the stars', (match, lesson) => {
    open(match, lesson);
    for (const id of MATCHES[match - 1].dances) {
      expect(phase()).toBe('Xếp đội hình');
      playOrder(id);
      fireEvent.click(primary());
    }
    expect(phase()).toBe('Sút penalty');
    playPenalty();
    fireEvent.click(primary());
    expect(bubble()).toMatch(/^Cầm khối như mới/);
    expect(loadProgress().lessons[`${match}-${lesson}`]).toBeUndefined();
    for (let i = 0; i < 300 && !/Giỏi lắm/.test(bubble()); i++) fireEvent.click(primary());
    expect(loadProgress().lessons[`${match}-${lesson}`].stars).toBe(3);
    for (const [said] of vi.mocked(speak).mock.calls) {
      for (const s of said.split(/[.!?:]\s+/)) expect(s.trim().split(/\s+/).length, said).toBeLessThanOrEqual(12);
    }
  });

  it('Xếp đội hình: the cube does the chosen move; a wrong one is only a new try', () => {
    open(3, 1);
    const demo = cube.props!.moves!;
    expect(demo).toEqual(DANCES.thangMay.moves);
    fireEvent.click(tile('Trên sang trái'));
    expect(bubble()).toBe('Nước này chưa tới lượt, con thử nước khác nhé!');
    expect(tile('Trên sang trái')).toBeTruthy();
    fireEvent.click(tile('Phải lên'));
    expect(bubble()).toBe('Phải lên! Tiếp theo là gì?');
    expect(cube.props!.state).toEqual(danceStart());
    expect(cube.props!.moves).toEqual([DANCES.thangMay.moves[0]]);
    fireEvent.click(tile('Trên sang trái'));
    expect(cube.props!.state).toEqual(applyMoves(danceStart(), [DANCES.thangMay.moves[0]]));
    fireEvent.click(screen.getByText('Xem điệu'));
    expect(cube.props!.moves).toEqual(DANCES.thangMay.moves);
    expect(cube.props!.state).toEqual(danceStart());
  });

  it('Sút penalty: no arrow gives the answer away; a miss replays the turn', () => {
    open(3, 1);
    playOrder('thangMay');
    fireEvent.click(primary());
    expect(cube.props!.arrow ?? null).toBeNull();
    const key = cube.props!.playKey!;
    const right = shortMove(cube.props!.moves![0]);
    const wrong = tiles().find(b => b.textContent !== right)!;
    fireEvent.click(wrong);
    expect(bubble()).toBe('Bóng chạm cột! Nhìn lại rồi sút tiếp nhé!');
    expect(cube.props!.playKey).toBe(key + 1);
    expect(screen.getByRole('img', { name: '0 trên 5 bàn' })).toBeTruthy();
    fireEvent.click(tile(right));
    expect(screen.getByRole('img', { name: '1 trên 5 bàn' })).toBeTruthy();
  });

  it('a double tap on an answer counts once', () => {
    open(3, 1);
    playOrder('thangMay');
    fireEvent.click(primary());
    const b = tile(shortMove(cube.props!.moves![0]));
    act(() => {
      b.click();
      b.click();
    });
    expect(screen.getByRole('img', { name: '1 trên 5 bàn' })).toBeTruthy();
  });

  it('back from Cứu bóng: straight to the real cube', () => {
    saveTicket({ match: 3, lesson: 1, plays: 0, round: 0, hintsUsed: 0, misses: 2, expected: [], rescued: true });
    open(3, 1);
    expect(screen.queryByText('Xếp đội hình')).toBeNull();
    expect(screen.queryByText('Sút penalty')).toBeNull();
  });
});
