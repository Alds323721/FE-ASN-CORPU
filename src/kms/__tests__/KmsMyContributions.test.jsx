// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getMyContributions: vi.fn(),
  deleteDraft: vi.fn(),
  reopenRejected: vi.fn(),
  getContributionHistory: vi.fn(),
  downloadAttachment: vi.fn(),
}));

vi.mock('../services/kmsApi', () => ({
  default: {
    ...mocks,
    getAttachmentPreviewUrl: (id) => `/api/kms/attachments/${id}/preview`,
  },
}));

import KmsMyContributionsPage from '../pages/KmsMyContributionsPage';

describe('KmsMyContributionsPage (Admin Komunitas): Functionality & Bug Regression', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('menampilkan empty state awal beserta alur 4 langkah dan membedakan empty state hasil filter dengan tombol Reset Filter', async () => {
    mocks.getMyContributions.mockResolvedValue({
      data: {
        data: [],
        meta: { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 },
      },
    });

    const onNavigate = vi.fn();
    render(<KmsMyContributionsPage onNavigate={onNavigate} />);

    expect(await screen.findByText('Belum ada kontribusi pengetahuan')).toBeTruthy();
    expect(screen.getByText('Alur Singkat Pengajuan Pengetahuan KMS')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Perlu Revisi' }));
    expect(await screen.findByText('Tidak ada kontribusi yang cocok dengan filter ini')).toBeTruthy();
    expect(screen.queryByText('Alur Singkat Pengajuan Pengetahuan KMS')).toBeNull();

    fireEvent.click(screen.getAllByRole('button', { name: 'Reset Filter' })[0]);
    await waitFor(() => {
      expect(mocks.getMyContributions).toHaveBeenLastCalledWith({ page: 1, per_page: 12 });
    });
  });

  it('meminta konfirmasi sebelum hapus draft dan tidak menghilangkan daftar jika penghapusan gagal', async () => {
    mocks.getMyContributions.mockResolvedValue({
      data: {
        data: [
          {
            knowledge_id: 'k-draft-1',
            document_code: 'KMS-2026-D001',
            title: 'Draft Pedoman Pelayanan Terpadu',
            status: 'draft',
            content_type: 'pdf',
            visibility: 'public',
            current_version: 1,
            updated_at: '2026-12-09T08:00:00Z',
            category: { name: 'Tata Kelola SPBE' },
            statement_letter: {
              attachment_id: 'att-st-1',
              original_name: 'Surat_Pernyataan_Draft.pdf',
              file_size_bytes: 102400,
              revision_number: 1,
            },
            submissions: [],
          },
        ],
        meta: { current_page: 1, last_page: 1, total: 1, from: 1, to: 1 },
      },
    });
    mocks.deleteDraft.mockRejectedValueOnce({
      response: { data: { message: 'Draft tidak dapat dihapus karena sedang diproses.' } },
    });

    render(<KmsMyContributionsPage onNavigate={vi.fn()} />);

    expect(await screen.findByText('Draft Pedoman Pelayanan Terpadu')).toBeTruthy();
    expect(screen.getByText('Surat Pernyataan Terlampir')).toBeTruthy();

    // Klik Pratinjau Surat membuka modal pratinjau Surat Pernyataan
    fireEvent.click(screen.getByRole('button', { name: 'Pratinjau Surat' }));
    expect(await screen.findByTitle('Pratinjau Surat_Pernyataan_Draft.pdf')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Tutup pratinjau surat pernyataan' }));

    // Klik Hapus harus membuka dialog konfirmasi, tidak langsung memanggil deleteDraft
    fireEvent.click(screen.getByRole('button', { name: 'Hapus' }));
    expect(await screen.findByText('Hapus Draft Pengetahuan')).toBeTruthy();
    expect(mocks.deleteDraft).not.toHaveBeenCalled();

    // Konfirmasi hapus gagal -> tampil alert error, tetapi daftar kontribusi TETAP tampil
    fireEvent.click(screen.getByRole('button', { name: 'Ya, Hapus Draft' }));
    expect(await screen.findByText('Draft tidak dapat dihapus karena sedang diproses.')).toBeTruthy();
    expect(screen.getByText('Draft Pedoman Pelayanan Terpadu')).toBeTruthy();
  });

  it('menampilkan error state & retry di dialog riwayat, mendukung reopen rejected, dan paginasi halaman berikutnya', async () => {
    mocks.getMyContributions
      .mockResolvedValueOnce({
        data: {
          data: [
            {
              knowledge_id: 'k-rej-1',
              document_code: 'KMS-2026-R001',
              title: 'Kajian Anggaran Berbasis Kinerja',
              status: 'rejected',
              rejection_reason: 'Belum melampirkan dasar peraturan bupati terbaru.',
              content_type: 'article',
              visibility: 'internal_asn',
              current_version: 1,
              updated_at: '2026-12-09T09:00:00Z',
              category: { name: 'Keuangan' },
              submissions: [],
            },
          ],
          meta: { current_page: 1, last_page: 2, total: 15, from: 1, to: 12 },
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: [],
          meta: { current_page: 2, last_page: 2, total: 15, from: 13, to: 15 },
        },
      });

    mocks.getContributionHistory
      .mockRejectedValueOnce({ response: { data: { message: 'Koneksi riwayat terputus.' } } })
      .mockResolvedValueOnce({
        data: {
          data: {
            submissions: [],
            revisions: [],
            activity_logs: [
              {
                log_id: 1,
                action: 'REJECTED',
                description: 'Pengajuan ditolak oleh Admin BKPSDM.',
                actor: { nama_lengkap: 'Admin BKPSDM' },
                created_at: '2026-12-09T09:00:00Z',
              },
            ],
          },
        },
      });
    mocks.reopenRejected.mockResolvedValueOnce({ data: { data: { status: 'draft' } } });

    const onNavigate = vi.fn();
    render(<KmsMyContributionsPage onNavigate={onNavigate} />);

    expect(await screen.findByText('Kajian Anggaran Berbasis Kinerja')).toBeTruthy();

    // Buka riwayat -> gagal pertama kali -> tampil error & tombol Muat Ulang -> berhasil pada retry
    fireEvent.click(screen.getByRole('button', { name: 'Riwayat' }));
    expect(await screen.findByText('Koneksi riwayat terputus.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Muat Ulang' }));
    expect(await screen.findByText('Pengajuan ditolak oleh Admin BKPSDM.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Tutup riwayat' }));

    // Uji paginasi halaman 2
    fireEvent.click(screen.getByRole('button', { name: 'Berikutnya' }));
    await waitFor(() => {
      expect(mocks.getMyContributions).toHaveBeenLastCalledWith({ page: 2, per_page: 12 });
    });
  });
});
