// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  getAdminDashboard: vi.fn(),
  getAdminActivityLogs: vi.fn(),
  getAdminSubmissions: vi.fn(),
  getAdminSubmissionDetail: vi.fn(),
  requestRevision: vi.fn(),
  rejectSubmission: vi.fn(),
  archiveKnowledge: vi.fn(),
  getAdminCategories: vi.fn(),
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  deleteCategory: vi.fn(),
  getAdminReviewers: vi.fn(),
  getReviewerCandidates: vi.fn(),
  addReviewer: vi.fn(),
  updateReviewer: vi.fn(),
  getAdminGuidelines: vi.fn(),
  updateAdminGuideline: vi.fn(),
  updateAdminSettings: vi.fn(),
  downloadAttachment: vi.fn(),
}));

vi.mock('../services/kmsApi', () => ({
  default: {
    ...mocks,
    getAttachmentPreviewUrl: (id) => `/api/kms/attachments/${id}/preview`,
  },
}));

import KmsAdminDashboardPage from '../pages/admin/KmsAdminDashboardPage';
import KmsAdminSubmissionsPage from '../pages/admin/KmsAdminSubmissionsPage';
import KmsAdminTaxonomyPage from '../pages/admin/KmsAdminTaxonomyPage';
import KmsAdminGuidelinesPage from '../pages/admin/KmsAdminGuidelinesPage';

const adminAuth = {
  authenticated: true,
  loadingCapabilities: false,
  isAdminBkpsdm: true,
  user: { pengguna_id: 'admin-1', nama_lengkap: 'Super Admin BKPSDM' },
};

