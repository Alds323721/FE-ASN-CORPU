// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockApiGet, mockApiPost, mockApiPut, mockToastFire, mockSwalFire } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
  mockApiPost: vi.fn(),
  mockApiPut: vi.fn(),
  mockToastFire: vi.fn(),
  mockSwalFire: vi.fn(() => Promise.resolve({ isConfirmed: false })),
}));

vi.mock('../../api/axios', () => ({
  default: {
    get: mockApiGet,
    post: mockApiPost,
    put: mockApiPut,
  },
}));

vi.mock('sweetalert2', () => ({
  default: {
    mixin: () => ({ fire: mockToastFire }),
    fire: mockSwalFire,
  },
}));

vi.mock('../../components/AdminLoadingSkeleton', () => ({
  default: () => <div data-testid="loading-skeleton">Memuat...</div>,
}));

vi.mock('../../components/AdminBkpsdmProfile', () => ({
  default: () => <div data-testid="admin-profile">Admin</div>,
}));

vi.mock('../../utils/auth', () => ({
  getUser: vi.fn(() => ({ pengguna_id: '1', peran: 'admin_bkpsdm', roles: ['admin_bkpsdm'] })),
  getActiveRole: vi.fn(() => 'admin_bkpsdm'),
  setActiveRole: vi.fn(),
  logout: vi.fn(),
}));

import UserManagement from '../UserManagement';

const sampleUsers = [
  {
    pengguna_id: 'u-1',
    nama_lengkap: 'Budi Komunitas',
    nip: '199001012020011001',
    email: 'budi@instansi.go.id',
    peran: 'admin_komunitas',
    roles: ['admin_komunitas'],
    jabatan: 'Analis SDM',
    rumpun_jabatan: 'JF',
    unit_kerja: 'BKPSDM',
    status: 'aktif',
    sudah_aktivasi: true,
  },
  {
    pengguna_id: 'u-2',
    nama_lengkap: 'Siti Sistem',
    nip: '199002022020012002',
    email: 'siti@instansi.go.id',
    peran: 'root',
    roles: ['root'],
    jabatan: 'Pranata Komputer',
    rumpun_jabatan: 'JF',
    unit_kerja: 'Diskominfo',
    status: 'aktif',
    sudah_aktivasi: false,
  },
];

const buildUsersResponse = (data = sampleUsers, metaOverrides = {}) => ({
  data: {
    message: 'Daftar Pengguna',
    data,
    meta: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: data.length,
      from: data.length ? 1 : 0,
      to: data.length,
      ...metaOverrides,
    },
    stats: {
      total: 10,
      aktif: 8,
      admin_komunitas: 2,
      belum_aktivasi: 3,
    },
  },
});

