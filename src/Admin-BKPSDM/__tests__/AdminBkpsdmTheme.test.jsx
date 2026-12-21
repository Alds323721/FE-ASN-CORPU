// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockApiGet } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
}));

vi.mock('../../api/axios', () => ({
  default: {
    get: mockApiGet,
    post: vi.fn(() => Promise.resolve({ data: {} })),
    put: vi.fn(() => Promise.resolve({ data: {} })),
  },
}));

vi.mock('../../components/NotificationBell', () => ({
  default: ({ isDark }) => (
    <div data-testid="notification-bell-mock" data-is-dark={String(isDark)} />
  ),
}));

vi.mock('../../utils/auth', () => ({
  getUser: vi.fn(() => ({
    pengguna_id: '1',
    nama_lengkap: 'Admin Sistem',
    peran: 'admin_bkpsdm',
    roles: ['admin_bkpsdm'],
    active_role: 'admin_bkpsdm',
  })),
  getUserRoles: vi.fn(() => ['admin_bkpsdm']),
  getActiveRole: vi.fn(() => 'admin_bkpsdm'),
  setActiveRole: vi.fn(),
  canSwitchRole: vi.fn(() => false),
  getRoleLabel: vi.fn(() => 'Admin BKPSDM'),
  getRoleAwareDisplayName: vi.fn(() => 'Admin BKPSDM'),
  logout: vi.fn(),
  getToken: vi.fn(() => 'test-token'),
}));

import AdminDashboard from '../AdminDashboard';
import UserManagement from '../UserManagement';
import { ADMIN_BKPSDM_THEME_STORAGE_KEY } from '../utils/adminBkpsdmTheme';

const setupApiMocks = () => {
  mockApiGet.mockImplementation((url) => {
    if (url.includes('/admin-bkpsdm/dashboard')) {
      return Promise.resolve({
        data: {
          data: {
            statistik: {
              total_peserta: 120,
              user_aktif: 45,
              total_komunitas: 8,
              sertifikat_terverifikasi: 64,
            },
            trend_sertifikat: [
              { bulan: 'Jan', jumlah: 10 },
              { bulan: 'Feb', jumlah: 18 },
            ],
          },
        },
      });
    }
    if (url.includes('/admin-bkpsdm/approval')) {
      return Promise.resolve({ data: { data: [] } });
    }
    if (url.includes('/admin-bkpsdm/komunitas')) {
      return Promise.resolve({ data: { data: [] } });
    }
    if (url.includes('/admin-bkpsdm/users')) {
      return Promise.resolve({
        data: {
          data: [],
          meta: { current_page: 1, last_page: 1, per_page: 20, total: 0, from: 0, to: 0 },
          stats: { total: 0, aktif: 0, admin_komunitas: 0, belum_aktivasi: 0 },
        },
      });
    }
    return Promise.resolve({ data: { data: [] } });
  });
};

