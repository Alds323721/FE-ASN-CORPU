// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const {
  mockGetCategories,
  mockGetGuidelines,
  mockCreateDraft,
  mockGetContributionDetail,
  mockUpdateContribution,
  mockSubmitContribution,
  mockResubmitContribution,
  mockGetMyContributions,
  mockDeleteDraft,
  mockGetReviewerAssignmentDetail,
  mockEvaluateReview,
  mockGetAdminSubmissions,
  mockGetAdminSubmissionDetail,
  mockApproveSubmission,
  mockGetAdminGuidelines,
  mockUpdateAdminSettings,
} = vi.hoisted(() => ({
  mockGetCategories: vi.fn(),
  mockGetGuidelines: vi.fn(),
  mockCreateDraft: vi.fn(),
  mockGetContributionDetail: vi.fn(),
  mockUpdateContribution: vi.fn(),
  mockSubmitContribution: vi.fn(),
  mockResubmitContribution: vi.fn(),
  mockGetMyContributions: vi.fn(),
  mockDeleteDraft: vi.fn(),
  mockGetReviewerAssignmentDetail: vi.fn(),
  mockEvaluateReview: vi.fn(),
  mockGetAdminSubmissions: vi.fn(),
  mockGetAdminSubmissionDetail: vi.fn(),
  mockApproveSubmission: vi.fn(),
  mockGetAdminGuidelines: vi.fn(),
  mockUpdateAdminSettings: vi.fn(),
}));

vi.mock('../services/kmsApi', () => ({
  default: {
    getCategories: mockGetCategories,
    getGuidelines: mockGetGuidelines,
    createDraft: mockCreateDraft,
    getContributionDetail: mockGetContributionDetail,
    updateContribution: mockUpdateContribution,
    submitContribution: mockSubmitContribution,
    resubmitContribution: mockResubmitContribution,
    getMyContributions: mockGetMyContributions,
    deleteDraft: mockDeleteDraft,
    getReviewerAssignmentDetail: mockGetReviewerAssignmentDetail,
    evaluateReview: mockEvaluateReview,
    getAdminSubmissions: mockGetAdminSubmissions,
    getAdminSubmissionDetail: mockGetAdminSubmissionDetail,
    approveSubmission: mockApproveSubmission,
    getAdminGuidelines: mockGetAdminGuidelines,
    updateAdminSettings: mockUpdateAdminSettings,
    getAttachmentPreviewUrl: (id) => `/api/kms/attachments/${id}/preview`,
    downloadAttachment: vi.fn(),
  },
}));

import KmsContributePage from '../pages/KmsContributePage';
import KmsMyContributionsPage from '../pages/KmsMyContributionsPage';
import KmsReviewDetailPage from '../pages/KmsReviewDetailPage';
import KmsAdminSubmissionsPage from '../pages/admin/KmsAdminSubmissionsPage';
import KmsAdminGuidelinesPage from '../pages/admin/KmsAdminGuidelinesPage';

const mockContributorAuth = {
  authenticated: true,
  user: { pengguna_id: 'u-1', nama_lengkap: 'ASN Uji', unit_kerja: 'BKPSDM' },
  roles: ['peserta'],
  activeRole: 'peserta',
  canContribute: true,
  isReviewer: true,
  isAdminBkpsdm: true,
};

