// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockSwalFire } = vi.hoisted(() => ({
  mockSwalFire: vi.fn(),
}));

vi.mock('sweetalert2', () => ({
  default: {
    fire: mockSwalFire,
  },
}));

vi.mock('../../pages/LandingPage/AuthModal', () => ({
  default: ({ showAuth }) => (showAuth ? <div data-testid="auth-modal-open">AuthModal</div> : null),
}));

vi.mock('../../pages/LandingPage/CategoriesSection', () => ({ default: () => <div /> }));
vi.mock('../../pages/LandingPage/CommunityRegistrationSection', () => ({ default: () => <div /> }));
vi.mock('../../pages/LandingPage/NewsSection', () => ({ default: () => <div /> }));
vi.mock('../../pages/LandingPage/HowItWorksSection', () => ({ default: () => <div /> }));
vi.mock('../../pages/LandingPage/LandingFooter', () => ({ default: () => <div /> }));

import { promptLmsExit, setAuth, clearAuth } from '../auth';
import LandingPage from '../../pages/LandingPage';

describe('Single-Session Portal Persistence and LMS Exit Choice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearAuth();
  });

  afterEach(() => {
    cleanup();
    clearAuth();
  });

  it('promptLmsExit menjalankan pindah ke portal saat konfirmasi tanpa mencabut sesi', async () => {
    const onSwitchToPortal = vi.fn();
    const onTotalLogout = vi.fn();
    mockSwalFire.mockResolvedValueOnce({ isConfirmed: true, isDenied: false, isDismissed: false });

    await promptLmsExit({ onSwitchToPortal, onTotalLogout });

    expect(mockSwalFire).toHaveBeenCalledWith(
      expect.objectContaining({
        confirmButtonText: 'Pindah ke Portal (Tetap Login)',
        denyButtonText: 'Keluar Total (Logout)',
      })
    );
    expect(onSwitchToPortal).toHaveBeenCalledTimes(1);
    expect(onTotalLogout).not.toHaveBeenCalled();
  });

  it('promptLmsExit menjalankan logout total saat user memilih keluar total', async () => {
    const onSwitchToPortal = vi.fn();
    const onTotalLogout = vi.fn();
    mockSwalFire.mockResolvedValueOnce({ isConfirmed: false, isDenied: true, isDismissed: false });

    await promptLmsExit({ onSwitchToPortal, onTotalLogout });

    expect(onTotalLogout).toHaveBeenCalledTimes(1);
    expect(onSwitchToPortal).not.toHaveBeenCalled();
  });

  it('promptLmsExit tidak melakukan apa pun saat user memilih Batal', async () => {
    const onSwitchToPortal = vi.fn();
    const onTotalLogout = vi.fn();
    mockSwalFire.mockResolvedValueOnce({ isConfirmed: false, isDenied: false, isDismissed: true });

    await promptLmsExit({ onSwitchToPortal, onTotalLogout });

    expect(onSwitchToPortal).not.toHaveBeenCalled();
    expect(onTotalLogout).not.toHaveBeenCalled();
  });

  it('LandingPage mempertahankan sesi login, masuk LMS tanpa modal login, dan menampilkan tombol Dashboard LMS + Keluar', () => {
    setAuth('token-uji-123', {
      pengguna_id: 'u-1',
      nama_lengkap: 'ASN Uji Portal',
      roles: ['peserta', 'admin_komunitas'],
      active_role: 'admin_komunitas',
    });

    const onNavigate = vi.fn();
    const onLogout = vi.fn();
    render(<LandingPage onLogin={vi.fn()} onNavigate={onNavigate} onLogout={onLogout} />);

    expect(screen.getByRole('button', { name: /Dashboard LMS/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Log In/ })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'LMS' }));
    expect(onNavigate).toHaveBeenCalledWith('dashboard');
    expect(screen.queryByTestId('auth-modal-open')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Keluar dari sesi' }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
