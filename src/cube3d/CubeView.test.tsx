// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { parseMoves, solvedState } from '../engine';
import CubeView from './CubeView';

describe('CubeView', () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null); // no WebGL in jsdom
  });
  it('marks a half turn with ×2', () => {
    const { rerender } = render(<CubeView state={solvedState()} arrow={parseMoves('F2')[0]} />);
    expect(screen.getByText('×2')).toBeTruthy();
    rerender(<CubeView state={solvedState()} arrow={parseMoves('F')[0]} />);
    expect(screen.queryByText('×2')).toBeNull();
  });
});
