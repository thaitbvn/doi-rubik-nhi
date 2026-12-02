// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('shows the screen for the current hash', async () => {
    window.location.hash = '#/map';
    render(<App />);
    expect(screen.getByRole('heading', { name: /Giải đấu/ })).toBeTruthy();
    await act(async () => {
      window.location.hash = '#/';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('heading', { name: 'Đội Rubik Nhí' })).toBeTruthy();
  });
});
