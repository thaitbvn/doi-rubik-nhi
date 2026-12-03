// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { ProgressProvider } from '../app/ProgressContext';
import { emptyProgress, recordLesson, type Progress } from '../app/progress';
import { lessonsInMatch } from '../content/matches';
import MapScreen from './MapScreen';

const show = (p: Progress) => render(<ProgressProvider initial={p}><MapScreen /></ProgressProvider>);

describe('MapScreen', () => {
  beforeEach(() => {
    window.location.hash = '#/map';
  });
  it('starts at match 1 with its five lessons', () => {
    show(emptyProgress());
    expect(screen.getByLabelText('Trận 1: Bông hoa trắng, đang đá')).toBeTruthy();
    expect(screen.getByLabelText('Trận 2: Dấu cộng trắng, chưa mở')).toBeTruthy();
    const panel = screen.getByRole('region', { name: 'Trận đang đá' });
    expect(within(panel).getByRole('heading', { name: 'Trận 1 · Bông hoa trắng' })).toBeTruthy();
    expect(within(panel).getAllByRole('listitem').length).toBe(5);
  });
  it('"Đá tiếp" opens the next lesson to play', () => {
    show(emptyProgress());
    fireEvent.click(screen.getByRole('button', { name: /Đá tiếp/ }));
    expect(window.location.hash).toBe('#/lesson/1/0');
  });
  it('shows a cup on a won match and moves on to match 2', () => {
    let p = emptyProgress();
    for (let i = 0; i < 4; i++) p = recordLesson(p, 1, i, 3, false);
    p = recordLesson(p, 1, 4, 3, true);
    show(p);
    expect(screen.getByLabelText('Trận 1: Bông hoa trắng, đã thắng')).toBeTruthy();
    expect(screen.getByLabelText('Trận 2: Dấu cộng trắng, đang đá')).toBeTruthy();
    expect(screen.getByLabelText('Trận 3: Góc trắng, chưa mở')).toBeTruthy();
  });
  it('lists stars, totals them, and lets the child replay a finished lesson', () => {
    const p = recordLesson(emptyProgress(), 1, 0, 3, false);
    show(p);
    expect(screen.getByText('3 sao', { selector: '.map__total span' })).toBeTruthy();
    const panel = screen.getByRole('region', { name: 'Trận đang đá' });
    fireEvent.click(within(panel).getByRole('button', { name: /Làm quen/ }));
    expect(window.location.hash).toBe('#/lesson/1/0');
    fireEvent.click(screen.getByRole('button', { name: /Đá tiếp/ }));
    expect(window.location.hash).toBe('#/lesson/1/1');
  });
  it('opens a won match to replay its lessons', () => {
    let p = emptyProgress();
    for (let i = 0; i < 4; i++) p = recordLesson(p, 1, i, 3, false);
    p = recordLesson(p, 1, 4, 3, true);
    show(p);
    fireEvent.click(screen.getByLabelText('Trận 1: Bông hoa trắng, đã thắng'));
    const panel = screen.getByRole('region', { name: 'Trận đang đá' });
    expect(within(panel).getByRole('heading', { name: 'Trận 1 · Bông hoa trắng' })).toBeTruthy();
    fireEvent.click(within(panel).getByRole('button', { name: /Tự sút/ }));
    expect(window.location.hash).toBe('#/lesson/1/3');
  });
  it('opens match 3 for a child who won matches 1 and 2 in the first version, naming its new dance', () => {
    let p = emptyProgress();
    for (const m of [1, 2]) for (let k = 0; k < lessonsInMatch(m); k++) p = recordLesson(p, m, k, 2, k === lessonsInMatch(m) - 1);
    show(p);
    const panel = screen.getByRole('region', { name: 'Trận đang đá' });
    expect(within(panel).getByRole('heading', { name: 'Trận 3 · Góc trắng' })).toBeTruthy();
    expect(within(panel).getByText('Điệu mới: Thang máy')).toBeTruthy();
    expect(within(panel).getByRole('button', { name: /Góc trắng đầu tiên/ }).hasAttribute('disabled')).toBe(false);
  });
  it('after the last final the full solve is still "sắp có", not locked behind a match', () => {
    let p = emptyProgress();
    for (let m = 1; m <= 7; m++) p = recordLesson(p, m, lessonsInMatch(m) - 1, 3, true);
    show(p);
    expect(screen.getByLabelText('Trận đấu thật, sắp có')).toBeTruthy();
  });
});
