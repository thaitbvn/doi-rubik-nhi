// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { emptyProgress, recordLesson, saveProgress } from '../app/progress';

function open(won: number) {
  let p = emptyProgress();
  for (let m = 1; m <= won; m++) p = recordLesson(p, m, 4, 3, true);
  saveProgress(p);
  render(<App />);
}

describe('Tủ cúp', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '#/rewards';
  });

  it('shows the cups, the team and the newest card', () => {
    open(2);
    expect(screen.getByRole('heading', { name: 'Tủ cúp của con' })).toBeTruthy();
    expect(screen.getByText('2 cúp · 2/11 cầu thủ')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Thẻ mới!' })).toBeTruthy();
    expect(screen.getByText('Con có thẻ này nhờ thắng Trận 2!')).toBeTruthy();
    expect(screen.getByText('Tiền vệ · Áo số 8')).toBeTruthy();
    expect(screen.getByText('Thắng Trận 3')).toBeTruthy();
    expect(screen.getByText('Giải trọn lần 10')).toBeTruthy();
  });

  it('a tap on another player shows their card', () => {
    open(2);
    fireEvent.click(screen.getByRole('button', { name: 'Mèo Gôn' }));
    expect(screen.getByText('Thủ môn · Áo số 1')).toBeTruthy();
    expect(screen.getByText('Con có thẻ này nhờ thắng Trận 1!')).toBeTruthy();
    expect(screen.queryByText('Thẻ mới!')).toBeNull();
  });

  it('before the first cup it says how to get the first card', () => {
    open(0);
    expect(screen.getByText('0 cúp · 0/11 cầu thủ')).toBeTruthy();
    expect(screen.getByText('Thắng Trận 1 để có thẻ đầu tiên nhé!')).toBeTruthy();
  });

  it('opens from the map', () => {
    window.location.hash = '#/map';
    open(1);
    fireEvent.click(screen.getByRole('button', { name: 'Tủ cúp' }));
    expect(window.location.hash).toBe('#/rewards');
  });
});
