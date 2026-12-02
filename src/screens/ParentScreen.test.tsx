// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ProgressProvider } from '../app/ProgressContext';
import { emptyProgress, loadProgress, recordLesson } from '../app/progress';
import ParentScreen from './ParentScreen';

vi.mock('../app/speech', () => ({ setMuted: vi.fn(), isMuted: () => false, hasVietnameseVoice: () => false, speak: vi.fn() }));
import { setMuted } from '../app/speech';

function open() {
  render(
    <ProgressProvider initial={recordLesson(emptyProgress(), 1, 0, 3, false)}>
      <ParentScreen gateNumbers={[7, 8]} />
    </ProgressProvider>,
  );
  for (const d of '56') fireEvent.click(screen.getByRole('button', { name: d }));
  fireEvent.click(screen.getByRole('button', { name: 'Vào' }));
}

describe('ParentScreen', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '#/parent';
  });
  it('shows the parent tools after the gate', () => {
    open();
    expect(screen.getByRole('button', { name: 'Cứu bóng' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Xoá tiến độ' })).toBeTruthy();
    expect(screen.getByText(/Trợ năng/)).toBeTruthy();
  });
  it('needs two taps to erase progress', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Xoá tiến độ' }));
    expect(loadProgress().lessons['1-0']?.stars).toBe(3);
    fireEvent.click(screen.getByRole('button', { name: 'Bấm lần nữa để xoá' }));
    expect(loadProgress()).toEqual(emptyProgress());
  });
  it('turns Tròn’s voice off', () => {
    open();
    fireEvent.click(screen.getByRole('switch', { name: 'Giọng đọc của Tròn' }));
    expect(setMuted).toHaveBeenCalledWith(true);
  });
  it('opens Cứu bóng without a lesson in progress', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Cứu bóng' }));
    expect(window.location.hash).toBe('#/rescue');
  });
});