describe('Admin BKPSDM Dark/Light Theme Switch', () => {
  beforeEach(() => {
    localStorage.clear();
    setupApiMocks();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('defaults to dark mode, toggles to light mode with background swap and persistence, and toggles back to dark mode', async () => {
    const { container } = render(<AdminDashboard onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const toggleBtn = await screen.findByTestId('admin-theme-toggle');
    const rootShell = container.querySelector('.admin-dashboard-container');

    expect(rootShell).not.toBeNull();
    expect(rootShell.getAttribute('data-admin-theme')).toBe('dark');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(toggleBtn.getAttribute('aria-label')).toBe('Beralih ke Mode Terang');

    const getBgSrc = () => {
      const bgImg = container.querySelector('div.fixed.inset-0 img');
      return decodeURIComponent(bgImg ? bgImg.getAttribute('src') || '' : '');
    };
    expect(getBgSrc()).toContain('dashboard_bg.webp');

    const bellBefore = screen.getByTestId('notification-bell-mock');
    expect(bellBefore.getAttribute('data-is-dark')).toBe('true');

    fireEvent.click(toggleBtn);

    await waitFor(() => {
      expect(rootShell.getAttribute('data-admin-theme')).toBe('light');
    });

    expect(localStorage.getItem(ADMIN_BKPSDM_THEME_STORAGE_KEY)).toBe('light');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(toggleBtn.getAttribute('aria-label')).toBe('Beralih ke Mode Gelap');
    expect(getBgSrc()).toContain('BG-Ligth Mode-Admin BKPSDM.webp');
    expect(screen.getByTestId('notification-bell-mock').getAttribute('data-is-dark')).toBe('false');

    fireEvent.click(toggleBtn);

    await waitFor(() => {
      expect(rootShell.getAttribute('data-admin-theme')).toBe('dark');
    });

    expect(localStorage.getItem(ADMIN_BKPSDM_THEME_STORAGE_KEY)).toBe('dark');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(getBgSrc()).toContain('dashboard_bg.webp');
    expect(screen.getByTestId('notification-bell-mock').getAttribute('data-is-dark')).toBe('true');
  });

  it('persists light mode across Admin BKPSDM pages and forwards isDark={false} to NotificationBell', async () => {
    localStorage.setItem(ADMIN_BKPSDM_THEME_STORAGE_KEY, 'light');

    const { container } = render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const toggleBtn = await screen.findByTestId('admin-theme-toggle');
    const rootShell = container.querySelector('.admin-dashboard-container');

    expect(rootShell.getAttribute('data-admin-theme')).toBe('light');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    const bgImg = container.querySelector('div.fixed.inset-0 img');
    expect(decodeURIComponent(bgImg?.getAttribute('src') || '')).toContain('BG-Ligth Mode-Admin BKPSDM.webp');

    const bell = screen.getByTestId('notification-bell-mock');
    expect(bell.getAttribute('data-is-dark')).toBe('false');
  });

  it('keeps the exact same Stretch Pro page title font and tracking in light mode as in dark mode', async () => {
    const indexCss = fs.readFileSync(path.resolve(__dirname, '../../index.css'), 'utf8');
    const lightCss = fs.readFileSync(path.resolve(__dirname, '../admin-bkpsdm-light.css'), 'utf8');

    const darkFontRules = indexCss.slice(
      indexCss.indexOf('/* Dashboard Admin BKPSDM:'),
      indexCss.indexOf('@layer base')
    );
    const lightFontRules = lightCss.slice(
      lightCss.indexOf('/* Typography aligned with DESIGN.md Section 4'),
      lightCss.indexOf('.admin-dashboard-container[data-admin-theme="light"] ::selection')
    );

    const styleEl = document.createElement('style');
    styleEl.textContent = `${darkFontRules}\n${lightFontRules}`;
    document.head.appendChild(styleEl);

    try {
      const { container } = render(<AdminDashboard onNavigate={vi.fn()} onLogout={vi.fn()} />);

      const toggleBtn = await screen.findByTestId('admin-theme-toggle');
      const heading = screen.getByRole('heading', { level: 1, name: /Dashboard Admin BKPSDM/i });
      const rootShell = container.querySelector('.admin-dashboard-container');

      const darkHeadingStyle = window.getComputedStyle(heading);
      expect(darkHeadingStyle.fontFamily).toContain('Stretch Pro');
      expect(darkHeadingStyle.letterSpacing).toBe('0.04em');

      fireEvent.click(toggleBtn);
      await waitFor(() => {
        expect(rootShell.getAttribute('data-admin-theme')).toBe('light');
      });

      const lightHeadingStyle = window.getComputedStyle(heading);
      expect(lightHeadingStyle.fontFamily).toBe(darkHeadingStyle.fontFamily);
      expect(lightHeadingStyle.letterSpacing).toBe(darkHeadingStyle.letterSpacing);

      const paragraph = container.querySelector('p');
      if (paragraph) {
        expect(window.getComputedStyle(paragraph).fontFamily).toContain('Plus Jakarta Sans');
      }

      const monoSample = document.createElement('span');
      monoSample.className = 'font-mono';
      rootShell.appendChild(monoSample);
      expect(window.getComputedStyle(monoSample).fontFamily).toContain('monospace');
      monoSample.remove();
    } finally {
      styleEl.remove();
    }
  });

  it('remaps opacity-suffixed sky, teal, amber, and emerald text classes to high-contrast colors in light mode', () => {
    const lightCss = fs.readFileSync(path.resolve(__dirname, '../admin-bkpsdm-light.css'), 'utf8');
    const styleEl = document.createElement('style');
    styleEl.textContent = lightCss;
    document.head.appendChild(styleEl);

    const shell = document.createElement('div');
    shell.className = 'admin-dashboard-container';
    shell.setAttribute('data-admin-theme', 'light');
    shell.innerHTML = `
      <div class="bg-sky-400/10">
        <div class="text-sky-200">Mekanisme Keamanan &amp; Validasi Otomatis:</div>
        <ul class="text-sky-200/90">
          <li>Maksimal 60 berkas sertifikat PDF</li>
        </ul>
      </div>
      <p class="text-teal-200/80">Ekstrak ZIP</p>
      <p class="text-teal-300/90">Status TTE</p>
      <p class="text-amber-300/90">Gagal / Dilewati</p>
      <p class="text-emerald-200/85">Siap Diproses</p>
    `;
    document.body.appendChild(shell);

    try {
      expect(window.getComputedStyle(shell.querySelector('.text-sky-200')).color).toBe('rgb(29, 78, 216)');
      expect(window.getComputedStyle(shell.querySelector('.text-sky-200\\/90')).color).toBe('rgb(30, 58, 138)');
      expect(window.getComputedStyle(shell.querySelector('.text-teal-200\\/80')).color).toBe('rgb(29, 78, 216)');
      expect(window.getComputedStyle(shell.querySelector('.text-teal-300\\/90')).color).toBe('rgb(29, 78, 216)');
      expect(window.getComputedStyle(shell.querySelector('.text-amber-300\\/90')).color).toBe('rgb(180, 83, 9)');
      expect(window.getComputedStyle(shell.querySelector('.text-emerald-200\\/85')).color).toBe('rgb(21, 128, 61)');
    } finally {
      shell.remove();
      styleEl.remove();
    }
  });

  it('hardens Admin BKPSDM SweetAlert2 opacity, blur, padding, textarea styling, and danger button specificity in dark and light modes', () => {
    const indexCss = fs.readFileSync(path.resolve(__dirname, '../../index.css'), 'utf8');
    const lightCss = fs.readFileSync(path.resolve(__dirname, '../admin-bkpsdm-light.css'), 'utf8');

    const darkSwalSection = indexCss.slice(
      indexCss.indexOf('/* Apple iOS Dark Glassmorphism for SweetAlert2 Modals & Toasts inside Admin BKPSDM */'),
      indexCss.indexOf('/* Admin BKPSDM Page Switch Component Motion')
    );

    expect(darkSwalSection).toContain('rgba(2, 6, 23, 0.78)');
    expect(darkSwalSection).toContain('backdrop-filter: blur(16px)');
    expect(darkSwalSection).toContain('rgba(15, 23, 42, 0.95)');
    expect(darkSwalSection).toContain('backdrop-filter: blur(36px)');
    expect(darkSwalSection).toContain('color-scheme: dark;');
    expect(darkSwalSection).toContain('padding: 1.75rem 1.75rem 1.5rem !important;');
    expect(darkSwalSection).toContain('background: rgba(30, 41, 59, 0.92) !important;');
    expect(darkSwalSection).toContain('padding: 0.875rem 1rem !important;');
    expect(darkSwalSection).toContain('width: 100% !important;');
    expect(darkSwalSection).toContain('box-sizing: border-box !important;');
    expect(darkSwalSection).toContain('color: #94a3b8 !important;');
    expect(darkSwalSection).toContain(
      'body:has(.admin-dashboard-container) .swal2-popup:not(.system-swal-popup) .swal2-confirm.admin-swal-confirm-danger'
    );

    // Ensure no !important font-size override breaks the global iOS >= 16px anti-zoom rule
    expect(darkSwalSection).not.toMatch(/\.swal2-(input(?!-label)|textarea|select)[^}]*font-size\s*:/);

    const lightSwalSection = lightCss.slice(
      lightCss.indexOf('/* SweetAlert2 Light Frosted Glassmorphism Overrides')
    );
    expect(lightSwalSection).toContain('rgba(15, 23, 42, 0.42)');
    expect(lightSwalSection).toContain('color-scheme: light;');
    expect(lightSwalSection).toContain('.swal2-validation-message');
    expect(lightSwalSection).toContain('.swal2-textarea::placeholder');
    expect(lightSwalSection).toContain(
      'body:has(.admin-dashboard-container[data-admin-theme="light"]) .swal2-popup:not(.system-swal-popup) .swal2-confirm.admin-swal-confirm-danger'
    );
  });
});
