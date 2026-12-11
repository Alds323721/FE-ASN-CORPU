// @vitest-environment jsdom
import React, { useState } from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const {
  mockFetchNotifications,
  mockFetchUnreadNotificationCount,
  mockMarkNotificationAsRead,
  mockGetAdminCategories,
  mockUseKmsAuth,
} = vi.hoisted(() => ({
  mockFetchNotifications: vi.fn(),
  mockFetchUnreadNotificationCount: vi.fn(),
  mockMarkNotificationAsRead: vi.fn(),
  mockGetAdminCategories: vi.fn(),
  mockUseKmsAuth: vi.fn(),
}));

vi.mock('../../utils/auth', () => ({
  isAuthenticated: () => true,
  getUser: () => ({ pengguna_id: 'u-1', nama_lengkap: 'ASN Uji', unit_kerja: 'BKPSDM' }),
  getUserRoles: () => ['peserta'],
  getActiveRole: () => 'peserta',
  getRoleAwareDisplayName: (_role, name) => name || 'ASN Uji',
  getRoleLabel: (role) => ({
    root: 'Admin System (Root)',
    admin_bkpsdm: 'Admin BKPSDM',
    admin_komunitas: 'Admin Komunitas',
    peserta: 'Peserta Pembelajaran',
  }[role] || role || 'Peserta Pembelajaran'),
}));

vi.mock('../../services/notificationService', () => ({
  fetchNotifications: mockFetchNotifications,
  fetchUnreadNotificationCount: mockFetchUnreadNotificationCount,
  markNotificationAsRead: mockMarkNotificationAsRead,
  markAllNotificationsAsRead: vi.fn(),
  deleteNotification: vi.fn(),
  deleteAllNotifications: vi.fn(),
}));

vi.mock('../../services/pushNotificationService', () => ({
  getNotificationPermissionState: () => 'granted',
  requestPermissionAndRegisterToken: vi.fn(),
  syncExistingPermissionToken: vi.fn(),
  subscribeForegroundMessages: vi.fn().mockResolvedValue(() => {}),
}));

vi.mock('../hooks/useKmsAuth', () => ({
  default: mockUseKmsAuth,
  useKmsAuth: mockUseKmsAuth,
}));

vi.mock('../services/kmsApi', () => ({
  default: {
    getAdminCategories: mockGetAdminCategories,
    getCapabilities: vi.fn().mockResolvedValue({ data: { data: {} } }),
    getGuidelines: vi.fn().mockResolvedValue({
      data: { data: { sections: [{ section_key: 'general', title: 'Panduan Umum', subtitle: 'Sub', content_body: 'Isi panduan', checklist_items: [] }], technical_standards: {} } },
    }),
    getCategories: vi.fn().mockResolvedValue({ data: { data: [] } }),
    getRepository: vi.fn().mockResolvedValue({
      data: { data: [], meta: { current_page: 1, last_page: 1, total: 0, available_years: [], available_unit_kerjas: [] } },
    }),
    getHome: vi.fn().mockResolvedValue({
      data: { data: { stats: { total_published: 0, total_categories: 0, total_contributors: 0 }, categories: [], latest: [], popular: [], guidelines_preview: [] } },
    }),
  },
}));

vi.mock('../../pages/LandingPage/AuthModal', () => ({
  default: () => null,
}));

import NotificationBell from '../../components/NotificationBell';
import KmsFooter from '../components/KmsFooter';
import KmsRouter from '../KmsRouter';

