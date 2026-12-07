// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import CourseReviewsCard from '../DetailKursus/components/CourseReviewsCard';

const buildReviews = (start, count, rating = 5) =>
  Array.from({ length: count }, (_, idx) => {
    const id = start + idx;
    return {
      ulasan_id: id,
      skor_rating: rating,
      teks_ulasan: `Komentar peserta ke-${id}`,
      dikirim_pada: '2026-11-15T08:00:00Z',
      peserta: {
        pengguna_id: id,
        nama_lengkap: `Peserta ${id}`,
        nip: `199001012020121${String(id).padStart(3, '0')}`,
        unit_kerja: 'BKPSDM Buleleng',
      },
    };
  });

describe('CourseReviewsCard', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders server-paginated reviews, active aria-current page button, and triggers page change callback', () => {
    const onReviewPageChange = vi.fn();
    const setSelectedReviewStar = vi.fn();

    render(
      <CourseReviewsCard
        reviewsData={{
          statistik: {
            total_ulasan: 12,
            rata_rata: 4.5,
            distribusi: { 5: 8, 4: 4, 3: 0, 2: 0, 1: 0 },
          },
          ulasan: buildReviews(1, 5),
          meta: {
            current_page: 1,
            last_page: 3,
            per_page: 5,
            total: 12,
            from: 1,
            to: 5,
          },
        }}
        loadingReviews={false}
        handleRefreshReviews={vi.fn()}
        selectedReviewStar="all"
        setSelectedReviewStar={setSelectedReviewStar}
        reviewPage={1}
        onReviewPageChange={onReviewPageChange}
      />
    );

    expect(screen.getByText('Peserta 1')).toBeTruthy();
    expect(screen.getByText('Peserta 5')).toBeTruthy();
    expect(screen.queryByText('Peserta 6')).toBeNull();
    expect(screen.getByText('1 - 5')).toBeTruthy();
    const paginationNav = screen.getByRole('navigation', { name: 'Navigasi halaman ulasan peserta' });
    expect(paginationNav.parentElement.textContent).toContain('Menampilkan 1 - 5 dari 12 ulasan');

    const page1Btn = screen.getByRole('button', { name: 'Halaman 1' });
    expect(page1Btn.getAttribute('aria-current')).toBe('page');

    fireEvent.click(screen.getByRole('button', { name: 'Halaman 2' }));
    expect(onReviewPageChange).toHaveBeenCalledWith(2);

    const filter5 = screen.getByRole('button', { name: /5 Bintang \(8\)/i });
    expect(filter5.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(filter5);
    expect(setSelectedReviewStar).toHaveBeenCalledWith('5');
  });

  it('paginates client-side and resets page when star filter changes in fallback mode without meta', () => {
    const allReviews = [
      ...buildReviews(1, 6, 5),
      ...buildReviews(7, 2, 3),
    ];
    let selectedStar = 'all';

    const { rerender } = render(
      <CourseReviewsCard
        reviewsData={{
          statistik: {
            total_ulasan: 8,
            rata_rata: 4.5,
            distribusi: { 5: 6, 4: 0, 3: 2, 2: 0, 1: 0 },
          },
          ulasan: allReviews,
        }}
        loadingReviews={false}
        handleRefreshReviews={vi.fn()}
        selectedReviewStar={selectedStar}
        setSelectedReviewStar={(star) => {
          selectedStar = star;
        }}
        perPage={5}
      />
    );

    expect(screen.getByText('Peserta 1')).toBeTruthy();
    expect(screen.getByText('Peserta 5')).toBeTruthy();
    expect(screen.queryByText('Peserta 6')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Halaman 2' }));
    expect(screen.getByText('Peserta 6')).toBeTruthy();
    expect(screen.getByText('Peserta 8')).toBeTruthy();
    expect(screen.queryByText('Peserta 1')).toBeNull();

    rerender(
      <CourseReviewsCard
        reviewsData={{
          statistik: {
            total_ulasan: 8,
            rata_rata: 4.5,
            distribusi: { 5: 6, 4: 0, 3: 2, 2: 0, 1: 0 },
          },
          ulasan: allReviews,
        }}
        loadingReviews={false}
        handleRefreshReviews={vi.fn()}
        selectedReviewStar="3"
        setSelectedReviewStar={vi.fn()}
        perPage={5}
      />
    );

    expect(screen.getByText('Peserta 7')).toBeTruthy();
    expect(screen.getByText('Peserta 8')).toBeTruthy();
    expect(screen.getByText('1 - 2')).toBeTruthy();
  });

  it('shows accessible error state with retry action and loading skeleton when appropriate', () => {
    const handleRefreshReviews = vi.fn();

    const { rerender } = render(
      <CourseReviewsCard
        reviewsData={{
          statistik: { total_ulasan: 0, rata_rata: 0, distribusi: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
          ulasan: [],
          meta: { current_page: 1, last_page: 1, per_page: 5, total: 0, from: 0, to: 0 },
        }}
        loadingReviews={false}
        reviewsError="Koneksi jaringan terputus"
        handleRefreshReviews={handleRefreshReviews}
        selectedReviewStar="all"
        setSelectedReviewStar={vi.fn()}
      />
    );

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Koneksi jaringan terputus');

    fireEvent.click(screen.getByRole('button', { name: 'Coba Lagi' }));
    expect(handleRefreshReviews).toHaveBeenCalledTimes(1);

    rerender(
      <CourseReviewsCard
        reviewsData={{
          statistik: { total_ulasan: 1, rata_rata: 5, distribusi: { 5: 1, 4: 0, 3: 0, 2: 0, 1: 0 } },
          ulasan: [{ ulasan_id: 99, skor_rating: '4.5', teks_ulasan: 'Bagus', dikirim_pada: 'invalid-date', peserta: { nama_lengkap: 'Siti' } }],
          meta: { current_page: 1, last_page: 1, per_page: 5, total: 1, from: 1, to: 1 },
        }}
        loadingReviews={true}
        reviewsError={null}
        handleRefreshReviews={handleRefreshReviews}
        selectedReviewStar="all"
        setSelectedReviewStar={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Memuat ulasan peserta').getAttribute('aria-busy')).toBe('true');

    rerender(
      <CourseReviewsCard
        reviewsData={{
          statistik: { total_ulasan: 1, rata_rata: 4.5, distribusi: { 5: 1, 4: 0, 3: 0, 2: 0, 1: 0 } },
          ulasan: [{ ulasan_id: 99, skor_rating: '4.5', teks_ulasan: 'Bagus', dikirim_pada: 'invalid-date', peserta: { nama_lengkap: 'Siti' } }],
          meta: { current_page: 1, last_page: 1, per_page: 5, total: 1, from: 1, to: 1 },
        }}
        loadingReviews={false}
        reviewsError={null}
        handleRefreshReviews={handleRefreshReviews}
        selectedReviewStar="all"
        setSelectedReviewStar={vi.fn()}
      />
    );

    expect(screen.getAllByText('4.5').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Siti')).toBeTruthy();
  });
});