describe('UserManagement role filter buttons', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApiGet.mockImplementation((url) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [] } });
      }
      return Promise.resolve(buildUsersResponse());
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('renders Belum Aktivasi and all 3 admin role filter buttons with aria-pressed="false"', async () => {
    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const belumBtn = await screen.findByRole('button', { name: 'Filter: Belum Aktivasi' });
    const komunitasBtn = screen.getByRole('button', { name: 'Filter: Admin Komunitas' });
    const bkpsdmBtn = screen.getByRole('button', { name: 'Filter: Admin BKPSDM' });
    const sistemBtn = screen.getByRole('button', { name: 'Filter: Admin Sistem' });

    expect(belumBtn.getAttribute('aria-pressed')).toBe('false');
    expect(komunitasBtn.getAttribute('aria-pressed')).toBe('false');
    expect(bkpsdmBtn.getAttribute('aria-pressed')).toBe('false');
    expect(sistemBtn.getAttribute('aria-pressed')).toBe('false');
  });

  it('supports single, multi-select admin role filters, combined Belum Aktivasi, and Reset Filter', async () => {
    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const komunitasBtn = await screen.findByRole('button', { name: 'Filter: Admin Komunitas' });
    fireEvent.click(komunitasBtn);

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith(
        '/admin-bkpsdm/pengguna',
        expect.objectContaining({
          params: expect.objectContaining({ page: 1, per_page: 20, peran: 'admin_komunitas' }),
        })
      );
    });
    expect(screen.getByRole('button', { name: 'Filter Aktif: Admin Komunitas' }).getAttribute('aria-pressed')).toBe('true');

    const bkpsdmBtn = screen.getByRole('button', { name: 'Filter: Admin BKPSDM' });
    fireEvent.click(bkpsdmBtn);

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith(
        '/admin-bkpsdm/pengguna',
        expect.objectContaining({
          params: expect.objectContaining({ page: 1, peran: 'admin_komunitas,admin_bkpsdm' }),
        })
      );
    });

    const belumBtn = screen.getByRole('button', { name: 'Filter: Belum Aktivasi' });
    fireEvent.click(belumBtn);

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith(
        '/admin-bkpsdm/pengguna',
        expect.objectContaining({
          params: expect.objectContaining({
            page: 1,
            belum_aktivasi: 1,
            peran: 'admin_komunitas,admin_bkpsdm',
          }),
        })
      );
    });

    const resetBtn = screen.getByRole('button', { name: 'Reset Filter' });
    fireEvent.click(resetBtn);

    await waitFor(() => {
      const lastPenggunaCall = mockApiGet.mock.calls
        .filter(([url]) => url === '/admin-bkpsdm/pengguna')
        .pop();
      expect(lastPenggunaCall[1].params).toEqual({ page: 1, per_page: 20 });
    });
  });

  it('shows accurate empty state with Reset Filter when filtered result is empty', async () => {
    mockApiGet.mockImplementation((url, config) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (config?.params?.peran === 'root') {
        return Promise.resolve(buildUsersResponse([]));
      }
      return Promise.resolve(buildUsersResponse());
    });

    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const sistemBtn = await screen.findByRole('button', { name: 'Filter: Admin Sistem' });
    fireEvent.click(sistemBtn);

    expect(
      await screen.findByText('Tidak ada pengguna yang sesuai dengan filter atau pencarian.')
    ).toBeTruthy();

    const resetButtons = screen.getAllByRole('button', { name: 'Reset Filter' });
    expect(resetButtons.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(resetButtons[resetButtons.length - 1]);

    expect(await screen.findByText('Budi Komunitas')).toBeTruthy();
  });

  it('displays error state with retry button on fetch failure and ignores stale responses', async () => {
    let resolveSlowRequest;
    let callCount = 0;

    mockApiGet.mockImplementation((url, config) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [] } });
      }
      callCount += 1;
      if (config?.params?.peran === 'admin_komunitas') {
        return new Promise((resolve) => {
          resolveSlowRequest = resolve;
        });
      }
      if (config?.params?.peran === 'admin_komunitas,admin_bkpsdm') {
        return Promise.resolve(
          buildUsersResponse([
            {
              ...sampleUsers[0],
              pengguna_id: 'u-bkpsdm',
              nama_lengkap: 'Dewi BKPSDM',
              peran: 'admin_bkpsdm',
              roles: ['admin_bkpsdm'],
            },
          ])
        );
      }
      if (callCount >= 4) {
        return Promise.reject({ response: { data: { message: 'Server error 500' } } });
      }
      return Promise.resolve(buildUsersResponse());
    });

    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const komunitasBtn = await screen.findByRole('button', { name: 'Filter: Admin Komunitas' });
    fireEvent.click(komunitasBtn);

    const bkpsdmBtn = screen.getByRole('button', { name: 'Filter: Admin BKPSDM' });
    fireEvent.click(bkpsdmBtn);

    expect(await screen.findByText('Dewi BKPSDM')).toBeTruthy();

    // Resolve earlier slow request after newer one already succeeded; stale data must not overwrite
    resolveSlowRequest(
      buildUsersResponse([
        {
          ...sampleUsers[0],
          pengguna_id: 'u-stale',
          nama_lengkap: 'Stale Komunitas User',
        },
      ])
    );

    await waitFor(() => {
      expect(screen.queryByText('Stale Komunitas User')).toBeNull();
      expect(screen.getByText('Dewi BKPSDM')).toBeTruthy();
    });

    // Trigger error on next filter toggle
    const sistemBtn = screen.getByRole('button', { name: 'Filter: Admin Sistem' });
    fireEvent.click(sistemBtn);

    expect(await screen.findByText('Server error 500')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Coba Lagi' })).toBeTruthy();
  });

  it('opens Edit Pengguna modal with existing Unit Kerja and submits updated unit_kerja', async () => {
    const testUser = {
      ...sampleUsers[0],
      komunitas_id: 'k-1',
    };

    mockApiGet.mockImplementation((url) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [{ komunitas_id: 'k-1', nama_komunitas: 'Komunitas TI' }] } });
      }
      return Promise.resolve(buildUsersResponse([testUser]));
    });

    mockApiPut.mockResolvedValue({
      data: {
        message: 'Pengguna berhasil diperbarui',
        data: { ...testUser, unit_kerja: 'Dinas Sosial' },
      },
    });

    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);

    expect(await screen.findByText('Budi Komunitas')).toBeTruthy();

    const editBtn = screen.getByTitle('Edit Pengguna');
    fireEvent.click(editBtn);

    expect(await screen.findByText('Edit Pengguna')).toBeTruthy();

    const unitKerjaInput = screen.getByPlaceholderText('Contoh: Dinas Komunikasi dan Informatika');
    expect(unitKerjaInput.value).toBe('BKPSDM');

    fireEvent.change(unitKerjaInput, { target: { value: 'Dinas Sosial' } });
    expect(unitKerjaInput.value).toBe('Dinas Sosial');

    const updateBtn = screen.getByRole('button', { name: 'Update' });
    fireEvent.click(updateBtn);

    await waitFor(() => {
      expect(mockApiPut).toHaveBeenCalledWith(
        '/admin-bkpsdm/pengguna/u-1',
        expect.objectContaining({
          unit_kerja: 'Dinas Sosial',
        })
      );
    });
  });

  it('syncs nama_lengkap without gelar along with jabatan, rumpun_jabatan, and unit_kerja from SIMPEG and submits on Update', async () => {
    const testUser = {
      ...sampleUsers[0],
      komunitas_id: 'k-1',
    };

    mockApiGet.mockImplementation((url) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [{ komunitas_id: 'k-1', nama_komunitas: 'Komunitas TI' }] } });
      }
      if (url === '/admin-bkpsdm/simpeg/pegawai/199001012020011001') {
        return Promise.resolve({
          data: {
            success: true,
            source: 'simpeg',
            data: {
              nip: '199001012020011001',
              nama_lengkap: 'Dr. I Gede Budi Santoso, S.Kom., M.TI.',
              jabatan: 'Pranata Komputer Ahli Pertama',
              rumpun_jabatan: 'JA',
              unit_kerja: 'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia',
            },
          },
        });
      }
      return Promise.resolve(buildUsersResponse([testUser]));
    });

    mockApiPut.mockResolvedValue({
      data: {
        message: 'Pengguna berhasil diperbarui',
        data: { ...testUser, nama_lengkap: 'I Gede Budi Santoso' },
      },
    });

    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);

    expect(await screen.findByText('Budi Komunitas')).toBeTruthy();

    fireEvent.click(screen.getByTitle('Edit Pengguna'));
    expect(await screen.findByRole('dialog')).toBeTruthy();

    const syncBtn = screen.getByRole('button', { name: 'Sinkronisasi SIMPEG' });
    expect(syncBtn.disabled).toBe(false);

    fireEvent.click(syncBtn);

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith('/admin-bkpsdm/simpeg/pegawai/199001012020011001');
    });

    const jabatanInput = screen.getByLabelText('Jabatan');
    const rumpunSelect = screen.getByLabelText('Rumpun Jabatan');
    const unitKerjaInput = screen.getByLabelText('Unit Kerja');

    await waitFor(() => {
      expect(screen.getByText('I Gede Budi Santoso')).toBeTruthy();
      expect(jabatanInput.value).toBe('Pranata Komputer Ahli Pertama');
      expect(rumpunSelect.value).toBe('JA');
      expect(unitKerjaInput.value).toBe('Badan Kepegawaian dan Pengembangan Sumber Daya Manusia');
    });

    expect(mockToastFire).toHaveBeenCalledWith(
      expect.objectContaining({
        icon: 'success',
      })
    );

    fireEvent.click(screen.getByRole('button', { name: 'Update' }));

    await waitFor(() => {
      expect(mockApiPut).toHaveBeenCalledWith(
        '/admin-bkpsdm/pengguna/u-1',
        expect.objectContaining({
          nama_lengkap: 'I Gede Budi Santoso',
          jabatan: 'Pranata Komputer Ahli Pertama',
          rumpun_jabatan: 'JA',
          unit_kerja: 'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia',
        })
      );
    });
  });

  it('disables Sinkronisasi SIMPEG button when NIP is not 18 digits', async () => {
    const nonStandardNipUser = {
      ...sampleUsers[0],
      pengguna_id: 'u-non18',
      nip: '12345',
      nama_lengkap: 'Non Standar NIP',
    };

    mockApiGet.mockImplementation((url) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [] } });
      }
      return Promise.resolve(buildUsersResponse([nonStandardNipUser]));
    });

    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);
    expect(await screen.findByText('Non Standar NIP')).toBeTruthy();

    fireEvent.click(screen.getByTitle('Edit Pengguna'));
    expect(await screen.findByRole('dialog')).toBeTruthy();

    const syncBtn = screen.getByRole('button', { name: 'Sinkronisasi SIMPEG' });
    expect(syncBtn.disabled).toBe(true);
    expect(screen.getByText('Sinkronisasi SIMPEG memerlukan NIP 18 digit angka.')).toBeTruthy();
  });

  it('preserves existing form values and shows error toast when SIMPEG sync fails', async () => {
    const testUser = {
      ...sampleUsers[0],
      komunitas_id: 'k-1',
    };

    mockApiGet.mockImplementation((url) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [{ komunitas_id: 'k-1', nama_komunitas: 'Komunitas TI' }] } });
      }
      if (url === '/admin-bkpsdm/simpeg/pegawai/199001012020011001') {
        return Promise.reject({
          response: {
            status: 502,
            data: { message: 'Server SIMPEG tidak dapat dijangkau atau koneksi timeout.' },
          },
        });
      }
      return Promise.resolve(buildUsersResponse([testUser]));
    });

    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);
    expect(await screen.findByText('Budi Komunitas')).toBeTruthy();

    fireEvent.click(screen.getByTitle('Edit Pengguna'));
    expect(await screen.findByRole('dialog')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Sinkronisasi SIMPEG' }));

    await waitFor(() => {
      expect(mockToastFire).toHaveBeenCalledWith(
        expect.objectContaining({
          icon: 'error',
          title: 'Server SIMPEG tidak dapat dijangkau atau koneksi timeout.',
        })
      );
    });

    expect(screen.getByLabelText('Jabatan').value).toBe('Analis SDM');
    expect(screen.getByLabelText('Rumpun Jabatan').value).toBe('JF');
    expect(screen.getByLabelText('Unit Kerja').value).toBe('BKPSDM');
  });

  it('disables non-NIP fields in Add modal until SIMPEG check succeeds, strips gelar from nama, and submits clean data', async () => {
    mockApiGet.mockImplementation((url, config) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/admin-bkpsdm/simpeg/pegawai/199508112025061001' && config?.params?.include_name === 1) {
        return Promise.resolve({
          data: {
            success: true,
            source: 'simpeg',
            data: {
              nip: '199508112025061001',
              nama_lengkap: 'Dr. I Gede Pratama, S.Kom., M.TI.',
              jabatan: 'Pranata Komputer Ahli Pertama',
              rumpun_jabatan: 'JF',
              unit_kerja: 'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia',
            },
          },
        });
      }
      return Promise.resolve(buildUsersResponse());
    });

    mockApiPost.mockResolvedValue({
      data: {
        message: 'Pengguna berhasil ditambahkan.',
        data: { pengguna_id: 'u-new' },
      },
    });

    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);
    expect(await screen.findByText('Budi Komunitas')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Tambah Pengguna Baru' }));
    expect(await screen.findByRole('dialog')).toBeTruthy();

    const nipInput = screen.getByLabelText('NIP');
    const namaInput = screen.getByLabelText('Nama Lengkap');
    const emailInput = screen.getByLabelText('Email');
    const jabatanInput = screen.getByLabelText('Jabatan');
    const rumpunSelect = screen.getByLabelText('Rumpun Jabatan');
    const unitKerjaInput = screen.getByLabelText('Unit Kerja');
    const checkBtn = screen.getByRole('button', { name: 'Cek Data SIMPEG' });
    const saveBtn = screen.getByRole('button', { name: 'Simpan' });

    // Sebelum cek SIMPEG, semua field selain NIP dan tombol Simpan harus disabled
    expect(nipInput.disabled).toBe(false);
    expect(checkBtn.disabled).toBe(true);
    expect(namaInput.disabled).toBe(true);
    expect(emailInput.disabled).toBe(true);
    expect(jabatanInput.disabled).toBe(true);
    expect(rumpunSelect.disabled).toBe(true);
    expect(unitKerjaInput.disabled).toBe(true);
    expect(saveBtn.disabled).toBe(true);

    // Masukkan NIP 18 digit -> tombol Cek Data SIMPEG aktif
    fireEvent.change(nipInput, { target: { value: '199508112025061001' } });
    expect(checkBtn.disabled).toBe(false);

    fireEvent.click(checkBtn);

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith(
        '/admin-bkpsdm/simpeg/pegawai/199508112025061001',
        { params: { include_name: 1 } }
      );
    });

    // Kolom dari SIMPEG terisi otomatis (nama tanpa gelar) dan tetap terkunci, sedangkan email & Simpan aktif
    await waitFor(() => {
      expect(namaInput.value).toBe('I Gede Pratama');
      expect(jabatanInput.value).toBe('Pranata Komputer Ahli Pertama');
      expect(rumpunSelect.value).toBe('JF');
      expect(unitKerjaInput.value).toBe('Badan Kepegawaian dan Pengembangan Sumber Daya Manusia');
      expect(emailInput.disabled).toBe(false);
      expect(saveBtn.disabled).toBe(false);
    });

    expect(namaInput.disabled).toBe(true);
    expect(jabatanInput.disabled).toBe(true);
    expect(rumpunSelect.disabled).toBe(true);
    expect(unitKerjaInput.disabled).toBe(true);

    fireEvent.change(emailInput, { target: { value: 'gede.pratama@bulelengkab.go.id' } });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith(
        '/admin-bkpsdm/pengguna',
        expect.objectContaining({
          nip: '199508112025061001',
          nama_lengkap: 'I Gede Pratama',
          email: 'gede.pratama@bulelengkab.go.id',
          jabatan: 'Pranata Komputer Ahli Pertama',
          rumpun_jabatan: 'JF',
          unit_kerja: 'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia',
        })
      );
    });
  });

  it('re-locks fields and clears auto-filled SIMPEG values if NIP is edited after verification', async () => {
    mockApiGet.mockImplementation((url, config) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/admin-bkpsdm/simpeg/pegawai/199508112025061001' && config?.params?.include_name === 1) {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              nip: '199508112025061001',
              nama_lengkap: 'Putu Eka, S.E.',
              jabatan: 'Analis SDM',
              rumpun_jabatan: 'JA',
              unit_kerja: 'BKPSDM',
            },
          },
        });
      }
      return Promise.resolve(buildUsersResponse());
    });

    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);
    expect(await screen.findByText('Budi Komunitas')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Tambah Pengguna Baru' }));
    const nipInput = await screen.findByLabelText('NIP');

    fireEvent.change(nipInput, { target: { value: '199508112025061001' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cek Data SIMPEG' }));

    await waitFor(() => {
      expect(screen.getByLabelText('Nama Lengkap').value).toBe('Putu Eka');
      expect(screen.getByLabelText('Email').disabled).toBe(false);
    });

    // Ubah NIP -> reset data terisi otomatis dan kunci kembali form
    fireEvent.change(nipInput, { target: { value: '199508112025061009' } });

    expect(screen.getByLabelText('Nama Lengkap').value).toBe('');
    expect(screen.getByLabelText('Jabatan').value).toBe('');
    expect(screen.getByLabelText('Unit Kerja').value).toBe('');
    expect(screen.getByLabelText('Email').disabled).toBe(true);
    expect(screen.getByRole('button', { name: 'Simpan' }).disabled).toBe(true);
  });

  it('keeps Add modal fields disabled and shows error banner when SIMPEG NIP check fails', async () => {
    mockApiGet.mockImplementation((url) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/admin-bkpsdm/simpeg/pegawai/199508112025061999') {
        return Promise.reject({
          response: {
            status: 404,
            data: { message: 'Data NIP tidak ditemukan di SIMPEG.' },
          },
        });
      }
      return Promise.resolve(buildUsersResponse());
    });

    render(<UserManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);
    expect(await screen.findByText('Budi Komunitas')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Tambah Pengguna Baru' }));
    const nipInput = await screen.findByLabelText('NIP');

    fireEvent.change(nipInput, { target: { value: '199508112025061999' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cek Data SIMPEG' }));

    await waitFor(() => {
      expect(screen.getAllByText('Data NIP tidak ditemukan di SIMPEG.').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getByLabelText('Email').disabled).toBe(true);
    expect(screen.getByRole('button', { name: 'Simpan' }).disabled).toBe(true);
  });
});
