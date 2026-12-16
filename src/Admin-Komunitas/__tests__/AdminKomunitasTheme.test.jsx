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

  it('remaps bg-[#EFF6FF]/75 option cards and preserves high contrast + backdrop-filter order in dark mode', () => {
    const darkCss = fs.readFileSync(path.resolve(__dirname, '../admin-komunitas-dark.css'), 'utf8');
    const styleEl = document.createElement('style');
    styleEl.textContent = darkCss;
    document.head.appendChild(styleEl);

    const shell = document.createElement('div');
    shell.className = 'admin-komunitas-shell';
    shell.setAttribute('data-komunitas-theme', 'dark');
    shell.innerHTML = `
      <div class="ui-glass-modal">
        <div class="bg-[#EFF6FF]/75">
          <label class="text-[#1E293B]"><svg class="text-[#1D4ED8]"></svg><span>Perlu Permintaan Akses</span></label>
          <p class="text-[#475569]">Deskripsi akses kursus</p>
        </div>
      </div>
    `;
    document.body.appendChild(shell);

    try {
      const card = shell.querySelector('.bg-\\[\\#EFF6FF\\]\\/75');
      expect(window.getComputedStyle(card).backgroundColor).toBe('rgba(20, 184, 166, 0.14)');
      expect(window.getComputedStyle(shell.querySelector('.text-\\[\\#1E293B\\]')).color).toBe('rgb(255, 255, 255)');
      expect(window.getComputedStyle(shell.querySelector('.text-\\[\\#475569\\]')).color).toBe('rgb(203, 213, 225)');
      expect(window.getComputedStyle(shell.querySelector('.text-\\[\\#1D4ED8\\]')).color).toBe('rgb(94, 234, 212)');

      const modalRule = darkCss.match(/\.admin-komunitas-shell\[data-komunitas-theme="dark"\] \.ui-glass-modal\s*\{[^}]*\}/)?.[0] || '';
      expect(modalRule).toContain('rgba(15, 23, 42, 0.92)');
      expect(modalRule.indexOf('-webkit-backdrop-filter')).toBeLessThan(
        modalRule.indexOf('\n  backdrop-filter:')
      );
    } finally {
      shell.remove();
      styleEl.remove();
    }
  });

  it('remaps MaterialModal sky, purple, and amber opacity surfaces and dark-shade text utilities in dark mode', () => {
    const darkCss = fs.readFileSync(path.resolve(__dirname, '../admin-komunitas-dark.css'), 'utf8');
    const styleEl = document.createElement('style');
    styleEl.textContent = darkCss;
    document.head.appendChild(styleEl);

    const shell = document.createElement('div');
    shell.className = 'admin-komunitas-shell';
    shell.setAttribute('data-komunitas-theme', 'dark');
    shell.innerHTML = `
      <div class="ui-glass-modal">
        <button type="button" class="bg-sky-50/90 border-sky-600 text-sky-800">Web / Webview</button>
        <div class="bg-sky-50/45 border-sky-200/80">
          <label class="text-sky-900">MATERI HALAMAN WEB / WEBVIEW</label>
          <span class="bg-sky-100/80 text-sky-800">Pratinjau Web</span>
        </div>
        <button type="button" class="bg-purple-50/90 border-purple-600 text-purple-800">H5P Interaktif</button>
        <label class="text-purple-900">Metode Video Interaktif H5P</label>
        <div class="bg-amber-50/45 border-amber-200/80">
          <span class="bg-amber-100/80 text-amber-800">SCORM 1.2 / 2004</span>
        </div>
      </div>
    `;
    document.body.appendChild(shell);

    try {
      const skyTab = shell.querySelector('.bg-sky-50\\/90');
      expect(window.getComputedStyle(skyTab).backgroundColor).toBe('rgba(14, 165, 233, 0.18)');
      expect(window.getComputedStyle(skyTab).color).toBe('rgb(125, 211, 252)');
      expect(window.getComputedStyle(shell.querySelector('.text-sky-900')).color).toBe('rgb(125, 211, 252)');
      expect(window.getComputedStyle(shell.querySelector('.bg-sky-100\\/80')).backgroundColor).toBe('rgba(14, 165, 233, 0.18)');

      const purpleTab = shell.querySelector('.bg-purple-50\\/90');
      expect(window.getComputedStyle(purpleTab).backgroundColor).toBe('rgba(168, 85, 247, 0.18)');
      expect(window.getComputedStyle(purpleTab).color).toBe('rgb(216, 180, 254)');
      expect(window.getComputedStyle(shell.querySelector('.text-purple-900')).color).toBe('rgb(216, 180, 254)');

      const amberBox = shell.querySelector('.bg-amber-50\\/45');
      expect(window.getComputedStyle(amberBox).backgroundColor).toBe('rgba(245, 158, 11, 0.18)');
      expect(window.getComputedStyle(shell.querySelector('.bg-amber-100\\/80')).color).toBe('rgb(252, 211, 77)');
    } finally {
      shell.remove();
      styleEl.remove();
    }
  });

  it('remaps LaporanProgress status badges (Terdaftar, Lulus, Sedang Berjalan, Menunggu Post Test, Tidak Lulus) with high contrast in dark mode', () => {
    const darkCss = fs.readFileSync(path.resolve(__dirname, '../admin-komunitas-dark.css'), 'utf8');
    const styleEl = document.createElement('style');
    styleEl.textContent = darkCss;
    document.head.appendChild(styleEl);

    const shell = document.createElement('div');
    shell.className = 'admin-komunitas-shell';
    shell.setAttribute('data-komunitas-theme', 'dark');
    shell.innerHTML = `
      <span id="badge-terdaftar" class="inline-flex px-3 py-1 text-xs font-medium rounded-[8px] bg-gray-100 text-gray-700">Terdaftar</span>
      <span id="badge-lulus" class="inline-flex px-3 py-1 text-xs font-medium rounded-[8px] bg-green-100 text-green-700">Lulus</span>
      <span id="badge-berjalan" class="inline-flex px-3 py-1 text-xs font-medium rounded-[8px] bg-blue-100 text-blue-700">Sedang Berjalan</span>
      <span id="badge-menunggu" class="inline-flex px-3 py-1 text-xs font-medium rounded-[8px] bg-amber-100 text-amber-800">Menunggu Post Test</span>
      <span id="badge-tidak-lulus" class="inline-flex px-3 py-1 text-xs font-medium rounded-[8px] bg-red-100 text-red-700">Tidak Lulus</span>
    `;
    document.body.appendChild(shell);

    try {
      const terdaftarStyle = window.getComputedStyle(shell.querySelector('#badge-terdaftar'));
      expect(terdaftarStyle.backgroundColor).toBe('rgba(148, 163, 184, 0.18)');
      expect(terdaftarStyle.color).toBe('rgb(226, 232, 240)');

      const lulusStyle = window.getComputedStyle(shell.querySelector('#badge-lulus'));
      expect(lulusStyle.backgroundColor).toBe('rgba(16, 185, 129, 0.2)');
      expect(lulusStyle.color).toBe('rgb(110, 231, 183)');

      const berjalanStyle = window.getComputedStyle(shell.querySelector('#badge-berjalan'));
      expect(berjalanStyle.backgroundColor).toBe('rgba(20, 184, 166, 0.18)');
      expect(berjalanStyle.color).toBe('rgb(94, 234, 212)');

      const menungguStyle = window.getComputedStyle(shell.querySelector('#badge-menunggu'));
      expect(menungguStyle.backgroundColor).toBe('rgba(245, 158, 11, 0.18)');
      expect(menungguStyle.color).toBe('rgb(252, 211, 77)');

      const tidakLulusStyle = window.getComputedStyle(shell.querySelector('#badge-tidak-lulus'));
      expect(tidakLulusStyle.backgroundColor).toBe('rgba(244, 63, 94, 0.2)');
      expect(tidakLulusStyle.color).toBe('rgb(253, 164, 175)');
    } finally {
      shell.remove();
      styleEl.remove();
    }
  });

  it('remaps Ajukan Approval Publikasi SweetAlert2 HTML classes with high contrast in dark mode', () => {
    const darkCss = fs.readFileSync(path.resolve(__dirname, '../admin-komunitas-dark.css'), 'utf8');
    const swalScope = 'body:has(.admin-komunitas-shell[data-komunitas-theme="dark"]) .swal2-popup .swal2-html-container';

    expect(darkCss).toContain(`${swalScope} :is(b, strong)`);
    expect(darkCss).toContain(`${swalScope} [class~="bg-teal-50"]`);
    expect(darkCss).toContain(`${swalScope} [class~="bg-emerald-50"]`);
    expect(darkCss).toContain(`${swalScope} [class~="bg-red-50"]`);
    expect(darkCss).toContain(`${swalScope} :is([class~="bg-amber-50"], [class*="bg-amber-50/"])`);
    expect(darkCss).toContain(`${swalScope} :is([class~="bg-slate-50"], [class~="bg-gray-50"])`);

    // Strip :has(...) wrapper for jsdom CSSOM matching while keeping selector rules intact
    const styleEl = document.createElement('style');
    styleEl.textContent = darkCss.replaceAll('body:has(.admin-komunitas-shell[data-komunitas-theme="dark"]) ', '');
    document.head.appendChild(styleEl);

    const popup = document.createElement('div');
    popup.className = 'swal2-popup';
    popup.innerHTML = `
      <div class="swal2-html-container">
        <div id="swal-body" class="text-left text-sm text-gray-600 space-y-3 pt-2">
          <p>Kursus <b id="swal-course">"Etika Birokrasi"</b> akan diajukan ke tim <b>BKPSDM</b>.</p>
          <div id="swal-teal-card" class="bg-teal-50 border border-teal-200 rounded-lg p-3 text-xs text-teal-800 space-y-1">
            <div class="font-semibold">Kelengkapan Kursus Saat Ini:</div>
          </div>
          <p id="swal-emerald-note" class="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded border border-emerald-200">
            Catatan: Surat Keabsahan bersifat <b>opsional</b>.
          </p>
        </div>
      </div>
    `;
    document.body.appendChild(popup);

    try {
      const bodyStyle = window.getComputedStyle(popup.querySelector('#swal-body'));
      expect(bodyStyle.color).toBe('rgb(203, 213, 225)');

      const courseBoldStyle = window.getComputedStyle(popup.querySelector('#swal-course'));
      expect(courseBoldStyle.color).toBe('rgb(248, 250, 252)');

      const tealCardStyle = window.getComputedStyle(popup.querySelector('#swal-teal-card'));
      expect(tealCardStyle.backgroundColor).toBe('rgba(20, 184, 166, 0.16)');
      expect(tealCardStyle.borderColor).toBe('rgba(45, 212, 191, 0.35)');
      expect(tealCardStyle.color).toBe('rgb(153, 246, 228)');

      const emeraldNoteStyle = window.getComputedStyle(popup.querySelector('#swal-emerald-note'));
      expect(emeraldNoteStyle.backgroundColor).toBe('rgba(16, 185, 129, 0.16)');
      expect(emeraldNoteStyle.borderColor).toBe('rgba(52, 211, 153, 0.35)');
      expect(emeraldNoteStyle.color).toBe('rgb(167, 243, 208)');
    } finally {
      popup.remove();
      styleEl.remove();
    }
  });
});
