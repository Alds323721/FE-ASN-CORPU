// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import DetailKursus from '../DetailKursus';
import api from '../../api/axios';
import Swal from 'sweetalert2';

vi.mock('../../api/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('sweetalert2', () => ({
  default: {
    fire: vi.fn(() => Promise.resolve({ isConfirmed: true })),
  },
}));

vi.mock('../../components/layout/AdminKomunitasShell', () => ({
  default: ({ children }) => <div data-testid="shell">{children}</div>,
}));

vi.mock('../AdminKomunitasSkeleton', () => ({
  default: () => <div data-testid="detail-skeleton">Loading...</div>,
}));

vi.mock('../DetailKursus/components/CourseBasicInfoCard', () => ({
  default: () => <div data-testid="basic-info-card" />,
}));
vi.mock('../DetailKursus/components/CourseSyllabusSection', () => ({
  default: () => <div data-testid="syllabus-section" />,
}));
vi.mock('../DetailKursus/components/CourseEvaluationSection', () => ({
  default: () => <div data-testid="evaluation-section" />,
}));
vi.mock('../DetailKursus/components/SuratPernyataanCard', () => ({
  default: () => <div data-testid="surat-card" />,
}));
vi.mock('../DetailKursus/modals/ModuleModal', () => ({ default: () => null }));
vi.mock('../DetailKursus/modals/MaterialModal', () => ({ default: () => null }));
vi.mock('../DetailKursus/modals/QuizBuilderModal', () => ({ default: () => null }));

const makeReview = (id, rating = 5) => ({
  ulasan_id: id,
  skor_rating: rating,
  teks_ulasan: `Ulasan ke-${id}`,
  dikirim_pada: '2026-11-15T10:00:00Z',
  peserta: {
    pengguna_id: id,
    nama_lengkap: `Peserta Review ${id}`,
    nip: `199001012020121${String(id).padStart(3, '0')}`,
    unit_kerja: 'Dinas Pendidikan',
  },
});

