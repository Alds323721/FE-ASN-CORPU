// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockGetHome, mockGetRepository, mockGetKnowledgeDetail, mockGetCategories, mockGetGuidelines } = vi.hoisted(() => ({
  mockGetHome: vi.fn(),
  mockGetRepository: vi.fn(),
  mockGetKnowledgeDetail: vi.fn(),
  mockGetCategories: vi.fn(),
  mockGetGuidelines: vi.fn(),
}));

vi.mock('../services/kmsApi', () => ({
  default: {
    getHome: mockGetHome,
    getRepository: mockGetRepository,
    getKnowledgeDetail: mockGetKnowledgeDetail,
    getCategories: mockGetCategories,
    getGuidelines: mockGetGuidelines,
    getAttachmentPreviewUrl: (id) => `/api/kms/attachments/${id}/preview`,
    downloadAttachment: vi.fn(),
    getCapabilities: vi.fn(() => Promise.resolve({ data: { data: {} } })),
  },
}));

import HeroSection from '../../pages/LandingPage/HeroSection';
import KmsHomePage from '../pages/KmsHomePage';
import KmsRepositoryPage from '../pages/KmsRepositoryPage';
import KmsGuidelinesPage from '../pages/KmsGuidelinesPage';
import KmsKnowledgeDetailPage from '../pages/KmsKnowledgeDetailPage';

const mockAuthGuest = {
  authenticated: false,
  user: null,
  roles: [],
  activeRole: null,
  canContribute: false,
  isReviewer: false,
  isAdminBkpsdm: false,
};

