// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockGet, mockPost, mockDelete, mockSwalFire, mockSwalClose } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
  mockDelete: vi.fn(),
  mockSwalFire: vi.fn(() => Promise.resolve({ isConfirmed: true })),
  mockSwalClose: vi.fn(),
}));

vi.mock('../../api/axios', () => ({
  default: {
    get: mockGet,
    post: mockPost,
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

import RootBackupSertifikatTte from '../RootBackupSertifikatTte';

const sampleOverview = {
  total_signed_records: 5,
  total_physical_valid: 4,
  total_physical_missing: 1,
  total_hash_mismatch: 0,
  total_signed_bytes: 512000,
  total_signed_formatted: '500 KB',
  total_backup_archives: 1,
  total_backup_bytes: 524288,
  total_backup_formatted: '512 KB',
  last_backup_at: '2026-12-10T01:00:00Z',
  free_disk_formatted: '120 GB',
  total_disk_formatted: '256 GB',
  disk_used_percentage: 53.1,
  filter_options: {
    courses: [{ pembelajaran_id: 4, judul_pembelajaran: 'Pelatihan Antikorupsi', total_signed: 5 }],
    communities: [{ komunitas_id: 2, nama_komunitas: 'Komunitas Integritas', total_signed: 5 }],
  },
};

const sampleBackupItem = {
  backup_tte_id: 11,
  nama_file: 'backup_sertifikat_tte_semua_2026_12_10.zip',
  ukuran_bytes: 524288,
  ukuran_formatted: '512 KB',
  cakupan: 'semua',
  label_cakupan: 'Seluruh Sertifikat ber-TTE',
  total_sertifikat_terdata: 5,
  total_berkas_dikemas: 4,
  total_berkas_hilang: 1,
  total_hash_mismatch: 0,
  tipe_backup: 'manual',
  status: 'sukses',
  checksum_hash: 'abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
  file_exists: true,
  dibuat_pada: '2026-12-10T01:00:00Z',
  dibuat_oleh: { nama_lengkap: 'Admin System' },
  ringkasan_json: {
    courses: [{ pembelajaran_id: 4, judul_pembelajaran: 'Pelatihan Antikorupsi', nama_komunitas: 'Komunitas Integritas', dikemas: 4, hilang: 1 }],
    anomalies: [],
  },
};

describe('RootBackupSertifikatTte', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // JSDOM belum mengimplementasikan HTMLDialogElement.showModal secara native
    if (typeof HTMLDialogElement !== 'undefined') {
      HTMLDialogElement.prototype.showModal = vi.fn(function () {
        this.open = true;
      });
      HTMLDialogElement.prototype.close = vi.fn(function () {
        this.open = false;
        this.dispatchEvent(new Event('close'));
      });
    }
  });

  afterEach(() => {
    cleanup();
  });

  it('merender ringkasan metrik real, tabel arsip, serta membuka dialog buat backup dan detail', async () => {
    mockGet.mockImplementation((url) => {
      if (url === '/root/backup-sertifikat-tte') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: { current_page: 1, last_page: 1, total: 1, data: [sampleBackupItem] },
            overview: sampleOverview,
          },
        });
      }
      return Promise.resolve({ data: { status: 'success', data: { current_page: 1, last_page: 1, total: 0, data: [] } } });
    });

    mockPost.mockResolvedValue({
      data: {
        status: 'success',
        message: 'Arsip valid dan utuh.',
        data: { status: 'valid', is_valid: true, verified_at: '2026-12-10T02:00:00Z' },
      },
    });

    render(<RootBackupSertifikatTte />);

    await waitFor(() => {
      expect(screen.getByText('backup_sertifikat_tte_semua_2026_12_10.zip')).toBeTruthy();
    });

    expect(screen.getByText('1 Berkas Hilang')).toBeTruthy();

    // Klik Detail -> membuka native dialog detail
    fireEvent.click(screen.getByRole('button', { name: /Detail/i }));
    await waitFor(() => {
      expect(screen.getByText('Detail Arsip Backup Sertifikat ber-TTE')).toBeTruthy();
    });

    // Klik Verifikasi SHA-256
    fireEvent.click(screen.getByRole('button', { name: /Verifikasi SHA-256/i }));
    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/root/backup-sertifikat-tte/11/verify');
    });

    // Klik Tutup dialog detail lalu buka dialog Buat Arsip Backup
    fireEvent.click(screen.getByRole('button', { name: 'Tutup' }));
    fireEvent.click(screen.getByRole('button', { name: /Buat Arsip Backup/i }));

    await waitFor(() => {
      expect(screen.getByText('Buat Arsip Backup Sertifikat ber-TTE')).toBeTruthy();
    });
  });

  it('berpindah ke tab Audit Berkas dengan filter missing saat klik tombol anomali', async () => {
    mockGet.mockImplementation((url) => {
      if (url === '/root/backup-sertifikat-tte') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: { current_page: 1, last_page: 1, total: 0, data: [] },
            overview: sampleOverview,
          },
        });
      }
      if (url === '/root/backup-sertifikat-tte/certificates') {
        return Promise.resolve({
          data: {
            status: 'success',
            data: {
              current_page: 1,
              last_page: 1,
              total: 1,
              data: [
                {
                  sertifikat_id: 'cert-1',
                  nomor_sertifikat: '800/0002/XII/BKPSDM/2026',
                  nip: '199202022019011002',
                  nama_lengkap: 'Peserta Hilang',
                  unit_kerja: 'BKPSDM',
                  judul_pembelajaran: 'Pelatihan Antikorupsi',
                  nama_komunitas: 'Komunitas Integritas',
                  physical_status: 'missing',
                  size_formatted: '0 B',
                  ditandatangani_pada: '2026-12-09T09:00:00Z',
                },
              ],
            },
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    render(<RootBackupSertifikatTte />);

    await waitFor(() => {
      expect(screen.getByText('1 Berkas Hilang')).toBeTruthy();
    });

    fireEvent.click(screen.getByText('1 Berkas Hilang'));

    await waitFor(() => {
      expect(screen.getByText('Peserta Hilang')).toBeTruthy();
      expect(screen.getByText('199202022019011002')).toBeTruthy();
    });
  });

  it('menampilkan error state dengan tombol muat ulang saat API gagal', async () => {
    mockGet.mockRejectedValue({
      response: { data: { message: 'Koneksi ke server backup terputus.' } },
    });

    render(<RootBackupSertifikatTte />);

    await waitFor(() => {
      expect(screen.getByText('Koneksi ke server backup terputus.')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Coba Muat Ulang' })).toBeTruthy();
    });
  });
});
