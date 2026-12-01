// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import JSZip from 'jszip';

const { mockApiGet, mockApiPost, mockSwalFire } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
  mockApiPost: vi.fn(),
  mockSwalFire: vi.fn(() => Promise.resolve({ isConfirmed: true })),
}));

vi.mock('../../api/axios', () => ({
  default: {
    get: mockApiGet,
    post: mockApiPost,
  },
}));

vi.mock('sweetalert2', () => ({
  default: {
    fire: mockSwalFire,
  },
}));

vi.mock('../../components/AdminLoadingSkeleton', () => ({
  default: () => <div data-testid="loading-skeleton">Loading...</div>,
}));

vi.mock('../../components/AdminBkpsdmProfile', () => ({
  default: () => <div data-testid="admin-profile">Admin</div>,
}));

vi.mock('../../utils/auth', () => ({
  logout: vi.fn(),
}));

import MonitoringReports from '../MonitoringReports';

const buildParticipants = (count) =>
  Array.from({ length: count }, (_, idx) => {
    const num = String(idx + 1).padStart(3, '0');
    const nip = `199001012020121${num}`;
    return {
      pendaftaran_id: `pend-${idx + 1}`,
      pengguna_id: `usr-${idx + 1}`,
      nip,
      clean_nip: nip,
      nama_lengkap: `Peserta ${idx + 1}`,
      status_pendaftaran: 'lulus',
      status_tte: 'draft_ready',
    };
  });

const buildZipFile = async (count) => {
  const zip = new JSZip();
  for (let i = 1; i <= count; i++) {
    const num = String(i).padStart(3, '0');
    zip.file(`199001012020121${num}_sign.pdf`, `%PDF-1.4\nSertifikat ${i}\n%%EOF`);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  return new File([blob], `sertifikat_${count}.zip`, { type: 'application/zip' });
};

describe('MonitoringReports Import Sertifikat TTE Rule (Maksimal 60 File ZIP)', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    const participants60 = buildParticipants(60);

    mockApiGet.mockImplementation((url) => {
      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/admin-bkpsdm/riwayat-validasi-sertifikat') {
        return Promise.resolve({
          data: {
            data: { data: [], current_page: 1, last_page: 1, total: 0 },
            stats: { total_validasi: 0, sertifikat_unik: 0, validasi_hari_ini: 0 },
          },
        });
      }
      if (url === '/admin-bkpsdm/laporan/peserta') {
        return Promise.resolve({
          data: {
            data: [],
            meta: { current_page: 1, last_page: 1, per_page: 10, total: 0, from: 0, to: 0 },
            stats: { total_peserta: 60, progres_rata_rata: 100, sertifikat_terbit: 60, tingkat_kelulusan: 100 },
          },
        });
      }
      if (url === '/admin-bkpsdm/laporan/sertifikat/courses-for-import') {
        return Promise.resolve({
          data: {
            data: [
              {
                pembelajaran_id: 99,
                judul_pembelajaran: 'Pelatihan Antikorupsi 60 Peserta',
                nama_komunitas: 'BKPSDM',
                is_tte: true,
                is_kpk: true,
                total_lulus: 60,
              },
            ],
          },
        });
      }
      if (url === '/admin-bkpsdm/laporan/sertifikat/courses/99/participants') {
        return Promise.resolve({
          data: {
            data: {
              pembelajaran_id: 99,
              judul_pembelajaran: 'Pelatihan Antikorupsi 60 Peserta',
              total_peserta_lulus: 60,
              participants: participants60,
            },
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    mockApiPost.mockImplementation((url, formData) => {
      if (url === '/admin-bkpsdm/laporan/sertifikat/import-tte') {
        const uploadedFiles = formData.getAll('files[]');
        const successes = uploadedFiles.map((f) => ({
          filename: f.name,
          nip: f.name.replace('_sign.pdf', ''),
          nama_lengkap: 'Peserta',
          status: 'baru',
        }));
        return Promise.resolve({
          data: {
            status: 'success',
            total_files: uploadedFiles.length,
            success_count: uploadedFiles.length,
            failed_count: 0,
            summary: {
              pembelajaran_id: 99,
              judul_pembelajaran: 'Pelatihan Antikorupsi 60 Peserta',
              total_diproses: uploadedFiles.length,
              berhasil_baru: uploadedFiles.length,
              berhasil_diperbarui: 0,
              total_berhasil: uploadedFiles.length,
              total_gagal: 0,
            },
            successes,
            failures: [],
          },
        });
      }
      return Promise.resolve({ data: {} });
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('membaca semua 60 file PDF di dalam ZIP dan mengirim seluruhnya secara bertahap ke peserta', async () => {
    render(<MonitoringReports onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const importBtn = await screen.findByText('Import Sertifikat TTE');
    fireEvent.click(importBtn);

    await screen.findByText(/Terdapat 60 data peserta lulus/i);

    const zip60 = await buildZipFile(60);
    const fileInput = document.getElementById('tteFileInput');
    fireEvent.change(fileInput, { target: { files: [zip60] } });

    await screen.findByText('Kirim File ke 60 Peserta', {}, { timeout: 5000 });

    fireEvent.click(screen.getByText('Kirim File ke 60 Peserta').closest('button'));

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledTimes(4);
    });

    const totalUploadedCount = mockApiPost.mock.calls.reduce(
      (sum, [, body]) => sum + body.getAll('files[]').length,
      0
    );
    expect(totalUploadedCount).toBe(60);

    await screen.findByText('Ringkasan Hasil Impor TTE');
    expect(
      screen.getByText('Seluruh berkas sertifikat berhasil diverifikasi dan disinkronkan ke akun peserta pelatihan.')
    ).toBeTruthy();
  });

  it('menolak file ZIP yang berisi lebih dari 60 file sertifikat PDF', async () => {
    render(<MonitoringReports onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const importBtn = await screen.findByText('Import Sertifikat TTE');
    fireEvent.click(importBtn);

    await screen.findByText(/Terdapat 60 data peserta lulus/i);

    const zip61 = await buildZipFile(61);
    const fileInput = document.getElementById('tteFileInput');
    fireEvent.change(fileInput, { target: { files: [zip61] } });

    await waitFor(() => {
      expect(mockSwalFire).toHaveBeenCalledWith(
        expect.objectContaining({
          icon: 'warning',
          title: 'Maksimal 60 File Sertifikat',
        })
      );
    });

    expect(screen.queryByText(/Kirim File ke \d+ Peserta/)).toBeNull();
    expect(mockApiPost).not.toHaveBeenCalled();
  });
});