describe('Wave 3 KMS Portal Entry & Public Pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState({}, '', '/kms');
  });

  afterEach(() => {
    cleanup();
  });

  it('HeroSection menampilkan tombol bundar KMS di samping LMS dan memicu onKmsClick', () => {
    const onKmsClick = vi.fn();
    render(<HeroSection onAuthClick={vi.fn()} onKmsClick={onKmsClick} />);

    const kmsButton = screen.getByTitle('Masuk ke Knowledge Management System (KMS)');
    expect(kmsButton).toBeTruthy();
    fireEvent.click(kmsButton);
    expect(onKmsClick).toHaveBeenCalledTimes(1);
  });

  it('KmsHomePage menampilkan statistik riil, katalog terbaru/populer, dan 4 kartu panduan konten', async () => {
    mockGetHome.mockResolvedValueOnce({
      data: {
        data: {
          stats: { total_published: 12, total_categories: 5, total_contributors: 8 },
          categories: [
            { category_id: 1, name: 'Tata Kelola SPBE', slug: 'tata-kelola-spbe', published_count: 7 },
          ],
          latest: [
            {
              knowledge_id: 'k-1',
              title: 'Panduan Integrasi TTE Daerah',
              slug: 'panduan-integrasi-tte-daerah',
              summary: 'Ringkasan prosedur teknis tanda tangan elektronik untuk ASN.',
              content_type: 'pdf',
              visibility: 'public',
              category: { name: 'Tata Kelola SPBE' },
              contributor: { nama_lengkap: 'I Made Budi', unit_kerja: 'BKPSDM' },
              views_count: 45,
              downloads_count: 10,
              published_at: '2026-12-01T08:00:00Z',
            },
          ],
          popular: [
            {
              knowledge_id: 'k-1',
              title: 'Panduan Integrasi TTE Daerah',
              slug: 'panduan-integrasi-tte-daerah',
              category: { name: 'Tata Kelola SPBE' },
              views_count: 45,
            },
          ],
          guidelines_preview: [
            { section_key: 'general', title: 'Panduan Umum', subtitle: 'Alur kontribusi.' },
            { section_key: 'content_quality', title: 'Standar Kualitas Konten', subtitle: 'Originalitas.' },
            { section_key: 'video_guide', title: 'Panduan Materi Video', subtitle: 'YouTube 16:9.' },
            { section_key: 'pdf_guide', title: 'Panduan Materi PDF', subtitle: 'Maksimal 10 MB.' },
          ],
        },
      },
    });

    const onNavigate = vi.fn();
    render(<KmsHomePage auth={mockAuthGuest} onNavigate={onNavigate} onOpenLogin={vi.fn()} />);

    expect(await screen.findByText('Pengetahuan Terpublikasi')).toBeTruthy();
    expect(screen.getByText('12')).toBeTruthy();
    expect(screen.getAllByText('Panduan Integrasi TTE Daerah').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Panduan Umum')).toBeTruthy();
    expect(screen.getByText('Standar Kualitas Konten')).toBeTruthy();
    expect(screen.getByText('Panduan Materi Video')).toBeTruthy();
    expect(screen.getByText('Panduan Materi PDF')).toBeTruthy();

    fireEvent.click(screen.getByText('Ringkasan prosedur teknis tanda tangan elektronik untuk ASN.'));
    expect(onNavigate).toHaveBeenCalledWith('/kms/knowledge/panduan-integrasi-tte-daerah');
  });

  it('KmsRepositoryPage memanggil filter API dan menampilkan empty state dengan reset filter', async () => {
    mockGetCategories.mockResolvedValue({ data: { data: [{ category_id: 1, name: 'SPBE', slug: 'spbe', published_count: 0 }] } });
    mockGetRepository.mockResolvedValue({
      data: {
        data: [],
        meta: { current_page: 1, last_page: 1, total: 0, available_years: [2026], available_unit_kerjas: ['BKPSDM'] },
      },
    });

    render(<KmsRepositoryPage onNavigate={vi.fn()} />);

    expect(await screen.findByText('Pengetahuan tidak ditemukan')).toBeTruthy();
    const searchInput = screen.getByLabelText('Cari pengetahuan di repository');
    fireEvent.change(searchInput, { target: { value: 'Kepegawaian' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cari' }));

    await waitFor(() => {
      expect(mockGetRepository).toHaveBeenLastCalledWith(
        expect.objectContaining({ q: 'Kepegawaian', page: 1, per_page: 12 })
      );
    });
  });

  it('KmsGuidelinesPage menampilkan 4 bagian panduan dan standar teknis dinamis dari kms_settings', async () => {
    mockGetGuidelines.mockResolvedValueOnce({
      data: {
        data: {
          sections: [
            { section_key: 'general', title: 'Panduan Umum', subtitle: 'Pedoman dasar.', checklist_items: ['Alur jelas'], content_body: 'Isi umum.' },
            { section_key: 'content_quality', title: 'Kualitas Konten', subtitle: 'Mutu.', checklist_items: [], content_body: 'Isi mutu.' },
            { section_key: 'video_guide', title: 'Panduan Materi Video', subtitle: 'Video.', checklist_items: [], content_body: 'Isi video.' },
            { section_key: 'pdf_guide', title: 'Panduan Materi PDF', subtitle: 'PDF.', checklist_items: [], content_body: 'Isi pdf.' },
          ],
          technical_standards: {
            pdf_max_size_kb: 5120,
            pdf_allowed_extensions: ['pdf'],
            max_attachments_per_knowledge: 3,
            video_aspect_ratio: '16:9',
            video_min_resolution: '1080p',
            video_min_duration_minutes: 3,
            video_max_duration_minutes: 45,
          },
        },
      },
    });

    render(<KmsGuidelinesPage auth={mockAuthGuest} onNavigate={vi.fn()} onOpenLogin={vi.fn()} />);

    expect(await screen.findByText('Alur jelas')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Panduan Materi PDF/i }));
    expect(await screen.findByText('5 MB (5.120 KB)')).toBeTruthy();
    expect(screen.getByText('3 berkas / konten')).toBeTruthy();
  });

  it('KmsKnowledgeDetailPage menampilkan ajakan login saat konten internal_asn mengembalikan 401', async () => {
    mockGetKnowledgeDetail.mockRejectedValueOnce({
      response: {
        status: 401,
        data: { message: 'Pengetahuan ini bersifat internal ASN. Silakan login terlebih dahulu.' },
      },
    });

    const onOpenLogin = vi.fn();
    render(
      <KmsKnowledgeDetailPage
        slug="rahasia-asn"
        auth={mockAuthGuest}
        onNavigate={vi.fn()}
        onOpenLogin={onOpenLogin}
      />
    );

    expect(await screen.findByText('Konten Khusus Internal ASN')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Masuk dengan Akun LMS' }));
    expect(onOpenLogin).toHaveBeenCalledWith('/kms/knowledge/rahasia-asn');
  });
});
