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
  isAuthenticated,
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
        pathname: '/sso/callback',
        search: '',
        hash: '',
        href: 'http://localhost:5173/sso/callback',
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

  it('tracks auth_source for local and sso sessions without storing tokens in localStorage', () => {
    setAuth({ nip: '123', roles: ['peserta'], active_role: 'peserta' });
    expect(getAuthSource()).toBe('local');
    expect(isSsoSession()).toBe(false);
    expect(isAuthenticated()).toBe(true);
    expect(getToken()).toBeNull();
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();

    setAuth('legacy-ignored-token', { nip: '456', roles: ['peserta'], active_role: 'peserta' }, 'sso');
    expect(getAuthSource()).toBe('sso');
    expect(isSsoSession()).toBe(true);
    expect(isAuthenticated()).toBe(true);
    expect(getToken()).toBeNull();
    expect(localStorage.getItem('access_token')).toBeNull();

    clearAuth();
    expect(getToken()).toBeNull();
    expect(isAuthenticated()).toBe(false);
    expect(getAuthSource()).toBe('local');
    expect(isSsoSession()).toBe(false);
  });

  it('performs local logout without Swal dialog when auth_source is local', async () => {
    setAuth({ nip: '123', roles: ['peserta'], active_role: 'peserta' }, 'local');
    const navigateCb = vi.fn();

    await logout(navigateCb);

    expect(Swal.fire).not.toHaveBeenCalled();
    expect(api.post).toHaveBeenCalledWith('/logout');
    expect(isAuthenticated()).toBe(false);
    expect(navigateCb).toHaveBeenCalledWith('landing');
  });

  it('handles SSO dual-tier logout for local, global, and cancelled choices', async () => {
    setAuth({ nip: '123', roles: ['peserta'] }, 'sso');
    Swal.fire.mockResolvedValueOnce({ isConfirmed: false, isDenied: false, isDismissed: true });

    await logout();
    expect(api.post).not.toHaveBeenCalled();
    expect(isAuthenticated()).toBe(true);

    Swal.fire.mockResolvedValueOnce({ isConfirmed: true, isDenied: false });
    api.post.mockResolvedValueOnce({
      data: { redirect_url: 'https://sso.bllkom.site/layanan-berakhir?app=corpu' },
    });

    await logout();
    expect(api.post).toHaveBeenCalledWith('/sso/logout', { mode: 'local' });
    expect(isAuthenticated()).toBe(false);
    expect(window.location.assign).toHaveBeenCalledWith(
      'https://sso.bllkom.site/layanan-berakhir?app=corpu'
    );

    setAuth({ nip: '123', roles: ['peserta'] }, 'sso');
    Swal.fire.mockResolvedValueOnce({ isConfirmed: false, isDenied: true });
    api.post.mockResolvedValueOnce({
      data: {
        redirect_url:
          'https://sso.bllkom.site/kc/realms/Buleleng/protocol/openid-connect/logout?id_token_hint=idt',
      },
    });

    await logout();
    expect(api.post).toHaveBeenCalledWith('/sso/logout', { mode: 'global' });
    expect(isAuthenticated()).toBe(false);
    expect(window.location.assign).toHaveBeenCalledWith(
      'https://sso.bllkom.site/kc/realms/Buleleng/protocol/openid-connect/logout?id_token_hint=idt'
    );
  });

  it('SsoCallback sends single callback request under StrictMode and stores sso auth without access_token', async () => {
    window.location.search = '?code=auth-code-123&state=state-xyz';
    sessionStorage.setItem('sso_auto_launch_ts', String(Date.now()));
    api.post.mockResolvedValueOnce({
      data: {
        authenticated: true,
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
    expect(sessionStorage.getItem('sso_auto_launch_ts')).toBeNull();
    expect(isAuthenticated()).toBe(true);
    expect(getToken()).toBeNull();
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(isSsoSession()).toBe(true);
  });

  it('SsoCallback reads code and state from URL hash fragment fallback', async () => {
    window.location.search = '';
    window.location.hash = '#code=hash-code-1&state=hash-state-1';
    api.post.mockResolvedValueOnce({
      data: {
        authenticated: true,
        auth_source: 'sso',
        user: {
          nip: '199001012020011001',
          roles: ['peserta'],
          active_role: 'peserta',
        },
      },
    });

    const onLoginSuccess = vi.fn();
    render(<SsoCallback onLoginSuccess={onLoginSuccess} onBackToHome={vi.fn()} />);

    await waitFor(() => {
      expect(onLoginSuccess).toHaveBeenCalledTimes(1);
    });

    expect(api.post).toHaveBeenCalledWith('/sso/callback', {
      code: 'hash-code-1',
      state: 'hash-state-1',
    });
  });

  it('auto-launches /sso/login-url once under StrictMode when /sso/callback has no code/state and user is unauthenticated', async () => {
    const keycloakUrl = 'https://sso.bllkom.site/kc/realms/Buleleng/protocol/openid-connect/auth?state=s1';
    api.get.mockResolvedValueOnce({ data: { url: keycloakUrl } });

    render(
      <StrictMode>
        <SsoCallback onLoginSuccess={vi.fn()} onBackToHome={vi.fn()} />
      </StrictMode>
    );

    await waitFor(() => {
      expect(window.location.replace).toHaveBeenCalledWith(keycloakUrl);
    });

    expect(api.get).toHaveBeenCalledTimes(1);
    expect(api.get).toHaveBeenCalledWith('/sso/login-url');
    expect(api.post).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('sso_auto_launch_ts')).toBeTruthy();
  });

  it('redirects immediately to dashboard when /sso/callback has no code/state and user is already authenticated', async () => {
    setAuth('existing-token', { nip: '199001012020011001', roles: ['peserta'], active_role: 'peserta' }, 'sso');
    const onLoginSuccess = vi.fn();

    render(<SsoCallback onLoginSuccess={onLoginSuccess} onBackToHome={vi.fn()} />);

    await waitFor(() => {
      expect(onLoginSuccess).toHaveBeenCalledTimes(1);
    });

    expect(api.get).not.toHaveBeenCalled();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('blocks infinite redirect when loop guard is active and allows manual retry', async () => {
    sessionStorage.setItem('sso_auto_launch_ts', String(Date.now()));
    const onBackToHome = vi.fn();

    render(<SsoCallback onLoginSuccess={vi.fn()} onBackToHome={onBackToHome} />);

    await waitFor(() => {
      expect(screen.getByText(/Sesi masuk SSO tidak valid atau sudah kedaluwarsa/)).toBeTruthy();
    });

    expect(api.get).not.toHaveBeenCalled();

    const retryUrl = 'https://sso.bllkom.site/kc/realms/Buleleng/protocol/openid-connect/auth?state=retry';
    api.get.mockResolvedValueOnce({ data: { url: retryUrl } });

    fireEvent.click(screen.getByRole('button', { name: /Coba Masuk SSO Lagi/i }));

    await waitFor(() => {
      expect(window.location.replace).toHaveBeenCalledWith(retryUrl);
    });
    expect(api.get).toHaveBeenCalledWith('/sso/login-url');
  });

  it('shows server error and back button when GET /sso/login-url fails (e.g. 503)', async () => {
    api.get.mockRejectedValueOnce({
      response: { status: 503, data: { message: 'Layanan login SSO belum dikonfigurasi pada server.' } },
    });
    const onBackToHome = vi.fn();

    render(<SsoCallback onLoginSuccess={vi.fn()} onBackToHome={onBackToHome} />);

    await waitFor(() => {
      expect(screen.getByText('Layanan login SSO belum dikonfigurasi pada server.')).toBeTruthy();
    });

    expect(sessionStorage.getItem('sso_auto_launch_ts')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Kembali ke Beranda/i }));
    expect(onBackToHome).toHaveBeenCalledTimes(1);
  });

  it('triggers GET /sso/login-url and redirects in launch mode (/sso/login)', async () => {
    window.location.pathname = '/sso/login';
    const launchUrl = 'https://sso.bllkom.site/kc/realms/Buleleng/protocol/openid-connect/auth?state=launch';
    api.get.mockResolvedValueOnce({ data: { url: launchUrl } });

    render(<SsoCallback mode="launch" onLoginSuccess={vi.fn()} onBackToHome={vi.fn()} />);

    await waitFor(() => {
      expect(window.location.replace).toHaveBeenCalledWith(launchUrl);
    });
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(api.get).toHaveBeenCalledWith('/sso/login-url');
  });

  it('SsoCallback shows error on Keycloak error param and backend 403', async () => {
    const onBackToHome = vi.fn();

    window.location.search = '?error=access_denied&error_description=User%20cancelled';
    const { unmount } = render(<SsoCallback onLoginSuccess={vi.fn()} onBackToHome={onBackToHome} />);
    await waitFor(() => {
      expect(screen.getByText(/User cancelled/)).toBeTruthy();
    });
    expect(api.post).not.toHaveBeenCalled();
    expect(api.get).not.toHaveBeenCalled();
    unmount();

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
