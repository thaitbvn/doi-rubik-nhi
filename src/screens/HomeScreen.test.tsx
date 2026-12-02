// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ProgressProvider } from '../app/ProgressContext';
import { emptyProgress } from '../app/progress';
import HomeScreen from './HomeScreen';

vi.mock('../app/speech', () => ({ unlockSpeech: vi.fn(), speak: vi.fn() }));
import { unlockSpeech } from '../app/speech';

describe('HomeScreen', () => {
  beforeEach(() => {
    window.location.hash = '#/';
  });
  it('shows how many matches are won', () => {
    render(<ProgressProvider initial={emptyProgress()}><HomeScreen /></ProgressProvider>);
    expect(screen.getByText('Đã thắng 0/7 trận')).toBeTruthy();
  });
  it('counts won matches', () => {
    render(<ProgressProvider initial={{ ...emptyProgress(), matchesWon: [1] }}><HomeScreen /></ProgressProvider>);
    expect(screen.getByText('Đã thắng 1/7 trận')).toBeTruthy();
  });
  it('"Vào sân" unlocks the voice and opens the map', () => {
    render(<ProgressProvider initial={emptyProgress()}><HomeScreen /></ProgressProvider>);
    fireEvent.click(screen.getByRole('button', { name: /Vào sân/ }));
    expect(unlockSpeech).toHaveBeenCalled();
    expect(window.location.hash).toBe('#/map');
  });
  it('links to the parent corner', () => {
    render(<ProgressProvider initial={emptyProgress()}><HomeScreen /></ProgressProvider>);
    fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/ }));
    expect(window.location.hash).toBe('#/parent');
  });
});
