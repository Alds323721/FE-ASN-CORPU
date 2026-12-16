// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const {
  mockGet,
  mockPost,
  mockPut,
  mockPatch,
  mockDelete,
  mockSwalFire,
  mockSwalClose,
} = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
  mockPut: vi.fn(),
  mockPatch: vi.fn(),
  mockDelete: vi.fn(),
  mockSwalFire: vi.fn(() => Promise.resolve({ isConfirmed: true })),
  mockSwalClose: vi.fn(),
}));

vi.mock('../../api/axios', () => ({
  default: {
    defaults: { baseURL: 'http://localhost:8000/api' },
    get: mockGet,
    post: mockPost,
    put: mockPut,
    patch: mockPatch,
    delete: mockDelete,
  },
}));

vi.mock('sweetalert2', () => ({
  default: {
    mixin: () => ({
      fire: mockSwalFire,
    }),
    fire: mockSwalFire,
    close: mockSwalClose,
    showLoading: vi.fn(),
    stopTimer: vi.fn(),
    resumeTimer: vi.fn(),
  },
}));

vi.mock('../../components/AdminBkpsdmProfile', () => ({
  default: () => <div data-testid="admin-profile-stub" />,
}));

import RootApiClients from '../RootApiClients';
import RootSidebar from '../components/RootSidebar';

const sampleScopes = [
  {
    key: 'integration:ping',
    group: 'Umum',
    label: 'Uji Koneksi & Identitas Client',
    description: 'Mengakses endpoint ping untuk verifikasi token.',
  },
  {
    key: 'kursus:read',
    group: 'Pembelajaran',
    label: 'Baca Katalog Pembelajaran',
    description: 'Membaca daftar kursus terpublikasi.',
  },
];

const sampleClient = {
  client_id: 1,
  nama_aplikasi: 'SIMPEG Buleleng',
  kode_aplikasi: 'simpeg-buleleng',
  instansi_pemilik: 'BKPSDM Kab. Buleleng',
  pic_nama: 'Komang Adi',
  pic_kontak: '081234567890',
  deskripsi: 'Integrasi data JP ASN',
  token_prefix: 'corpu_app_8f3a1c',
  scopes: ['integration:ping', 'kursus:read'],
  status: 'aktif',
  terakhir_digunakan_pada: '2026-12-15T08:00:00Z',
};

