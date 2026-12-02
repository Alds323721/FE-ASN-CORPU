// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import AdminKomunitasDashboard from '../AdminKomunitasDashboard';
import AdminKomunitasSkeleton from '../AdminKomunitasSkeleton';
import api from '../../api/axios';
import Swal from 'sweetalert2';

vi.mock('../../api/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock('sweetalert2', () => ({
  default: {
    fire: vi.fn(() => Promise.resolve({ isConfirmed: true, value: 'Kuota penuh' })),
  },
}));

vi.mock('../../components/NotificationBell', () => ({
  default: ({ isDark }) => <div data-testid="notif-bell" data-dark={String(Boolean(isDark))} />,
}));

const mockDashboardPayload = {
  stats: {
    totalPeserta: 42,
    aktif: 5,
    rataProgres: 78.5,
    sertifikat: 19,
    pendingRequests: 2,
  },
  kursus_terbaru: [
    {
      pembelajaran_id: 101,
      judul_pembelajaran: 'Etika Birokrasi Digital',
      kategori: 'Manajemen ASN',
      nilai_kelulusan: 75,
      modules_count: 4,
      total_peserta: 28,
      rata_rata_progres: 82,
      status: 'dipublikasikan',
    },
    {
      pembelajaran_id: 102,
      judul_pembelajaran: 'Keamanan Informasi Daerah',
      kategori: 'Teknologi Informasi',
      nilai_kelulusan: 70,
      modules_count: 3,
      total_peserta: 14,
      rata_rata_progres: 45,
      status: 'draft',
    },
  ],
  aktivitas_terkini: [
    {
      name: 'Made Suryawan',
      action: 'terdaftar di kursus Etika Birokrasi Digital',
      time: '5 menit lalu',
      status: 'sedang_berjalan',
    },
  ],
  tren_penyelesaian: [
    { month: 'Jul', count: 2, percent: 25 },
    { month: 'Agu', count: 4, percent: 50 },
    { month: 'Sep', count: 3, percent: 38 },
    { month: 'Okt', count: 6, percent: 75 },
    { month: 'Nov', count: 5, percent: 63 },
    { month: 'Des', count: 8, percent: 100 },
  ],
};

const mockRequestAksesPayload = {
  data: [
    {
      pendaftaran_id: 501,
      status_persetujuan: 'menunggu',
      terdaftar_pada: '2026-12-01T08:00:00Z',
      catatan_request: 'Mohon akses untuk peningkatan kompetensi unit.',
      pengguna: {
        nama_lengkap: 'Ni Luh Putu Sari',
        nip: '199001012020122001',
        unit_kerja: 'Dinas Kominfo',
      },
      pembelajaran: {
        pembelajaran_id: 101,
        judul_pembelajaran: 'Etika Birokrasi Digital',
        kategori: 'Manajemen ASN',
      },
    },
  ],
  counts: {
    total: 3,
    menunggu: 1,
    disetujui: 1,
    ditolak: 1,
  },
  kursus_options: [
    { pembelajaran_id: 101, judul_pembelajaran: 'Etika Birokrasi Digital' },
  ],
  pagination: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 1,
    from: 1,
    to: 1,
  },
};