describe('DetailKursus Feedback Pagination & Bug Prevention', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('adminKomunitasCourseId', '55');
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  const setupBaseApiMocks = ({ ulasanHandler, kuesionerReject = false } = {}) => {
    api.get.mockImplementation((url, config = {}) => {
      if (url === '/admin-komunitas/pembelajaran/55') {
        return Promise.resolve({
          data: {
            data: {
              pembelajaran_id: 55,
              komunitas_id: 2,
              judul_pembelajaran: 'Pelatihan Pengujian',
              status: 'draft',
              dapat_dikelola: true,
              nilai_kelulusan: 70,
            },
          },
        });
      }
      if (url === '/admin-komunitas/pembelajaran/55/modul') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/admin-komunitas/pembelajaran/55/post-test') {
        return Promise.resolve({ data: { data: { post_test_id: 9, nilai_kelulusan: 70, maks_percobaan: 3, durasi_menit: 45 } } });
      }
      if (url === '/kategori-kursus') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/admin-komunitas/pembelajaran/55/kuesioner') {
        if (kuesionerReject) {
          return Promise.reject({ response: { data: { message: 'Kuesioner error' } } });
        }
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/admin-komunitas/pembelajaran/55/ulasan') {
        if (ulasanHandler) return ulasanHandler(config);
        const page = Number(config?.params?.page || 1);
        const rating = String(config?.params?.rating || 'all');
        if (rating === '4') {
          return Promise.resolve({
            data: {
              data: {
                statistik: { total_ulasan: 7, rata_rata: 4.7, distribusi: { 5: 5, 4: 2, 3: 0, 2: 0, 1: 0 } },
                ulasan: [makeReview(101, 4), makeReview(102, 4)],
                meta: { current_page: 1, last_page: 1, per_page: 5, total: 2, from: 1, to: 2 },
              },
            },
          });
        }
        const ulasan = page === 1
          ? [makeReview(1), makeReview(2), makeReview(3), makeReview(4), makeReview(5)]
          : [makeReview(6), makeReview(7)];
        return Promise.resolve({
          data: {
            data: {
              statistik: { total_ulasan: 7, rata_rata: 4.7, distribusi: { 5: 5, 4: 2, 3: 0, 2: 0, 1: 0 } },
              ulasan,
              meta: {
                current_page: page,
                last_page: 2,
                per_page: 5,
                total: 7,
                from: page === 1 ? 1 : 6,
                to: page === 1 ? 5 : 7,
              },
            },
          },
        });
      }
      return Promise.resolve({ data: {} });
    });
  };

  it('requests server pagination params, resets page to 1 on star filter, and preserves state on refresh', async () => {
    setupBaseApiMocks();
    render(<DetailKursus onNavigate={vi.fn()} onLogout={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Peserta Review 1')).toBeTruthy();
    });

    expect(api.get).toHaveBeenCalledWith('/admin-komunitas/pembelajaran/55/ulasan', {
      params: { page: 1, per_page: 5, rating: 'all' },
    });

    // Click page 2
    fireEvent.click(screen.getByRole('button', { name: 'Halaman 2' }));

    await waitFor(() => {
      expect(screen.getByText('Peserta Review 6')).toBeTruthy();
    });
    expect(api.get).toHaveBeenCalledWith('/admin-komunitas/pembelajaran/55/ulasan', {
      params: { page: 2, per_page: 5, rating: 'all' },
    });

    // Refresh preserves active page 2 and rating all
    fireEvent.click(screen.getByRole('button', { name: /Segarkan Ulasan/i }));
    await waitFor(() => {
      const ulasanCalls = api.get.mock.calls.filter(([u]) => u === '/admin-komunitas/pembelajaran/55/ulasan');
      expect(ulasanCalls.at(-1)[1]).toEqual({ params: { page: 2, per_page: 5, rating: 'all' } });
    });

    // Click 4 Bintang filter -> resets to page 1 with rating=4
    fireEvent.click(screen.getByRole('button', { name: /4 Bintang \(2\)/i }));
    await waitFor(() => {
      expect(screen.getByText('Peserta Review 101')).toBeTruthy();
    });
    expect(api.get).toHaveBeenCalledWith('/admin-komunitas/pembelajaran/55/ulasan', {
      params: { page: 1, per_page: 5, rating: '4' },
    });
  });

  it('ignores stale out-of-order review responses when filter changes rapidly', async () => {
    let resolveSlowPage2;
    let resolveFastFilter3;

    setupBaseApiMocks({
      ulasanHandler: (config) => {
        const page = Number(config?.params?.page || 1);
        const rating = String(config?.params?.rating || 'all');
        if (rating === 'all' && page === 1) {
          return Promise.resolve({
            data: {
              data: {
                statistik: { total_ulasan: 7, rata_rata: 4.5, distribusi: { 5: 5, 4: 0, 3: 2, 2: 0, 1: 0 } },
                ulasan: [makeReview(1), makeReview(2), makeReview(3), makeReview(4), makeReview(5)],
                meta: { current_page: 1, last_page: 2, per_page: 5, total: 7, from: 1, to: 5 },
              },
            },
          });
        }
        if (rating === 'all' && page === 2) {
          return new Promise((resolve) => {
            resolveSlowPage2 = resolve;
          });
        }
        if (rating === '3') {
          return new Promise((resolve) => {
            resolveFastFilter3 = resolve;
          });
        }
        return Promise.resolve({ data: { data: { statistik: {}, ulasan: [] } } });
      },
    });

    render(<DetailKursus onNavigate={vi.fn()} onLogout={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Peserta Review 1')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Halaman 2' }));
    fireEvent.click(screen.getByRole('button', { name: /3 Bintang \(2\)/i }));

    // Fast filter=3 resolves first
    resolveFastFilter3({
      data: {
        data: {
          statistik: { total_ulasan: 7, rata_rata: 4.5, distribusi: { 5: 5, 4: 0, 3: 2, 2: 0, 1: 0 } },
          ulasan: [makeReview(301, 3)],
          meta: { current_page: 1, last_page: 1, per_page: 5, total: 1, from: 1, to: 1 },
        },
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Peserta Review 301')).toBeTruthy();
    });

    // Slow stale page=2 resolves afterward and must be ignored
    resolveSlowPage2({
      data: {
        data: {
          statistik: { total_ulasan: 7, rata_rata: 4.5, distribusi: { 5: 5, 4: 0, 3: 2, 2: 0, 1: 0 } },
          ulasan: [makeReview(999, 5)],
          meta: { current_page: 2, last_page: 2, per_page: 5, total: 7, from: 6, to: 7 },
        },
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Peserta Review 301')).toBeTruthy();
      expect(screen.queryByText('Peserta Review 999')).toBeNull();
    });
  });

  it('does not overwrite saved kuesioner with empty array on save when kuesioner fetch fails', async () => {
    setupBaseApiMocks({ kuesionerReject: true });
    api.put.mockResolvedValue({ data: { data: { pembelajaran_id: 55, judul_pembelajaran: 'Pelatihan Pengujian' } } });
    api.post.mockResolvedValue({ data: {} });

    render(<DetailKursus onNavigate={vi.fn()} onLogout={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Kuesioner error');
    });

    fireEvent.click(screen.getByRole('button', { name: /Simpan Perubahan/i }));

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/admin-komunitas/pembelajaran/55', expect.any(Object));
    });

    const kuesionerPosts = api.post.mock.calls.filter(([url]) => url.includes('/kuesioner'));
    expect(kuesionerPosts).toHaveLength(0);
  });

  it('renders clean checklist text without corrupted mojibake symbols in Ajukan Approval Publikasi modal', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/admin-komunitas/pembelajaran/55') {
        return Promise.resolve({
          data: {
            data: {
              pembelajaran_id: 55,
              komunitas_id: 2,
              judul_pembelajaran: 'Pelatihan Pengujian',
              status: 'draft',
              dapat_dikelola: true,
              nilai_kelulusan: 70,
            },
          },
        });
      }
      if (url === '/admin-komunitas/pembelajaran/55/modul') {
        return Promise.resolve({
          data: {
            data: [{ modul_id: 1, judul_modul: 'Modul 1', jp_modul: 2, materi: [{ materi_id: 10 }] }],
          },
        });
      }
      if (url === '/admin-komunitas/pembelajaran/55/post-test') {
        return Promise.resolve({
          data: { data: { post_test_id: 9, soal_post_test: [{ soal_id: 1 }] } },
        });
      }
      if (url === '/kategori-kursus' || url === '/admin-komunitas/pembelajaran/55/kuesioner') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/admin-komunitas/pembelajaran/55/ulasan') {
        return Promise.resolve({
          data: {
            data: {
              statistik: { total_ulasan: 0, rata_rata: 0, distribusi: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
              ulasan: [],
              meta: { current_page: 1, last_page: 1, per_page: 5, total: 0, from: 0, to: 0 },
            },
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    Swal.fire.mockResolvedValueOnce({ isConfirmed: false });

    render(<DetailKursus onNavigate={vi.fn()} onLogout={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Ajukan Approval Publikasi ke BKPSDM/i })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /Ajukan Approval Publikasi ke BKPSDM/i }));

    await waitFor(() => {
      expect(Swal.fire).toHaveBeenCalled();
    });

    const modalConfig = Swal.fire.mock.calls[0][0];
    expect(modalConfig.title).toBe('Ajukan Approval Publikasi?');
    expect(modalConfig.html).toContain('Jumlah Modul:');
    expect(modalConfig.html).toContain('Total Materi:');
    expect(modalConfig.html).toContain('Bank Soal Post Test:');
    expect(modalConfig.html).toContain('Surat Keabsahan:');
    expect(modalConfig.html).not.toContain('â€');
  });
});