describe('KMS Admin BKPSDM 4 Features: Functionality & Regression Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState({}, '', '/kms/admin');
  });

  afterEach(() => {
    cleanup();
  });

  it('KmsAdminDashboardPage memisahkan fetch dashboard & log, memvalidasi rentang tanggal, dan menavigasi KPI', async () => {
    mocks.getAdminDashboard.mockResolvedValue({
      data: {
        data: {
          summary: {
            total_all: 12,
            pending_triage: 3,
            under_review: 2,
            revision_requested: 1,
            approved_waiting_publish: 1,
            published: 5,
            rejected: 0,
            archived: 0,
            total_views: 420,
            total_downloads: 88,
            active_reviewers: 4,
            active_categories: 5,
          },
          top_knowledge: [
            {
              knowledge_id: 'k-top-1',
              slug: 'sop-spbe',
              title: 'SOP Implementasi SPBE Daerah',
              category: { name: 'Tata Kelola SPBE' },
              contributor: { nama_lengkap: 'Made Suta' },
              views_count: 180,
              downloads_count: 42,
            },
          ],
        },
      },
    });
    mocks.getAdminActivityLogs.mockResolvedValue({
      data: {
        data: [
          {
            log_id: 10,
            action: 'PUBLISHED',
            description: 'Memublikasikan SOP Implementasi SPBE Daerah.',
            actor: { nama_lengkap: 'Admin BKPSDM' },
            actor_role: 'admin_bkpsdm',
            from_status: 'approved',
            to_status: 'published',
            created_at: '2026-12-09T09:00:00Z',
          },
        ],
        meta: { current_page: 1, last_page: 1, total: 1, from: 1, to: 1 },
      },
    });

    const onNavigate = vi.fn();
    render(<KmsAdminDashboardPage auth={adminAuth} onNavigate={onNavigate} />);

    expect(await screen.findByText('SOP Implementasi SPBE Daerah')).toBeTruthy();
    expect(mocks.getAdminDashboard).toHaveBeenCalledTimes(1);
    expect(mocks.getAdminActivityLogs).toHaveBeenCalledTimes(1);

    // Filter audit log tidak boleh memuat ulang endpoint dashboard
    fireEvent.change(screen.getByLabelText('Jenis Aksi'), { target: { value: 'PUBLISHED' } });
    await waitFor(() => {
      expect(mocks.getAdminActivityLogs).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'PUBLISHED', page: 1, per_page: 15 })
      );
    });
    expect(mocks.getAdminDashboard).toHaveBeenCalledTimes(1);

    // Validasi rentang tanggal terbalik
    fireEvent.change(screen.getByLabelText('Dari Tanggal'), { target: { value: '2026-12-10' } });
    fireEvent.change(screen.getByLabelText('Sampai Tanggal'), { target: { value: '2026-12-01' } });
    expect(await screen.findByText(/Tanggal mulai tidak boleh lebih akhir/)).toBeTruthy();

    // Klik kartu KPI menavigasi dengan filter status
    fireEvent.click(screen.getAllByRole('button', { name: /Menunggu Pemeriksaan Admin/ })[0]);
    expect(onNavigate).toHaveBeenCalledWith('/kms/admin/submissions?status=submitted');
  });

  it('KmsAdminSubmissionsPage membaca query status awal, memvalidasi catatan revisi/tolak, dan mengarsipkan dengan alasan', async () => {
    window.history.replaceState({}, '', '/kms/admin/submissions?status=under_review');
    mocks.getAdminCategories.mockResolvedValue({ data: { data: [{ category_id: 1, name: 'SPBE' }] } });
    mocks.getAdminSubmissions.mockResolvedValue({
      data: {
        data: [],
        meta: { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 },
      },
    });

    const { unmount } = render(<KmsAdminSubmissionsPage onNavigate={vi.fn()} />);

    await waitFor(() => {
      expect(mocks.getAdminSubmissions).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'under_review', page: 1, per_page: 12 })
      );
    });
    unmount();

    // Detail view: validasi catatan < 10 karakter + konfirmasi tolak + ringkasan review SME
    mocks.getAdminSubmissionDetail.mockResolvedValue({
      data: {
        data: {
          submission_id: 'sub-20',
          submission_cycle: 1,
          revision_number: 1,
          status: 'under_review',
          reviews: [
            {
              review_id: 'rev-1',
              status: 'completed',
              recommendation: 'revise',
              evaluation_scores: { originalitas: 4, validitas: 3, relevansi: 5, struktur: 4 },
              notes: 'Perlu rujukan regulasi terbaru.',
              reviewer: { nama_lengkap: 'Dr. Komang', jabatan: 'Analis Kebijakan' },
            },
          ],
          knowledge: {
            knowledge_id: 'k-20',
            document_code: 'KMS-2026-0020',
            title: 'Kajian Transformasi Digital',
            summary: 'Ringkasan kajian.',
            status: 'under_review',
            content_type: 'article',
            visibility: 'public',
            content_body: '<p>Isi kajian.</p>',
            contributor: { nama_lengkap: 'Wayan', unit_kerja: 'Diskominfo' },
            revisions: [],
            activity_logs: [],
          },
        },
        active_reviewers: [],
      },
    });
    mocks.rejectSubmission.mockResolvedValueOnce({ data: { data: { status: 'rejected' } } });

    render(<KmsAdminSubmissionsPage submissionId="sub-20" onNavigate={vi.fn()} />);

    expect(await screen.findByText('Dr. Komang')).toBeTruthy();
    expect(screen.getByText('Direkomendasikan Revisi')).toBeTruthy();

    // Klik Minta Revisi tanpa catatan 10 karakter harus diblokir di sisi klien
    fireEvent.click(screen.getByRole('button', { name: 'Minta Revisi' }));
    expect(await screen.findByText(/wajib diisi minimal 10 karakter/)).toBeTruthy();
    expect(mocks.requestRevision).not.toHaveBeenCalled();

    // Isi catatan >= 10 karakter lalu Tolak Pengajuan -> buka dialog konfirmasi -> konfirmasi
    fireEvent.change(screen.getByLabelText(/Catatan Keputusan/), {
      target: { value: 'Substansi materi belum memenuhi standar regulasi daerah.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Tolak Pengajuan' }));
    expect(await screen.findByText('Konfirmasi Penolakan Pengajuan')).toBeTruthy();
    expect(mocks.rejectSubmission).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Ya, Tolak Pengajuan' }));
    await waitFor(() => {
      expect(mocks.rejectSubmission).toHaveBeenCalledWith(
        'sub-20',
        'Substansi materi belum memenuhi standar regulasi daerah.'
      );
    });
  });

  it('KmsAdminSubmissionsPage menyediakan input alasan pengarsipan pada konten terpublikasi dan mengirimkannya setelah konfirmasi', async () => {
    mocks.getAdminSubmissionDetail.mockResolvedValue({
      data: {
        data: {
          submission_id: 'sub-pub',
          submission_cycle: 1,
          revision_number: 1,
          status: 'published',
          reviews: [],
          knowledge: {
            knowledge_id: 'k-pub',
            document_code: 'KMS-2026-0099',
            title: 'Pedoman Layanan Terbit',
            summary: 'Ringkasan pedoman.',
            status: 'published',
            content_type: 'article',
            visibility: 'public',
            content_body: '<p>Isi pedoman.</p>',
            contributor: { nama_lengkap: 'Made', unit_kerja: 'BKPSDM' },
            revisions: [],
            activity_logs: [],
          },
        },
        active_reviewers: [],
      },
    });
    mocks.archiveKnowledge.mockResolvedValueOnce({ data: { data: { status: 'archived' } } });

    render(<KmsAdminSubmissionsPage submissionId="sub-pub" onNavigate={vi.fn()} />);

    const archiveInput = await screen.findByLabelText(/Alasan Pengarsipan/);
    fireEvent.change(archiveInput, { target: { value: 'Digantikan oleh pedoman tahun 2027.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Arsipkan Pengetahuan' }));
    expect(await screen.findByText('Konfirmasi Pengarsipan Pengetahuan')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Ya, Arsipkan' }));
    await waitFor(() => {
      expect(mocks.archiveKnowledge).toHaveBeenCalledWith('k-pub', 'Digantikan oleh pedoman tahun 2027.');
    });
  });

  it('KmsAdminTaxonomyPage tidak me-reload halaman saat memilih kandidat ASN serta mendukung edit dan konfirmasi hapus kategori', async () => {
    mocks.getAdminCategories.mockResolvedValue({
      data: {
        data: [
          { category_id: 1, name: 'Tata Kelola SPBE', description: 'Digital', is_active: true, knowledge_count: 0 },
          { category_id: 2, name: 'Kepegawaian ASN', description: 'SDM', is_active: true, knowledge_count: 3 },
        ],
      },
    });
    mocks.getAdminReviewers.mockResolvedValue({ data: { data: [] } });
    mocks.getReviewerCandidates.mockResolvedValue({
      data: {
        data: [
          { pengguna_id: 'u-1', nama_lengkap: 'Putu Adi', nip: '19900101', jabatan: 'Pranata', unit_kerja: 'BKPSDM' },
          { pengguna_id: 'u-2', nama_lengkap: 'Kadek Sari', nip: '19910202', jabatan: 'Analis', unit_kerja: 'Bappeda' },
        ],
      },
    });
    mocks.updateCategory.mockResolvedValueOnce({ data: { data: {} } });
    mocks.deleteCategory.mockResolvedValueOnce({ data: { message: 'deleted' } });

    render(<KmsAdminTaxonomyPage onNavigate={vi.fn()} />);

    expect(await screen.findByText('Tata Kelola SPBE')).toBeTruthy();
    expect(mocks.getAdminCategories).toHaveBeenCalledTimes(1);

    // Kategori yang masih dipakai (knowledge_count > 0) tombol hapusnya dinonaktifkan
    const disabledDeleteBtn = screen.getByRole('button', { name: /Kategori Kepegawaian ASN tidak dapat dihapus/ });
    expect(disabledDeleteBtn.disabled).toBe(true);

    // Edit kategori via dialog
    fireEvent.click(screen.getByRole('button', { name: 'Ubah kategori Tata Kelola SPBE' }));
    const editInput = await screen.findByLabelText(/Nama Kategori \*/i, { selector: '#kms-edit-cat-name' });
    fireEvent.change(editInput, { target: { value: 'Tata Kelola SPBE & Data' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Perubahan' }));
    await waitFor(() => {
      expect(mocks.updateCategory).toHaveBeenCalledWith(1, {
        name: 'Tata Kelola SPBE & Data',
        description: 'Digital',
      });
    });

    // Hapus kategori melalui dialog konfirmasi
    fireEvent.click(screen.getByRole('button', { name: 'Hapus kategori Tata Kelola SPBE' }));
    expect(await screen.findByText('Hapus Kategori Pengetahuan')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ya, Hapus Kategori' }));
    await waitFor(() => {
      expect(mocks.deleteCategory).toHaveBeenCalledWith(1);
    });

    // Pindah ke tab Roster Reviewer SME dan ganti kandidat tidak boleh memicu reload getAdminCategories/getAdminReviewers
    const catCallsBefore = mocks.getAdminCategories.mock.calls.length;
    fireEvent.click(screen.getByRole('tab', { name: /Roster Reviewer SME/ }));
    const candSelect = await screen.findByLabelText(/Pilih ASN/);
    fireEvent.change(candSelect, { target: { value: 'u-2' } });
    expect(await screen.findByText(/NIP: 19910202/)).toBeTruthy();
    expect(mocks.getAdminCategories).toHaveBeenCalledTimes(catCallsBefore);
  });

  it('KmsAdminGuidelinesPage tidak menghapus suntingan settings saat berpindah tab, melindungi perubahan belum disimpan, dan memvalidasi durasi video', async () => {
    mocks.getAdminGuidelines.mockResolvedValue({
      data: {
        data: {
          guidelines: [
            { section_key: 'general', title: 'Panduan Umum', subtitle: 'Sub 1', content_body: 'Isi panduan umum yang jelas.', checklist_items: ['Poin A'] },
            { section_key: 'pdf_guide', title: 'Panduan PDF', subtitle: 'Sub 2', content_body: 'Isi panduan PDF yang lengkap.', checklist_items: ['Poin B'] },
          ],
          settings: [
            { setting_key: 'pdf_max_size_kb', typed_value: 10240 },
            { setting_key: 'thumbnail_max_size_kb', typed_value: 2048 },
            { setting_key: 'max_attachments_per_knowledge', typed_value: 5 },
            { setting_key: 'video_min_duration_minutes', typed_value: 2 },
            { setting_key: 'video_max_duration_minutes', typed_value: 60 },
            { setting_key: 'video_min_resolution', typed_value: '720p (1280x720)' },
            { setting_key: 'video_aspect_ratio', typed_value: '16:9' },
          ],
        },
      },
    });
    mocks.updateAdminSettings.mockResolvedValueOnce({ data: { data: {} } });

    render(<KmsAdminGuidelinesPage onNavigate={vi.fn()} />);

    const thumbInput = await screen.findByLabelText('Ukuran Maksimal Thumbnail (KB)');
    fireEvent.change(thumbInput, { target: { value: '4096' } });

    // Pindah tab panduan tanpa mengubah panduan -> tidak boleh re-fetch API & nilai thumbnail tetap 4096!
    fireEvent.click(screen.getByRole('tab', { name: /Panduan PDF/ }));
    expect(mocks.getAdminGuidelines).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Ukuran Maksimal Thumbnail (KB)').value).toBe('4096');

    // Sunting panduan lalu coba pindah tab -> tampilkan dialog perlindungan perubahan belum disimpan
    fireEvent.change(screen.getByLabelText(/Judul Bagian/), { target: { value: 'Panduan PDF Diubah' } });
    fireEvent.click(screen.getByRole('tab', { name: /Panduan Umum/ }));
    expect(await screen.findByText('Perubahan Panduan Belum Disimpan')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Tetap di Bagian Ini' }));

    // Uji mode Pratinjau langsung
    fireEvent.click(screen.getByRole('tab', { name: 'Pratinjau' }));
    expect(await screen.findByText('Panduan PDF Diubah')).toBeTruthy();
    expect(screen.getByText('Poin B')).toBeTruthy();

    // Validasi lintas kolom: durasi min >= durasi maks harus diblokir
    fireEvent.change(screen.getByLabelText('Durasi Min (Menit)'), { target: { value: '60' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Standar Teknis' }));
    expect(await screen.findByText(/Durasi minimal video harus lebih kecil/)).toBeTruthy();
    expect(mocks.updateAdminSettings).not.toHaveBeenCalled();

    // Perbaiki durasi lalu simpan -> payload menyertakan thumbnail_max_size_kb: 4096
    fireEvent.change(screen.getByLabelText('Durasi Min (Menit)'), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Standar Teknis' }));
    await waitFor(() => {
      expect(mocks.updateAdminSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          thumbnail_max_size_kb: 4096,
          video_min_duration_minutes: 3,
        })
      );
    });
  });
});
