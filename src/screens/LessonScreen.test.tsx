// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { CubeViewProps } from '../cube3d/CubeView';
import { ProgressProvider } from '../app/ProgressContext';
import { emptyProgress, loadProgress, recordLesson } from '../app/progress';
import { MATCHES } from '../content/matches';
import LessonScreen from './LessonScreen';

const cube = vi.hoisted(() => ({ props: null as CubeViewProps | null }));
vi.mock('../cube3d/CubeView', () => ({
  default: (p: CubeViewProps) => {
    cube.props = p;
    return <div data-testid="cube" />;
  },
}));
vi.mock('../app/speech', () => ({ speak: vi.fn(), unlockSpeech: vi.fn(), stopSpeech: vi.fn() }));

function show(match: number, lesson: number) {
  let p = emptyProgress();
  for (let k = 0; k < lesson; k++) p = recordLesson(p, match, k, 3, false);
  return render(<ProgressProvider initial={p}><LessonScreen match={match} lesson={lesson} /></ProgressProvider>);
}
const primary = () => document.querySelector<HTMLButtonElement>('.big-btn--primary')!;
const bubble = () => screen.getByTestId('say').textContent;

describe('LessonScreen', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.hash = '#/lesson/1/1';
  });

  it('walks a watch lesson to 3 stars and saves them', () => {
    show(1, 1);
    expect(bubble()).toBe('Cầm khối như mới: tâm TRẮNG ở trên, XANH LÁ ở trước');
    fireEvent.click(primary());
    expect(bubble()).toBe('Lật ngược khối: tâm VÀNG ở trên, XANH LÁ ở trước');
    for (let i = 0; i < 200 && !/Giỏi lắm/.test(bubble() ?? ''); i++) fireEvent.click(primary());
    expect(bubble()).toBe('Giỏi lắm! Con được 3 sao.');
    expect(loadProgress().lessons['1-1'].stars).toBe(3);
  });

  it('disables "Con xong rồi" while the cube is turning and moves one step per tap', () => {
    show(1, 1);
    fireEvent.click(primary());
    expect(screen.getByText(/^Bước 1\//)).toBeTruthy();
    act(() => cube.props!.onBusyChange!(true));
    expect(primary().disabled).toBe(true);
    act(() => cube.props!.onBusyChange!(false));
    fireEvent.click(primary());
    expect(screen.getByText(/^Bước 2\//)).toBeTruthy();
    fireEvent.click(primary());
    expect(screen.getByText(/^Bước 3\//)).toBeTruthy();
  });

  it('demonstrates each step on the 3D cube', () => {
    show(1, 1);
    fireEvent.click(primary());
    const key = cube.props!.playKey;
    expect(cube.props!.moves?.length).toBe(1);
    expect(cube.props!.arrow).toEqual(cube.props!.moves![0]);
    fireEvent.click(screen.getByRole('button', { name: /Xem lại/ }));
    expect(cube.props!.playKey).not.toBe(key);
  });

  it('offers hints in a self lesson', () => {
    window.location.hash = '#/lesson/1/3';
    show(1, 3);
    fireEvent.click(primary());
    for (let i = 0; i < 30 && !screen.queryByRole('button', { name: /Gợi ý/ }); i++) fireEvent.click(primary());
    expect(bubble()).toBe('Con tự làm nhé! Quên thì bấm Gợi ý.');
    fireEvent.click(screen.getByRole('button', { name: /Gợi ý/ }));
    expect(bubble()).not.toBe('Con tự làm nhé! Quên thì bấm Gợi ý.');
  });

  it('sends a "not yet" to the parents with the expected cube', () => {
    window.location.hash = '#/lesson/1/2';
    show(1, 2);
    for (let i = 0; i < 60 && !screen.queryByRole('button', { name: 'Chưa' }); i++) fireEvent.click(primary());
    fireEvent.click(screen.getByRole('button', { name: 'Chưa' }));
    expect(bubble()).toMatch(/nhờ bố mẹ Cứu bóng/);
    fireEvent.click(screen.getByRole('button', { name: /Gọi bố mẹ/ }));
    expect(window.location.hash).toBe('#/rescue');
    const ticket = JSON.parse(sessionStorage.getItem('drn.rescue')!);
    expect(ticket).toMatchObject({ match: 1, lesson: 2 });
    expect(ticket.expected.length).toBe(54);
  });

  describe('dances', () => {
    const tiles = () => [...document.querySelectorAll('.dance-card li')].map(li => li.textContent);
    const now = () => document.querySelector('.dance-card li[aria-current="step"]')?.textContent;
    const toDance = () => {
      for (let i = 0; i < 40 && !document.querySelector('.dance-card'); i++) fireEvent.click(primary());
    };

    it('shows Thang máy as a named group and walks through its moves', () => {
      window.location.hash = '#/lesson/3/0';
      show(3, 0);
      expect(screen.getByText('Góc trắng bị lạc, Thang máy đưa nó về!')).toBeTruthy();
      toDance();
      expect(screen.getByRole('heading', { name: 'Điệu Thang máy' })).toBeTruthy();
      expect(tiles()).toEqual(['Phải lên', 'Trên sang trái', 'Phải xuống', 'Trên sang phải']);
      expect(now()).toBe('Phải lên');
      expect(screen.getByText('Nước 1/4')).toBeTruthy();
      expect(cube.props!.highlight?.length).toBe(3);
      expect(screen.getByText('Góc nhấp nháy là góc cần đưa về chỗ')).toBeTruthy();
      fireEvent.click(primary());
      expect(now()).toBe('Trên sang trái');
      expect(screen.getByText('Nước 2/4')).toBeTruthy();
    });

    it('a later round of the dance plays whole, lighting each tile in turn', () => {
      window.location.hash = '#/lesson/3/2';
      show(3, 2);
      toDance();
      // Undoing three Thang máy is three Thang máy: the puzzle itself is set up with the dance.
      expect(screen.getByText('Lần 1/3 · Nước 1/4')).toBeTruthy();
      for (let i = 0; i < 4; i++) fireEvent.click(primary());
      expect(screen.getByText('Lần 2/3')).toBeTruthy();
      expect(bubble()).toBe('Làm lại điệu Thang máy');
      expect(cube.props!.moves?.length).toBe(4);
      expect(now()).toBeUndefined();
      act(() => cube.props!.onMove!(2));
      expect(now()).toBe('Phải xuống');
      act(() => cube.props!.onMove!(null));
      expect(now()).toBeUndefined();
    });

    it('reads the match 7 warning before the first Thang máy', () => {
      window.location.hash = '#/lesson/7/2';
      show(7, 2);
      for (let i = 0; i < 60 && !screen.queryByRole('button', { name: 'Con hiểu rồi' }); i++) fireEvent.click(primary());
      expect(bubble()).toBe('Các tầng khác sẽ rối tạm thời, đừng lo! Làm tiếp sẽ tự về!');
      expect(cube.props!.moves).toBeNull();
      fireEvent.click(primary());
      expect(screen.getByRole('heading', { name: 'Điệu Thang máy' })).toBeTruthy();
    });

    it('plays every match 3–7 lesson through to its stars', () => {
      for (const m of MATCHES.slice(2)) {
        m.lessons.forEach((l, k) => {
          localStorage.clear();
          const { unmount } = show(m.id, k);
          for (let i = 0; i < 400 && !/Giỏi lắm/.test(bubble() ?? ''); i++) fireEvent.click(primary());
          expect(`${l.title}: ${bubble()}`).toBe(`${l.title}: Giỏi lắm! Con được 3 sao.`);
          unmount();
        });
      }
    }, 60_000);
  });

  it('a won final leads to the trophy room', () => {
    show(2, 3);
    for (let i = 0; i < 400 && !screen.queryByText('Thắng trận!'); i++) fireEvent.click(primary());
    expect(loadProgress().matchesWon).toEqual([2]);
    expect(primary().textContent).toBe('Xem cúp');
    fireEvent.click(primary());
    expect(window.location.hash).toBe('#/rewards');
  });
});