describe('Wave 4 KMS Contributor, Reviewer, and Admin Workspaces', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('KmsContributePage memuat batas PDF dinamis, menyimpan draft, dan menutup modal pratinjau dengan Escape', async () => {
    mockGetCategories.mockResolvedValueOnce({
      data: { data: [{ category_id: 1, name: 'Tata Kelola SPBE' }] },
    });
    mockGetGuidelines.mockResolvedValueOnce({
      data: { data: { technical_standards: { pdf_max_size_kb: 8192 } } },
    });
    mockCreateDraft.mockResolvedValueOnce({
      data: { data: { knowledge_id: 'k-new' } },
    });

    const onNavigate = vi.fn();
    render(<KmsContributePage auth={mockContributorAuth} onNavigate={onNavigate} />);

    expect(await screen.findByText(/Unggah Dokumen PDF \(Maksimal 8 MB\)/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Judul Pengetahuan/), {
      target: { value: 'Panduan Baru Pengelolaan SPBE' },
    });
    fireEvent.change(screen.getByLabelText(/Deskripsi Singkat/), {
      target: { value: 'Ringkasan lengkap implementasi SPBE pada perangkat daerah.' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Pratinjau' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Simpan Draft' }));
    await waitFor(() => {
      expect(mockCreateDraft).toHaveBeenCalledTimes(1);
      expect(onNavigate).toHaveBeenCalledWith('/kms/contributions/k-new/edit');
    });
  });

  it('KmsContributePage mewajibkan Surat Pernyataan PDF sebelum submit dan mengirimnya bersama pengajuan', async () => {
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-surat');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    mockGetCategories.mockResolvedValueOnce({
      data: { data: [{ category_id: 1, name: 'Tata Kelola SPBE' }] },
    });
    mockGetGuidelines.mockResolvedValueOnce({
      data: { data: { technical_standards: { pdf_max_size_kb: 10240 } } },
    });
    mockCreateDraft.mockResolvedValueOnce({
      data: {
        data: {
          knowledge_id: 'k-stmt',
          statement_letter: {
            attachment_id: 'att-stmt-1',
            original_name: 'surat-pernyataan.pdf',
            file_size_bytes: 1024,
            revision_number: 1,
          },
        },
      },
    });
    mockSubmitContribution.mockResolvedValueOnce({ data: { data: { status: 'submitted' } } });

    const onNavigate = vi.fn();
    render(<KmsContributePage auth={mockContributorAuth} onNavigate={onNavigate} />);

    await screen.findByText('Surat Pernyataan Keabsahan Materi *');

    fireEvent.change(screen.getByLabelText(/Judul Pengetahuan/), {
      target: { value: 'Panduan Resmi Pengelolaan Arsip' },
    });
    fireEvent.change(screen.getByLabelText(/Jenis Konten/), {
      target: { value: 'article' },
    });
    fireEvent.change(screen.getByLabelText(/Deskripsi Singkat/), {
      target: { value: 'Ringkasan pedoman arsip dinamis elektronik untuk seluruh perangkat daerah.' },
    });
    fireEvent.change(screen.getByLabelText(/Isi Artikel Pengetahuan/), {
      target: { value: 'Isi lengkap artikel pengelolaan arsip dinamis elektronik bagi seluruh ASN.' },
    });

    // Submit tanpa Surat Pernyataan wajib diblokir dengan error yang jelas
    fireEvent.click(screen.getByRole('button', { name: 'Submit ke Admin BKPSDM' }));
    expect(await screen.findAllByText(/Surat Pernyataan keabsahan materi \(PDF\) wajib diunggah/)).toBeTruthy();
    expect(mockSubmitContribution).not.toHaveBeenCalled();

    // Unggah Surat Pernyataan PDF -> error hilang & submit berhasil
    const fileInput = document.getElementById('kms-statement-letter-upload');
    const pdfFile = new File(['%PDF-1.4\n%%EOF'], 'surat-pernyataan.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [pdfFile] } });

    expect(await screen.findByText('surat-pernyataan.pdf')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Submit ke Admin BKPSDM' }));

    await waitFor(() => {
      expect(mockCreateDraft).toHaveBeenCalledTimes(1);
      const sentFormData = mockCreateDraft.mock.calls[0][0];
      expect(sentFormData.get('statement_letter')).toBe(pdfFile);
      expect(mockSubmitContribution).toHaveBeenCalledWith('k-stmt', '');
      expect(onNavigate).toHaveBeenCalledWith('/kms/my-contributions');
    });

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
  });

  it('KmsContributePage mewajibkan pengajuan ulang ke Admin BKPSDM saat mengubah pengetahuan berstatus published', async () => {
    mockGetCategories.mockResolvedValueOnce({
      data: { data: [{ category_id: 1, name: 'Tata Kelola SPBE' }] },
    });
    mockGetGuidelines.mockResolvedValueOnce({
      data: { data: { technical_standards: { pdf_max_size_kb: 10240 } } },
    });
    mockGetContributionDetail.mockResolvedValueOnce({
      data: {
        data: {
          knowledge_id: 'k-pub',
          title: 'SOP Layanan Publik Digital',
          summary: 'Ringkasan standar operasional pelayanan publik berbasis elektronik.',
          category_id: 1,
          content_type: 'article',
          visibility: 'public',
          content_body: '<p>Isi lengkap SOP pelayanan publik digital.</p>',
          status: 'published',
          current_version: 1,
          tags: [],
          attachments: [],
          statement_letter: {
            attachment_id: 'att-stmt-pub',
            original_name: 'surat-pernyataan.pdf',
            file_size_bytes: 2048,
            revision_number: 1,
          },
          submissions: [{ submission_cycle: 1, status: 'approved' }],
        },
      },
    });
    mockUpdateContribution.mockResolvedValueOnce({
      data: {
        requires_resubmission: true,
        data: { knowledge_id: 'k-pub', status: 'draft' },
      },
    });
    mockResubmitContribution.mockResolvedValueOnce({
      data: { data: { status: 'resubmitted' } },
    });

    const onNavigate = vi.fn();
    render(<KmsContributePage knowledgeId="k-pub" auth={mockContributorAuth} onNavigate={onNavigate} />);

    expect(
      await screen.findByText(/Menyimpan perubahan akan mengembalikan statusnya ke/i)
    ).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Judul Pengetahuan/), {
      target: { value: 'SOP Layanan Publik Digital Edisi Revisi' },
    });
    fireEvent.change(screen.getByLabelText(/Ringkasan Perbaikan \/ Perubahan/), {
      target: { value: 'Menyesuaikan alur verifikasi terbaru sesuai regulasi.' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Simpan & Ajukan Ulang ke Admin BKPSDM' }));

    await waitFor(() => {
      expect(mockUpdateContribution).toHaveBeenCalledTimes(1);
      expect(mockResubmitContribution).toHaveBeenCalledWith(
        'k-pub',
        'Menyesuaikan alur verifikasi terbaru sesuai regulasi.',
        ''
      );
      expect(onNavigate).toHaveBeenCalledWith('/kms/my-contributions');
    });
  });

  it('KmsMyContributionsPage menampilkan daftar pengajuan dan catatan revisi', async () => {
    mockGetMyContributions.mockResolvedValueOnce({
      data: {
        data: [
          {
            knowledge_id: 'k-1',
            document_code: 'KMS-2026-ABCD',
            title: 'SOP Pengarsipan Digital',
            status: 'revision_requested',
            content_type: 'pdf',
            visibility: 'public',
            current_version: 1,
            updated_at: '2026-12-01T08:00:00Z',
            category: { name: 'Regulasi' },
            submissions: [{ submission_cycle: 1, admin_notes: 'Perbaiki lampiran halaman 3.' }],
          },
        ],
      },
    });

    const onNavigate = vi.fn();
    render(<KmsMyContributionsPage onNavigate={onNavigate} />);

    expect(await screen.findByText('SOP Pengarsipan Digital')).toBeTruthy();
    expect(screen.getByText(/Perbaiki lampiran halaman 3\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Perbaiki Revisi' }));
    expect(onNavigate).toHaveBeenCalledWith('/kms/contributions/k-1/edit');
  });

  it('KmsReviewDetailPage mengirim skor rubrik dan rekomendasi evaluasi SME', async () => {
    mockGetReviewerAssignmentDetail.mockResolvedValueOnce({
      data: {
        data: {
          review_id: 'rev-1',
          status: 'in_progress',
          knowledge: {
            title: 'Kajian Keamanan Siber Daerah',
            summary: 'Penjelasan ringkas pengamanan layanan web.',
            status: 'under_review',
            content_type: 'article',
            content_body: '<p>Isi kajian keamanan siber.</p>',
            contributor: { nama_lengkap: 'Budi', unit_kerja: 'Kominfo' },
            revisions: [],
          },
          submission: { submission_id: 'sub-1', submission_cycle: 1, revision_number: 1, status: 'under_review', reviews: [] },
        },
      },
    });
    mockEvaluateReview.mockResolvedValue({ data: { data: { status: 'completed' } } });
    mockGetReviewerAssignmentDetail.mockResolvedValueOnce({
      data: {
        data: {
          review_id: 'rev-1',
          status: 'completed',
          recommendation: 'approve',
          notes: 'Substansi valid dan siap disetujui.',
          knowledge: {
            title: 'Kajian Keamanan Siber Daerah',
            summary: 'Penjelasan ringkas pengamanan layanan web.',
            status: 'under_review',
            content_type: 'article',
            content_body: '<p>Isi kajian keamanan siber.</p>',
            contributor: { nama_lengkap: 'Budi', unit_kerja: 'Kominfo' },
            revisions: [],
          },
        },
      },
    });

    render(<KmsReviewDetailPage reviewId="rev-1" onNavigate={vi.fn()} />);

    expect(await screen.findByText('Form Evaluasi SME')).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Catatan Evaluasi Reviewer/), {
      target: { value: 'Substansi valid dan siap disetujui.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Kirim Hasil Evaluasi' }));

    await waitFor(() => {
      expect(mockEvaluateReview).toHaveBeenCalledWith('rev-1', {
        recommendation: 'approve',
        evaluation_scores: { originalitas: 4, validitas: 4, relevansi: 4, struktur: 4 },
        notes: 'Substansi valid dan siap disetujui.',
      });
    });
  });

  it('KmsAdminSubmissionsPage memanggil approveSubmission dengan publish_now=true dan dapat mempratinjau Surat Pernyataan', async () => {
    const subDetail = {
      submission_id: 'sub-9',
      submission_cycle: 1,
      revision_number: 1,
      status: 'submitted',
      knowledge: {
        knowledge_id: 'k-9',
        document_code: 'KMS-2026-0009',
        title: 'Panduan Layanan Terpadu',
        summary: 'Ringkasan layanan terpadu ASN.',
        status: 'submitted',
        content_type: 'article',
        visibility: 'public',
        content_body: '<p>Materi lengkap.</p>',
        contributor: { nama_lengkap: 'Sari', unit_kerja: 'BKPSDM' },
        statement_letter: {
          attachment_id: 'att-surat-9',
          original_name: 'Surat_Pernyataan_Layanan_Terpadu.pdf',
          file_size_bytes: 204800,
          revision_number: 1,
          created_at: '2026-12-08T10:00:00Z',
        },
        revisions: [],
        activity_logs: [],
      },
      reviews: [],
    };

    mockGetAdminSubmissionDetail.mockResolvedValue({
      data: { data: subDetail, active_reviewers: [] },
    });
    mockApproveSubmission.mockResolvedValueOnce({ data: { data: { status: 'published' } } });

    render(<KmsAdminSubmissionsPage submissionId="sub-9" onNavigate={vi.fn()} />);

    expect(await screen.findByText('Panel Keputusan Admin BKPSDM')).toBeTruthy();
    expect(screen.getAllByText('Surat_Pernyataan_Layanan_Terpadu.pdf').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Pratinjau Surat Pernyataan' }));
    const iframe = await screen.findByTitle('Pratinjau Surat_Pernyataan_Layanan_Terpadu.pdf');
    expect(iframe.getAttribute('src')).toContain('/api/kms/attachments/att-surat-9/preview');

    fireEvent.click(screen.getByRole('button', { name: 'Tutup pratinjau surat pernyataan' }));

    fireEvent.click(screen.getByRole('button', { name: 'Setujui dan Publikasikan Langsung' }));

    await waitFor(() => {
      expect(mockApproveSubmission).toHaveBeenCalledWith('sub-9', {
        admin_notes: null,
        publish_now: true,
      });
    });
  });

  it('KmsAdminGuidelinesPage menyimpan konfigurasi standar teknis dinamis ke backend', async () => {
    mockGetAdminGuidelines.mockResolvedValueOnce({
      data: {
        data: {
          guidelines: [
            { section_key: 'general', title: 'Panduan Umum', subtitle: 'Sub', content_body: 'Body umum', checklist_items: ['Poin 1'] },
          ],
          settings: [
            { setting_key: 'pdf_max_size_kb', typed_value: 10240 },
            { setting_key: 'max_attachments_per_knowledge', typed_value: 5 },
          ],
        },
      },
    });
    mockUpdateAdminSettings.mockResolvedValueOnce({ data: { data: {} } });

    render(<KmsAdminGuidelinesPage onNavigate={vi.fn()} />);

    const pdfInput = await screen.findByLabelText('Ukuran Maksimal PDF (KB)');
    fireEvent.change(pdfInput, { target: { value: '15360' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Standar Teknis' }));

    await waitFor(() => {
      expect(mockUpdateAdminSettings).toHaveBeenCalledWith(
        expect.objectContaining({ pdf_max_size_kb: 15360 })
      );
    });
  });

  it('KmsContributePage memvalidasi format thumbnail, menampilkan pratinjau, dan mengirim file thumbnail saat simpan draft', async () => {
    mockGetCategories.mockResolvedValueOnce({
      data: { data: [{ category_id: 1, name: 'Tata Kelola SPBE' }] },
    });
    mockGetGuidelines.mockResolvedValueOnce({
      data: { data: { technical_standards: { pdf_max_size_kb: 10240, thumbnail_max_size_kb: 2048 } } },
    });
    mockCreateDraft.mockResolvedValueOnce({
      data: { data: { knowledge_id: 'k-thumb' } },
    });

    const onNavigate = vi.fn();
    render(<KmsContributePage auth={mockContributorAuth} onNavigate={onNavigate} />);

    expect(await screen.findByText(/Thumbnail Pengetahuan \(Opsional\)/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Judul Pengetahuan/), {
      target: { value: 'Panduan Pengetahuan Dengan Thumbnail' },
    });
    fireEvent.change(screen.getByLabelText(/Deskripsi Singkat/), {
      target: { value: 'Ringkasan lengkap implementasi thumbnail untuk katalog pengetahuan KMS.' },
    });

    const thumbInput = document.getElementById('kms-thumbnail-upload');
    const invalidFile = new File(['text'], 'dokumen.txt', { type: 'text/plain' });
    fireEvent.change(thumbInput, { target: { files: [invalidFile] } });
    expect(await screen.findByText(/Format thumbnail harus berupa gambar JPG, PNG, atau WebP\./)).toBeTruthy();

    const validThumb = new File(['png-bytes'], 'cover.png', { type: 'image/png' });
    fireEvent.change(thumbInput, { target: { files: [validThumb] } });
    expect(await screen.findByAltText('Pratinjau thumbnail pengetahuan')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Simpan Draft' }));
    await waitFor(() => {
      expect(mockCreateDraft).toHaveBeenCalledTimes(1);
      const sentFd = mockCreateDraft.mock.calls[0][0];
      expect(sentFd.get('thumbnail')).toBe(validThumb);
      expect(onNavigate).toHaveBeenCalledWith('/kms/contributions/k-thumb/edit');
    });
  });

  it('KmsMyContributionsPage menampilkan tombol Edit dan Hapus untuk pengetahuan berstatus submitted', async () => {
    mockGetMyContributions.mockResolvedValueOnce({
      data: {
        data: [
          {
            knowledge_id: 'k-sub-1',
            document_code: 'KMS-2026-SUB1',
            title: 'Materi Sudah Diajukan',
            status: 'submitted',
            content_type: 'article',
            visibility: 'public',
            current_version: 1,
            updated_at: '2026-12-10T08:00:00Z',
            category: { name: 'Tata Kelola SPBE' },
            submissions: [{ submission_cycle: 1 }],
          },
        ],
        meta: { current_page: 1, last_page: 1, total: 1, from: 1, to: 1 },
      },
    });
    mockDeleteDraft.mockResolvedValueOnce({ data: { message: 'Pengetahuan berhasil dihapus.' } });

    const onNavigate = vi.fn();
    render(<KmsMyContributionsPage onNavigate={onNavigate} />);

    expect(await screen.findByText('Materi Sudah Diajukan')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onNavigate).toHaveBeenCalledWith('/kms/contributions/k-sub-1/edit');

    fireEvent.click(screen.getByRole('button', { name: 'Hapus' }));
    expect(await screen.findByText('Hapus Pengetahuan')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ya, Hapus Pengetahuan' }));

    await waitFor(() => {
      expect(mockDeleteDraft).toHaveBeenCalledWith('k-sub-1');
    });
    expect(screen.queryByText('Materi Sudah Diajukan')).toBeNull();
  });
});
