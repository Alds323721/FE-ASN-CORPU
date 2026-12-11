// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockApiGet, mockApiPost } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
  mockApiPost: vi.fn(),
}));

vi.mock('../../api/axios', () => ({
  default: {
    get: mockApiGet,
    post: mockApiPost,
  },
}));

vi.mock('../../components/ProfileDropdown', () => ({
  default: () => <div data-testid="profile-dropdown">Profile</div>,
}));

vi.mock('../../components/LanguageDropdown', () => ({
  default: () => <div data-testid="language-dropdown">ID</div>,
}));

vi.mock('../../components/Footer', () => ({
  default: () => <footer data-testid="footer">Footer</footer>,
}));

import { LanguageProvider } from '../../context/LanguageContext';
import UserDashboard from '../UserDashboard';

const buildDashboardResponse = (userOverrides = {}) => ({
  data: {
    data: {
      user: {
        nama_lengkap: 'Nama Lama',
        nip: '199508112025061001',
        jabatan: 'Jabatan Lama',
        unit_kerja: 'Unit Lama',
        rumpun_jabatan: 'JP',
        email: 'peserta@bulelengkab.go.id',
        peran: 'peserta',
        roles: ['peserta'],
        ...userOverrides,
      },
      stats: {
        aktif: 1,
        selesai: 2,
        total_jpl: 12,
        sertifikat: 2,
      },
      current_course: null,
      rekomendasi: [],
      activities: [],
    },
  },
});

const renderDashboard = () =>
  render(
    <LanguageProvider>
      <UserDashboard onLogout={vi.fn()} onNavigate={vi.fn()} />
    </LanguageProvider>
  );

describe('UserDashboard Sinkronisasi SIMPEG', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('syncs participant profile from SIMPEG and immediately updates UI and localStorage', async () => {
    let dashboardCalls = 0;
    mockApiGet.mockImplementation((url) => {
      if (url === '/user/dashboard') {
        dashboardCalls += 1;
        if (dashboardCalls === 1) {
          return Promise.resolve(buildDashboardResponse());
        }
        return Promise.resolve(
          buildDashboardResponse({
            nama_lengkap: 'I Gede Pratama',
            jabatan: 'Pranata Komputer Ahli Pertama',
            unit_kerja: 'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia',
            rumpun_jabatan: 'JF',
          })
        );
      }
      return Promise.resolve({ data: {} });
    });

    mockApiPost.mockResolvedValue({
      data: {
        success: true,
        message: 'Data kepegawaian berhasil disinkronkan dari SIMPEG.',
        data: {
          nama_lengkap: 'I Gede Pratama',
          nip: '199508112025061001',
          jabatan: 'Pranata Komputer Ahli Pertama',
          unit_kerja: 'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia',
          rumpun_jabatan: 'JF',
          email: 'peserta@bulelengkab.go.id',
          peran: 'peserta',
          roles: ['peserta'],
        },
      },
    });

    renderDashboard();

    expect(await screen.findByText(/Selamat Datang,\s*Nama Lama/)).toBeTruthy();

    const syncBtn = screen.getByRole('button', { name: 'Sinkronisasi SIMPEG' });
    expect(syncBtn.disabled).toBe(false);

    fireEvent.click(syncBtn);

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith('/user/sync-simpeg');
    });

    expect(await screen.findByText(/Selamat Datang,\s*I Gede Pratama/)).toBeTruthy();
    expect(screen.getByText('Pranata Komputer Ahli Pertama')).toBeTruthy();
    expect(screen.getByText('Badan Kepegawaian dan Pengembangan Sumber Daya Manusia')).toBeTruthy();
    expect(screen.getAllByText('Data kepegawaian berhasil disinkronkan dari SIMPEG.').length).toBeGreaterThanOrEqual(1);

    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    expect(savedUser.nama_lengkap).toBe('I Gede Pratama');
    expect(savedUser.jabatan).toBe('Pranata Komputer Ahli Pertama');
  });

  it('disables Sinkronisasi SIMPEG button and shows hint for non-18-digit NIP accounts like root', async () => {
    mockApiGet.mockResolvedValue(
      buildDashboardResponse({
        nama_lengkap: 'Super Admin BKPSDM',
        nip: 'root',
        jabatan: 'Administrator Sistem',
      })
    );

    renderDashboard();

    expect(await screen.findByText(/Selamat Datang,\s*Super Admin BKPSDM/)).toBeTruthy();

    const syncBtn = screen.getByRole('button', { name: 'Sinkronisasi SIMPEG' });
    expect(syncBtn.disabled).toBe(true);
    expect(screen.getByText('Sinkronisasi SIMPEG hanya tersedia untuk NIP 18 digit angka.')).toBeTruthy();
  });

  it('keeps existing profile data intact and shows error banner when sync fails', async () => {
    mockApiGet.mockResolvedValue(buildDashboardResponse());
    mockApiPost.mockRejectedValue({
      response: {
        status: 502,
        data: { message: 'Server SIMPEG tidak dapat dijangkau atau koneksi timeout.' },
      },
    });

    renderDashboard();

    expect(await screen.findByText(/Selamat Datang,\s*Nama Lama/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Sinkronisasi SIMPEG' }));

    await waitFor(() => {
      expect(screen.getAllByText('Server SIMPEG tidak dapat dijangkau atau koneksi timeout.').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getByText(/Selamat Datang,\s*Nama Lama/)).toBeTruthy();
    expect(screen.getByText('Jabatan Lama')).toBeTruthy();
    expect(screen.getByText('Unit Lama')).toBeTruthy();
  });
});
