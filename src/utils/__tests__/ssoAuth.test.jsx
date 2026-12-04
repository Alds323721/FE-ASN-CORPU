// @vitest-environment jsdom
import { StrictMode } from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Swal from 'sweetalert2';
import api from '../../api/axios';
import {
  setAuth,
  clearAuth,
  getAuthSource,
  isSsoSession,
  logout,
  getToken,
} from '../auth';
import SsoCallback, { resetSsoCallbackCache } from '../../pages/SsoCallback';

vi.mock('sweetalert2', () => ({
  default: {
    fire: vi.fn(),
  },
}));

vi.mock('../../api/axios', () => ({
  default: {
    post: vi.fn(() => Promise.resolve({ data: {} })),
    get: vi.fn(() => Promise.resolve({ data: {} })),
  },
}));

vi.mock('../../services/pushNotificationService', () => ({
  removeCurrentFcmToken: vi.fn(() => Promise.resolve()),
}));

describe('SSO auth utilities and callback', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetSsoCallbackCache();
    vi.clearAllMocks();

    Object.defineProperty(window, 'location', {
      configurable: true,
      writable: true,
      value: {
        ...originalLocation,
        pathname: '/',
        search: '',
        href: 'http://localhost:5173/',
        assign: vi.fn(),
        replace: vi.fn(),
      },
    });
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(window, 'location', {
      configurable: true,
      writable: true,
      value: originalLocation,
    });
  });

  it('tracks auth_source for local and sso sessions and clears on clearAuth', () => {
    setAuth('local-token', { nip: '123', roles: ['peserta'], active_role: 'peserta' });
    expect(getAuthSource()).toBe('local');
    expect(isSsoSession()).toBe(false);

    setAuth('sso-token', { nip: '456', roles: ['peserta'], active_role: 'peserta' }, 'sso');
    expect(getAuthSource()).toBe('sso');
    expect(isSsoSession()).toBe(true);

    clearAuth();
    expect(getToken()).toBeNull();
    expect(getAuthSource()).toBe('local');
    expect(isSsoSession()).toBe(false);
  });

  it('performs local logout without Swal dialog when auth_source is local', async () => {
    setAuth('local-token', { nip: '123', roles: ['peserta'], active_role: 'peserta' }, 'local');
    const navigateCb = vi.fn();

    await logout(navigateCb);

    expect(Swal.fire).not.toHaveBeenCalled();
    expect(api.post).toHaveBeenCalledWith('/logout');
    expect(getToken()).toBeNull();
    expect(navigateCb).toHaveBeenCalledWith('landing');
  });

  it('handles SSO dual-tier logout for local, global, and cancelled choices', async () => {
    // 1. Cancel keeps session intact
    setAuth('sso-token-1', { nip: '123', roles: ['peserta'] }, 'sso');
    Swal.fire.mockResolvedValueOnce({ isConfirmed: false, isDenied: false, isDismissed: true });

    await logout();
    expect(api.post).not.toHaveBeenCalled();
    expect(getToken()).toBe('sso-token-1');

    // 2. Local SSO logout
    Swal.fire.mockResolvedValueOnce({ isConfirmed: true, isDenied: false });
    api.post.mockResolvedValueOnce({
      data: { redirect_url: 'https://sso.bllkom.site/layanan-berakhir?app=corpu' },
    });

    await logout();
    expect(api.post).toHaveBeenCalledWith('/sso/logout', { mode: 'local' });
    expect(getToken()).toBeNull();
    expect(window.location.assign).toHaveBeenCalledWith(
      'https://sso.bllkom.site/layanan-berakhir?app=corpu'
    );

    // 3. Global SSO logout
    setAuth('sso-token-2', { nip: '123', roles: ['peserta'] }, 'sso');
    Swal.fire.mockResolvedValueOnce({ isConfirmed: false, isDenied: true });
    api.post.mockResolvedValueOnce({
      data: {
        redirect_url:
          'https://sso.bllkom.site/kc/realms/Buleleng/protocol/openid-connect/logout?id_token_hint=idt',
      },
    });

    await logout();
    expect(api.post).toHaveBeenCalledWith('/sso/logout', { mode: 'global' });
    expect(getToken()).toBeNull();
    expect(window.location.assign).toHaveBeenCalledWith(
      'https://sso.bllkom.site/kc/realms/Buleleng/protocol/openid-connect/logout?id_token_hint=idt'
    );
  });

  it('SsoCallback sends single callback request under StrictMode and stores sso auth', async () => {
    window.location.search = '?code=auth-code-123&state=state-xyz';
    api.post.mockResolvedValueOnce({
      data: {
        access_token: 'sanctum-sso-token',
        auth_source: 'sso',
        user: {
          nip: '199001012020011001',
          roles: ['peserta'],
          active_role: 'peserta',
        },
      },
    });

    const onLoginSuccess = vi.fn();
    render(
      <StrictMode>
        <SsoCallback onLoginSuccess={onLoginSuccess} onBackToHome={vi.fn()} />
      </StrictMode>
    );

    await waitFor(() => {
      expect(onLoginSuccess).toHaveBeenCalled();
    });

    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/sso/callback', {
      code: 'auth-code-123',
      state: 'state-xyz',
    });
    expect(getToken()).toBe('sanctum-sso-token');
    expect(isSsoSession()).toBe(true);
  });

  it('SsoCallback shows error on Keycloak error param, missing params, and backend 403', async () => {
    const onBackToHome = vi.fn();

    // 1. Keycloak error param
    window.location.search = '?error=access_denied&error_description=User%20cancelled';
    const { unmount } = render(<SsoCallback onLoginSuccess={vi.fn()} onBackToHome={onBackToHome} />);
    await waitFor(() => {
      expect(screen.getByText(/User cancelled/)).toBeTruthy();
    });
    expect(api.post).not.toHaveBeenCalled();
    unmount();

    // 2. Missing code/state
    window.location.search = '';
    const view2 = render(<SsoCallback onLoginSuccess={vi.fn()} onBackToHome={onBackToHome} />);
    await waitFor(() => {
      expect(screen.getByText(/Parameter otorisasi SSO/)).toBeTruthy();
    });
    view2.unmount();

    // 3. Backend 403 error + Back button click
    window.location.search = '?code=bad-code&state=bad-state';
    api.post.mockRejectedValueOnce({
      response: { status: 403, data: { message: 'Akun Anda dinonaktifkan.' } },
    });
    render(<SsoCallback onLoginSuccess={vi.fn()} onBackToHome={onBackToHome} />);

    await waitFor(() => {
      expect(screen.getByText('Akun Anda dinonaktifkan.')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /Kembali ke Beranda/i }));
    expect(onBackToHome).toHaveBeenCalledTimes(1);
  });
});