describe('Wave 5 KMS Notification Deep Links and Admin Guard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchUnreadNotificationCount.mockResolvedValue(2);
    mockMarkNotificationAsRead.mockResolvedValue({ data: { read_at: '2026-12-08T10:00:00Z' }, meta: { unread_count: 1 } });
  });

  afterEach(() => {
    cleanup();
    window.history.pushState({}, '', '/');
  });

  it('NotificationBell menavigasi deep-link KMS via data.route maupun fallback data.url', async () => {
    mockFetchNotifications.mockResolvedValueOnce({
      data: [
        {
          id: 'notif-1',
          type: 'kms_review_assigned',
          title: 'Penugasan Review Pengetahuan KMS',
          body: 'Anda ditugaskan mereview SOP Pengarsipan.',
          created_at: '2026-12-08T09:50:00Z',
          read_at: null,
          data: {
            route: '/kms/review/rev-42',
            url: '/kms/review/rev-42',
          },
        },
        {
          id: 'notif-2',
          type: 'kms_knowledge_published',
          title: 'Pengetahuan KMS Dipublikasikan',
          body: 'Panduan SPBE kini aktif di Repository KMS.',
          created_at: '2026-12-08T09:30:00Z',
          read_at: '2026-12-08T09:40:00Z',
          data: {
            url: '/kms/knowledge/panduan-spbe',
          },
        },
      ],
      meta: { unread_count: 1, current_page: 1, last_page: 1 },
    });

    const onNavigate = vi.fn();
    render(<NotificationBell onNavigate={onNavigate} />);

    fireEvent.click(screen.getByRole('button', { name: /Notifikasi/ }));

    expect(await screen.findByText('Penugasan Review Pengetahuan KMS')).toBeTruthy();
    expect(screen.getByText('Pengetahuan KMS Dipublikasikan')).toBeTruthy();

    fireEvent.click(screen.getByText('Penugasan Review Pengetahuan KMS'));
    await waitFor(() => {
      expect(mockMarkNotificationAsRead).toHaveBeenCalledWith('notif-1');
      expect(onNavigate).toHaveBeenCalledWith('/kms/review/rev-42');
    });

    // Buka ulang dropdown untuk menguji notifikasi kedua dengan fallback data.url tanpa data.route
    mockFetchNotifications.mockResolvedValueOnce({
      data: [
        {
          id: 'notif-2',
          type: 'kms_knowledge_published',
          title: 'Pengetahuan KMS Dipublikasikan',
          body: 'Panduan SPBE kini aktif di Repository KMS.',
          created_at: '2026-12-08T09:30:00Z',
          read_at: '2026-12-08T09:40:00Z',
          data: {
            url: '/kms/knowledge/panduan-spbe',
          },
        },
      ],
      meta: { unread_count: 1, current_page: 1, last_page: 1 },
    });

    fireEvent.click(screen.getByRole('button', { name: /Notifikasi/ }));
    expect(await screen.findByText('Pengetahuan KMS Dipublikasikan')).toBeTruthy();

    const openButtons = screen.getAllByRole('button', { name: 'Buka' });
    fireEvent.click(openButtons[0]);
    await waitFor(() => {
      expect(onNavigate).toHaveBeenCalledWith('/kms/knowledge/panduan-spbe');
    });
  });

  it('KmsRouter memblokir pengguna non-admin di /kms/admin/categories tanpa memanggil API admin', async () => {
    window.history.pushState({}, '', '/kms/admin/categories');
    mockUseKmsAuth.mockReturnValue({
      authenticated: true,
      user: { pengguna_id: 'u-1', nama_lengkap: 'ASN Uji', unit_kerja: 'BKPSDM' },
      roles: ['peserta'],
      activeRole: 'peserta',
      canContribute: true,
      isReviewer: false,
      isAdminBkpsdm: false,
    });
    mockFetchNotifications.mockResolvedValue({ data: [], meta: { unread_count: 0, current_page: 1, last_page: 1 } });

    const onNavigate = vi.fn();
    render(<KmsRouter onNavigate={onNavigate} onLoginSuccess={vi.fn()} onLogout={vi.fn()} />);

    expect(screen.getByText('Akses Terbatas Admin BKPSDM')).toBeTruthy();
    expect(mockGetAdminCategories).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(mockFetchUnreadNotificationCount).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Kembali ke Beranda KMS' }));
    expect(onNavigate).toHaveBeenCalledWith('/kms');
  });

  it('KmsRouter langsung berpindah halaman saat tautan navbar diklik tanpa refresh browser', async () => {
    window.history.pushState({}, '', '/kms/guidelines');
    mockUseKmsAuth.mockReturnValue({
      authenticated: false,
      user: null,
      roles: [],
      activeRole: null,
      canContribute: false,
      isReviewer: false,
      isAdminBkpsdm: false,
    });

    function AppWrapper() {
      const [kmsPath, setKmsPath] = useState('/kms/guidelines');
      const handleNav = (next) => {
        window.history.pushState({ route: 'kms' }, '', next);
        setKmsPath(next);
      };
      return <KmsRouter currentPath={kmsPath} onNavigate={handleNav} onLoginSuccess={vi.fn()} onLogout={vi.fn()} />;
    }

    render(<AppWrapper />);

    expect(await screen.findByText('Panduan Pengelolaan dan Kontribusi Konten KMS')).toBeTruthy();

    fireEvent.click(screen.getAllByRole('link', { name: 'Repository' })[0]);
    expect(await screen.findByRole('heading', { level: 1, name: 'Repository Pengetahuan' })).toBeTruthy();

    fireEvent.click(screen.getAllByRole('link', { name: 'Beranda' })[0]);
    expect(await screen.findByText(/PORTAL MANAJEMEN PENGETAHUAN BULELENG ASN CORPU/)).toBeTruthy();
  });

  it('KmsRouter memblokir pengguna terautentikasi non-Admin Komunitas pada /kms/contribute dan menyembunyikan tombol kontribusi', async () => {
    window.history.pushState({}, '', '/kms/contribute');
    mockUseKmsAuth.mockReturnValue({
      authenticated: true,
      user: { pengguna_id: 'u-peserta', nama_lengkap: 'Peserta Biasa', unit_kerja: 'Dinas Pendidikan' },
      roles: ['peserta'],
      activeRole: 'peserta',
      loadingCapabilities: false,
      canContribute: false,
      isReviewer: false,
      isAdminBkpsdm: false,
    });
    mockFetchUnreadNotificationCount.mockResolvedValue(0);

    const onNavigate = vi.fn();
    render(<KmsRouter onNavigate={onNavigate} onLoginSuccess={vi.fn()} onLogout={vi.fn()} />);

    expect(screen.getByText('Akses Terbatas Admin Komunitas')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Kontribusi Saya' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Kontribusi Pengetahuan' })).toBeNull();

    await waitFor(() => {
      expect(mockFetchUnreadNotificationCount).toHaveBeenCalled();
    });
  });

  it('KmsRouter menyediakan ganti peran langsung di header KMS tanpa keluar ke LMS', async () => {
    window.history.pushState({}, '', '/kms/admin');
    const mockSwitchRole = vi.fn().mockResolvedValue(true);
    mockUseKmsAuth.mockReturnValue({
      authenticated: true,
      user: { pengguna_id: 'u-multi', nama_lengkap: 'Multi Role ASN', unit_kerja: 'BKPSDM' },
      roles: ['peserta', 'admin_komunitas', 'admin_bkpsdm'],
      activeRole: 'admin_bkpsdm',
      loadingCapabilities: false,
      switchingRole: false,
      canSwitchRole: true,
      switchRole: mockSwitchRole,
      canContribute: false,
      isReviewer: false,
      isAdminBkpsdm: true,
    });
    mockFetchUnreadNotificationCount.mockResolvedValue(0);

    const onNavigate = vi.fn();
    render(<KmsRouter currentPath="/kms/admin" onNavigate={onNavigate} onLoginSuccess={vi.fn()} onLogout={vi.fn()} />);

    const accountBtn = screen.getByRole('button', { name: /Multi Role ASN/ });
    fireEvent.click(accountBtn);

    const targetRoleBtn = await screen.findByRole('menuitemradio', { name: 'Admin Komunitas' });
    fireEvent.click(targetRoleBtn);

    await waitFor(() => {
      expect(mockSwitchRole).toHaveBeenCalledWith('admin_komunitas');
      expect(onNavigate).toHaveBeenCalledWith('/kms');
    });
    expect(onNavigate).not.toHaveBeenCalledWith('dashboard');
  });

  it('KmsLayout menampilkan tombol ikon profil bundar tanpa kapsul peran, bertema KMS, dan mendukung navigasi keyboard dropdown', async () => {
    window.history.pushState({}, '', '/kms');
    mockUseKmsAuth.mockReturnValue({
      authenticated: true,
      user: { pengguna_id: 'u-kom', nama_lengkap: 'Test_Admin Komunitas', nip: '198801012015011001', unit_kerja: 'BKPSDM' },
      roles: ['peserta', 'admin_komunitas'],
      activeRole: 'admin_komunitas',
      loadingCapabilities: false,
      switchingRole: false,
      canSwitchRole: true,
      switchRole: vi.fn().mockResolvedValue(true),
      canContribute: true,
      isReviewer: false,
      isAdminBkpsdm: false,
    });
    mockFetchUnreadNotificationCount.mockResolvedValue(0);

    render(<KmsRouter currentPath="/kms" onNavigate={vi.fn()} onLoginSuccess={vi.fn()} onLogout={vi.fn()} />);

    const profileTrigger = screen.getByRole('button', { name: 'Menu profil Test_Admin Komunitas' });
    expect(profileTrigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('menu')).toBeNull();

    // ArrowDown membuka menu dropdown dan memfokuskan item pertama
    fireEvent.keyDown(profileTrigger, { key: 'ArrowDown' });
    const menu = await screen.findByRole('menu');
    expect(menu).toBeTruthy();
    expect(screen.getByText('NIP: 198801012015011001')).toBeTruthy();
    expect(screen.queryByText(/Peran:/)).toBeNull();

    // Escape menutup menu dan mengembalikan fokus ke tombol ikon profil
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(profileTrigger);
  });

  it('KmsFooter menyesuaikan Tautan Cepat sesuai peran login (Admin BKPSDM, Admin Komunitas, dan Publik)', () => {
    const onNavigate = vi.fn();

    // 1. Admin BKPSDM
    const { rerender } = render(
      <KmsFooter
        currentSubPath="/kms/admin"
        onNavigate={onNavigate}
        auth={{
          authenticated: true,
          canContribute: false,
          isReviewer: false,
          isAdminBkpsdm: true,
        }}
      />
    );
    const footerNavAdmin = screen.getByRole('navigation', { name: 'Tautan cepat KMS' });
    expect(footerNavAdmin.textContent).toContain('Dashboard & Audit KMS');
    expect(footerNavAdmin.textContent).toContain('Pengajuan & Publikasi');
    expect(footerNavAdmin.textContent).toContain('Kategori & Reviewer SME');
    expect(footerNavAdmin.textContent).toContain('Panduan & Pengaturan');
    expect(footerNavAdmin.textContent).not.toContain('Kontribusi Saya');

    fireEvent.click(screen.getByRole('link', { name: 'Pengajuan & Publikasi' }));
    expect(onNavigate).toHaveBeenCalledWith('/kms/admin/submissions');

    // 2. Admin Komunitas + Reviewer SME
    rerender(
      <KmsFooter
        currentSubPath="/kms/my-contributions"
        onNavigate={onNavigate}
        auth={{
          authenticated: true,
          canContribute: true,
          isReviewer: true,
          isAdminBkpsdm: false,
        }}
      />
    );
    const footerNavKom = screen.getByRole('navigation', { name: 'Tautan cepat KMS' });
    expect(footerNavKom.textContent).toContain('Kontribusi Saya');
    expect(footerNavKom.textContent).toContain('Ajukan Pengetahuan');
    expect(footerNavKom.textContent).toContain('Penugasan Review SME');
    expect(footerNavKom.textContent).not.toContain('Dashboard & Audit KMS');

    // 3. Publik / Guest
    rerender(
      <KmsFooter
        currentSubPath="/kms"
        onNavigate={onNavigate}
        auth={{
          authenticated: false,
          canContribute: false,
          isReviewer: false,
          isAdminBkpsdm: false,
        }}
      />
    );
    const footerNavGuest = screen.getByRole('navigation', { name: 'Tautan cepat KMS' });
    expect(footerNavGuest.textContent).toContain('Beranda KMS');
    expect(footerNavGuest.textContent).toContain('Repository Pengetahuan');
    expect(footerNavGuest.textContent).toContain('Panduan Konten');
    expect(footerNavGuest.textContent).toContain('Portal Utama');
    expect(footerNavGuest.textContent).not.toContain('Kontribusi Saya');
    expect(footerNavGuest.textContent).not.toContain('Dashboard & Audit KMS');
  });
});