describe('RootApiClients', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    if (typeof HTMLDialogElement !== 'undefined') {
      HTMLDialogElement.prototype.showModal = vi.fn(function () {
        this.open = true;
      });
      HTMLDialogElement.prototype.close = vi.fn(function () {
        this.open = false;
        this.dispatchEvent(new Event('close'));
      });
    }
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: vi.fn(() => Promise.resolve()),
      },
      configurable: true,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('merender summary, daftar client, dan state kosong/error', async () => {
    mockGet.mockImplementation((url) => {
      if (url === '/root/api-clients/scopes') {
        return Promise.resolve({ data: { status: 'success', data: sampleScopes } });
      }
      if (url === '/root/api-clients') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: { current_page: 1, last_page: 1, total: 1, data: [sampleClient] },
            summary: { total: 1, aktif: 1, nonaktif: 0 },
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    render(<RootApiClients />);

    expect(await screen.findByText('SIMPEG Buleleng')).toBeTruthy();
    expect(screen.getByText('simpeg-buleleng')).toBeTruthy();
    expect(screen.getByText('corpu_app_8f3a1c...')).toBeTruthy();
    expect(screen.getByText('Total Client Terdaftar')).toBeTruthy();
    expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(2);
  });

  it('menampilkan error state dan empty state dengan benar', async () => {
    mockGet.mockImplementation((url) => {
      if (url === '/root/api-clients/scopes') {
        return Promise.resolve({ data: { status: 'success', data: sampleScopes } });
      }
      return Promise.reject({ response: { data: { message: 'Koneksi ke server gagal.' } } });
    });

    render(<RootApiClients />);
    expect(await screen.findByText('Koneksi ke server gagal.')).toBeTruthy();

    mockGet.mockImplementation((url) => {
      if (url === '/root/api-clients/scopes') {
        return Promise.resolve({ data: { status: 'success', data: sampleScopes } });
      }
      return Promise.resolve({
        data: {
          status: 'success',
          data: { current_page: 1, last_page: 1, total: 0, data: [] },
          summary: { total: 0, aktif: 0, nonaktif: 0 },
        },
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Coba Muat Ulang' }));
    expect(await screen.findByText('Belum ada aplikasi client API yang didaftarkan.')).toBeTruthy();
  });

  it('membuat client baru, auto-suggest kode, dan menampilkan modal reveal token', async () => {
    mockGet.mockImplementation((url) => {
      if (url === '/root/api-clients/scopes') {
        return Promise.resolve({ data: { status: 'success', data: sampleScopes } });
      }
      return Promise.resolve({
        data: {
          status: 'success',
          data: { current_page: 1, last_page: 1, total: 0, data: [] },
          summary: { total: 0, aktif: 0, nonaktif: 0 },
        },
      });
    });

    const plainToken = 'corpu_app_0123456789abcdef0123456789abcdef0123456789abcdef';
    mockPost.mockResolvedValue({
      data: {
        status: 'success',
        data: {
          client_id: 7,
          nama_aplikasi: 'Portal E-Kinerja',
          kode_aplikasi: 'portal-e-kinerja',
          token_prefix: 'corpu_app_012345',
          scopes: ['integration:ping', 'kursus:read'],
          status: 'aktif',
        },
        plain_token: plainToken,
      },
    });

    render(<RootApiClients />);

    await screen.findByText('Belum ada aplikasi client API yang didaftarkan.');
    fireEvent.click(screen.getByRole('button', { name: /Daftarkan Client$/i }));

    const namaInput = screen.getByLabelText(/Nama Aplikasi/i);
    fireEvent.change(namaInput, { target: { value: 'Portal E-Kinerja' } });

    const kodeInput = screen.getByLabelText(/Kode Aplikasi/i);
    expect(kodeInput.value).toBe('portal-e-kinerja');

    const kursusCheckbox = screen.getByLabelText(/Baca Katalog Pembelajaran/i);
    fireEvent.click(kursusCheckbox);

    fireEvent.click(screen.getByRole('button', { name: 'Daftarkan & Terbitkan Token' }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/root/api-clients', expect.objectContaining({
        nama_aplikasi: 'Portal E-Kinerja',
        kode_aplikasi: 'portal-e-kinerja',
        scopes: ['integration:ping', 'kursus:read'],
      }));
    });

    expect(await screen.findByText(plainToken)).toBeTruthy();
    expect(screen.getByText(/curl -H "Authorization: Bearer corpu_app_0123456789abcdef/i)).toBeTruthy();
  });

  it('menangani toggle status, regenerate token, dan hapus client', async () => {
    mockGet.mockImplementation((url) => {
      if (url === '/root/api-clients/scopes') {
        return Promise.resolve({ data: { status: 'success', data: sampleScopes } });
      }
      return Promise.resolve({
        data: {
          status: 'success',
          data: { current_page: 1, last_page: 1, total: 1, data: [sampleClient] },
          summary: { total: 1, aktif: 1, nonaktif: 0 },
        },
      });
    });

    mockPatch.mockResolvedValue({
      data: {
        status: 'success',
        message: 'Status diubah.',
        data: { ...sampleClient, status: 'nonaktif' },
      },
    });

    const newPlainToken = 'corpu_app_fedcba9876543210fedcba9876543210fedcba9876543210';
    mockPost.mockResolvedValue({
      data: {
        status: 'success',
        data: { ...sampleClient, token_prefix: 'corpu_app_fedcba' },
        plain_token: newPlainToken,
      },
    });

    mockDelete.mockResolvedValue({
      data: { status: 'success', message: 'Dihapus.' },
    });

    render(<RootApiClients />);
    await screen.findByText('SIMPEG Buleleng');

    fireEvent.click(screen.getByRole('button', { name: 'Nonaktifkan SIMPEG Buleleng' }));
    await waitFor(() => {
      expect(mockPatch).toHaveBeenCalledWith('/root/api-clients/1/toggle-status');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Terbitkan ulang token untuk SIMPEG Buleleng' }));
    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/root/api-clients/1/regenerate-token');
    });
    expect(await screen.findByText(newPlainToken)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Saya Sudah Menyimpan Token' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hapus SIMPEG Buleleng' }));
    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith('/root/api-clients/1');
    });
  });

  it('menampilkan item Manajemen API Token di RootSidebar dan menavigasi ke root-api-clients', () => {
    const onNavigate = vi.fn();
    render(<RootSidebar currentRoute="admin-system" onNavigate={onNavigate} isOpen={false} setIsOpen={vi.fn()} />);

    const navButton = screen.getByRole('button', { name: 'Manajemen API Token' });
    fireEvent.click(navButton);

    expect(onNavigate).toHaveBeenCalledWith('root-api-clients');
  });
});
