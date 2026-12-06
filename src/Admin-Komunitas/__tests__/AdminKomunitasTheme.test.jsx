// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockApiGet } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
}));

vi.mock('../../api/axios', () => ({
  default: {
    get: mockApiGet,
    post: vi.fn(() => Promise.resolve({ data: {} })),
  },
}));

vi.mock('../../components/NotificationBell', () => ({
  default: ({ isDark }) => (
    <div data-testid="notif-bell" data-dark={String(Boolean(isDark))} />
  ),
}));

import AdminKomunitasDashboard from '../AdminKomunitasDashboard';
import AdminKomunitasSkeleton from '../AdminKomunitasSkeleton';
import { ADMIN_KOMUNITAS_THEME_STORAGE_KEY } from '../utils/adminKomunitasTheme';

const setupApiMocks = () => {
  mockApiGet.mockImplementation((url) => {
    if (url === '/admin-komunitas/dashboard') {
      return Promise.resolve({
        data: {
          data: {
            stats: {
              totalPeserta: 42,
              aktif: 5,
              rataProgres: 78.5,
              sertifikat: 19,
              pendingRequests: 0,
            },
            kursus_terbaru: [],
            aktivitas_terkini: [],
            tren_penyelesaian: [
              { month: 'Jul', count: 2, percent: 25 },
              { month: 'Agu', count: 4, percent: 50 },
            ],
          },
        },
      });
    }
    if (url === '/admin-komunitas/request-akses') {
      return Promise.resolve({
        data: {
          data: [],
          counts: { total: 0, menunggu: 0, disetujui: 0, ditolak: 0 },
          kursus_options: [],
          pagination: { current_page: 1, last_page: 1, per_page: 10, total: 0, from: 0, to: 0 },
        },
      });
    }
    if (url === '/me') {
      return Promise.resolve({ data: null });
    }
    if (url === '/admin-komunitas/komunitas-saya') {
      return Promise.resolve({ data: { data: [{ nama_komunitas: 'Komunitas Uji', is_umum: false }] } });
    }
    return Promise.resolve({ data: {} });
  });
};

describe('Admin Komunitas Light/Dark Theme Switch', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      'user',
      JSON.stringify({
        nama_lengkap: 'Admin Komunitas Uji',
        nip: '198501012010011001',
        roles: ['admin_komunitas'],
        active_role: 'admin_komunitas',
      })
    );
    localStorage.setItem('active_role', 'admin_komunitas');
    setupApiMocks();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('defaults to light mode, toggles to dark mode with background swap and persistence, and toggles back to light mode', async () => {
    const { container } = render(<AdminKomunitasDashboard onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const toggleBtn = await screen.findByTestId('komunitas-theme-toggle');
    const shell = container.querySelector('.admin-komunitas-shell');

    expect(shell).not.toBeNull();
    expect(shell.getAttribute('data-komunitas-theme')).toBe('light');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(toggleBtn.getAttribute('aria-label')).toBe('Beralih ke Mode Gelap');

    const getBgSrc = () => {
      const bgImg = container.querySelector('.admin-komunitas-shell > img');
      return decodeURIComponent(bgImg ? bgImg.getAttribute('src') || '' : '');
    };
    expect(getBgSrc()).toContain('admin-komunitas-bg.webp');
    expect(screen.getByTestId('notif-bell').getAttribute('data-dark')).toBe('false');

    fireEvent.click(toggleBtn);

    await waitFor(() => {
      expect(shell.getAttribute('data-komunitas-theme')).toBe('dark');
    });

    expect(localStorage.getItem(ADMIN_KOMUNITAS_THEME_STORAGE_KEY)).toBe('dark');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(toggleBtn.getAttribute('aria-label')).toBe('Beralih ke Mode Terang');
    expect(getBgSrc()).toContain('Gemini_Generated_Image-optimized.webp');
    expect(screen.getByTestId('notif-bell').getAttribute('data-dark')).toBe('true');

    fireEvent.click(toggleBtn);

    await waitFor(() => {
      expect(shell.getAttribute('data-komunitas-theme')).toBe('light');
    });

    expect(localStorage.getItem(ADMIN_KOMUNITAS_THEME_STORAGE_KEY)).toBe('light');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(getBgSrc()).toContain('admin-komunitas-bg.webp');
    expect(screen.getByTestId('notif-bell').getAttribute('data-dark')).toBe('false');
  });

  it('persists dark mode preference across AdminKomunitasSkeleton and remounted pages', async () => {
    localStorage.setItem(ADMIN_KOMUNITAS_THEME_STORAGE_KEY, 'dark');

    const { container: skelContainer, unmount } = render(<AdminKomunitasSkeleton />);
    const skelShell = skelContainer.querySelector('.admin-komunitas-shell');
    const skelBg = skelContainer.querySelector('.admin-komunitas-shell > img');

    expect(skelShell.getAttribute('data-komunitas-theme')).toBe('dark');
    expect(decodeURIComponent(skelBg?.getAttribute('src') || '')).toContain('Gemini_Generated_Image-optimized.webp');
    unmount();

    const { container } = render(<AdminKomunitasDashboard onNavigate={vi.fn()} onLogout={vi.fn()} />);
    const toggleBtn = await screen.findByTestId('komunitas-theme-toggle');
    const shell = container.querySelector('.admin-komunitas-shell');

    expect(shell.getAttribute('data-komunitas-theme')).toBe('dark');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByTestId('notif-bell').getAttribute('data-dark')).toBe('true');
  });
});