describe('AdminKomunitasDashboard Light Frosted Glassmorphism UI & Behavior', () => {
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

    api.get.mockImplementation((url) => {
      if (url === '/admin-komunitas/dashboard') {
        return Promise.resolve({ data: { data: mockDashboardPayload } });
      }
      if (url === '/admin-komunitas/request-akses') {
        return Promise.resolve({ data: mockRequestAksesPayload });
      }
      if (url === '/me') {
        return Promise.resolve({ data: null });
      }
      if (url === '/admin-komunitas/komunitas-saya') {
        return Promise.resolve({ data: { data: [{ nama_komunitas: 'Komunitas Kominfo', is_umum: false }] } });
      }
      return Promise.resolve({ data: {} });
    });

    api.post.mockResolvedValue({ data: { message: 'OK' } });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders dashboard & detail skeletons cleanly', () => {
    const { rerender } = render(<AdminKomunitasSkeleton />);
    expect(screen.getByLabelText('Memuat halaman Admin Komunitas')).toBeTruthy();
    rerender(<AdminKomunitasSkeleton variant="detail" />);
    expect(screen.getByLabelText('Memuat detail kursus Admin Komunitas')).toBeTruthy();
  });

  it('renders dashboard KPIs, chart, activities, request table, and courses with working interactive controls', async () => {
    const onNavigate = vi.fn();
    const onLogout = vi.fn();

    render(<AdminKomunitasDashboard onNavigate={onNavigate} onLogout={onLogout} />);

    // Wait for API data
    await waitFor(() => {
      expect(screen.getAllByText('Etika Birokrasi Digital').length).toBeGreaterThanOrEqual(1);
    });

    // Light NotificationBell prop verified
    const bell = screen.getByTestId('notif-bell');
    expect(bell.getAttribute('data-dark')).toBe('false');

    // KPIs settle cleanly after count-up animation
    await waitFor(
      () => {
        expect(screen.getByText('42')).toBeTruthy();
        expect(screen.getAllByText('78.5%').length).toBeGreaterThanOrEqual(2);
        expect(screen.getByText('19')).toBeTruthy();
      },
      { timeout: 2500 }
    );

    // Chart point hover/focus shows tooltip & mode toggle switches between Kurva and Batang
    const decPoint = screen.getByLabelText(/Des: 100%/i);
    fireEvent.focus(decPoint);
    expect(screen.getByText(/Des: 100% \(8 selesai\)/i)).toBeTruthy();
    fireEvent.blur(decPoint);

    const barBtn = screen.getByRole('button', { name: /Batang/i });
    fireEvent.click(barBtn);
    expect(barBtn.getAttribute('aria-pressed')).toBe('true');
    const decBar = screen.getByLabelText(/Des: 100%/i);
    fireEvent.focus(decBar);
    expect(screen.getByText(/Des: 100% \(8 selesai\)/i)).toBeTruthy();
    fireEvent.blur(decBar);
    fireEvent.click(screen.getByRole('button', { name: /Kurva/i }));

    // Header search filters courses & reset restores them
    const searchInput = screen.getByPlaceholderText('Cari pembelajaran atau aktivitas...');
    fireEvent.change(searchInput, { target: { value: 'Keamanan Informasi' } });
    expect(screen.getByText('Keamanan Informasi Daerah')).toBeTruthy();
    expect(screen.getByText(/Reset Filter/i)).toBeTruthy();
    fireEvent.click(screen.getByText(/Reset Filter/i));
    expect(screen.getAllByText('Etika Birokrasi Digital').length).toBeGreaterThanOrEqual(1);

    // Status dropdown in header filters draft vs dipublikasikan
    const statusFilter = screen.getByLabelText('Filter status pembelajaran');
    fireEvent.change(statusFilter, { target: { value: 'draft' } });
    expect(screen.getByText('Keamanan Informasi Daerah')).toBeTruthy();
    fireEvent.change(statusFilter, { target: { value: 'all' } });

    // Action buttons trigger navigation
    fireEvent.click(screen.getByRole('button', { name: /Kelola Pelatihan/i }));
    expect(onNavigate).toHaveBeenCalledWith('pelatihan-saya');

    fireEvent.click(screen.getByRole('button', { name: /Kelola Semua Pelatihan/i }));
    expect(onNavigate).toHaveBeenCalledWith('pelatihan-saya');

    fireEvent.click(screen.getByRole('button', { name: /Lihat Laporan Progress Lengkap/i }));
    expect(onNavigate).toHaveBeenCalledWith('laporan-progress');

    fireEvent.click(screen.getByRole('button', { name: /Kelola Kursus Etika Birokrasi Digital/i }));
    expect(localStorage.getItem('adminKomunitasCourseId')).toBe('101');
    expect(onNavigate).toHaveBeenCalledWith('detail-kursus');

    // Sidebar starts collapsed with both logos & interactive tooltips, toggles open & closed cleanly
    expect(screen.getAllByAltText('Logo BKPSDM').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByAltText('Logo ASN CORPU').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('tooltip').length).toBeGreaterThanOrEqual(5);

    fireEvent.click(screen.getByRole('button', { name: /Buka Menu Navigasi/i }));
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: /Bantuan Teknis/i }));
    expect(onNavigate).toHaveBeenCalledWith('pusat-bantuan');

    const expandBtn = screen.getByRole('button', { name: /Buka Sidebar/i });
    fireEvent.click(expandBtn);
    const collapseBtn = screen.getByRole('button', { name: /Ciutkan Sidebar/i });
    expect(collapseBtn).toBeTruthy();
    fireEvent.click(collapseBtn);
    expect(screen.getByRole('button', { name: /Buka Sidebar/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^Keluar$/i }));
    expect(onLogout).toHaveBeenCalled();

    // Request akses tabs & Setujui button trigger API calls
    fireEvent.click(screen.getByRole('tab', { name: /Disetujui/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Menunggu/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^Setujui$/i })).toBeTruthy();
    });

    const approveBtn = screen.getByRole('button', { name: /^Setujui$/i });
    fireEvent.click(approveBtn);
    await waitFor(() => {
      expect(Swal.fire).toHaveBeenCalled();
      expect(api.post).toHaveBeenCalledWith('/admin-komunitas/request-akses/501/approve');
    });
  });

  it('shows error banner and retries on failure', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/admin-komunitas/dashboard') {
        return Promise.reject(new Error('Network error'));
      }
      return Promise.resolve({ data: mockRequestAksesPayload });
    });

    render(<AdminKomunitasDashboard onNavigate={vi.fn()} onLogout={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeTruthy();
    });

    api.get.mockImplementation((url) => {
      if (url === '/admin-komunitas/dashboard') {
        return Promise.resolve({ data: { data: mockDashboardPayload } });
      }
      return Promise.resolve({ data: mockRequestAksesPayload });
    });

    fireEvent.click(screen.getByRole('button', { name: /Coba Lagi/i }));
    await waitFor(() => {
      expect(screen.queryByRole('alert')).toBeNull();
    });
  });
});
