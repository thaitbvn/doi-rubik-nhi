// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { CubeViewProps } from '../cube3d/CubeView';
import { validationMessage } from '../content/validationText';
import RescueScreen from './RescueScreen';

const cube = vi.hoisted(() => ({ props: null as CubeViewProps | null }));
vi.mock('../cube3d/CubeView', () => ({
  default: (p: CubeViewProps) => {
    cube.props = p;
    return <div data-testid="cube" />;
  },
}));
const recovery = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../app/recoveryClient', () => ({ requestRecovery: recovery.request }));
vi.mock('../app/speech', () => ({ speak: vi.fn(), stopSpeech: vi.fn() }));

function passGate() {
  render(<RescueScreen gateNumbers={[7, 8]} />);
  for (const d of '56') fireEvent.click(screen.getByRole('button', { name: d }));
  fireEvent.click(screen.getByRole('button', { name: 'Vào' }));
}

describe('validationMessage', () => {
  it('names the colours with the wrong count', () => {
    const colors = Array.from({ length: 54 }, (_, i) => Math.floor(i / 9));
    colors[18] = 1;
    expect(validationMessage('color-count', colors)).toBe('Màu đỏ đang có 10 ô, màu xanh lá đang có 8 ô. Mỗi màu cần đúng 9 ô.');
  });
});

describe('RescueScreen', () => {
  beforeEach(() => {
    sessionStorage.clear();
    window.location.hash = '#/rescue';
  });
  it('keeps children out with a wrong answer', () => {
    render(<RescueScreen gateNumbers={[7, 8]} />);
    for (const d of '54') fireEvent.click(screen.getByRole('button', { name: d }));
    fireEvent.click(screen.getByRole('button', { name: 'Vào' }));
    expect(screen.queryByRole('group', { name: 'Khối trải phẳng' })).toBeNull();
    expect(screen.getByText(/Chưa đúng/)).toBeTruthy();
  });
  it('shows the 54-square net after the gate, centres locked', () => {
    passGate();
    const net = screen.getByRole('group', { name: 'Khối trải phẳng' });
    const cells = within(net).getAllByRole('button');
    expect(cells.length).toBe(54);
    expect(cells.filter(c => (c as HTMLButtonElement).disabled).length).toBe(6);
  });
  it('paints a square with the chosen colour and updates the counts', () => {
    passGate();
    fireEvent.click(screen.getByRole('button', { name: /^Đỏ/ }));
    const net = screen.getByRole('group', { name: 'Khối trải phẳng' });
    fireEvent.click(within(net).getByRole('button', { name: 'Mặt trên, ô 1, màu trắng' }));
    expect(within(net).getByRole('button', { name: 'Mặt trên, ô 1, màu đỏ' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Đỏ/ }).textContent).toContain('10/9');
    expect(screen.getByRole('button', { name: /^Trắng/ }).textContent).toContain('8/9');
  });
  it('previews the painted cube in 3D', () => {
    passGate();
    expect(cube.props?.state[0]).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: /^Đỏ/ }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Khối trải phẳng' })).getByRole('button', { name: 'Mặt trên, ô 1, màu trắng' }));
    expect(cube.props?.state[0]).toBe(1);
  });
  it('lets the parent retry when Tròn cannot compute the way back', async () => {
    recovery.request.mockRejectedValueOnce(new Error('offline'));
    passGate();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Xong, giải tiếp' }));
    });
    expect(screen.getByText(/Tròn chưa tính được/)).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Xong, giải tiếp' }) as HTMLButtonElement).disabled).toBe(false);
  });
});
