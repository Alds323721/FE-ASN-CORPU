// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import CourseFeedbackConfigCard from '../DetailKursus/components/CourseFeedbackConfigCard';
import { setAdminKomunitasTheme } from '../utils/adminKomunitasTheme';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock('sweetalert2', () => ({
  default: {
    fire: vi.fn(() => Promise.resolve({ isConfirmed: true })),
  },
}));

const buildQuestions = (count) =>
  Array.from({ length: count }, (_, idx) => ({
    kuesioner_id: idx + 1,
    pertanyaan: `Pertanyaan Evaluasi Ke-${idx + 1}`,
    tipe_skala: 'kepuasan',
    opsi_jawaban: ['Sangat Puas', 'Puas', 'Cukup Puas', 'Kurang Puas', 'Tidak Puas'],
    apakah_wajib: true,
  }));

describe('CourseFeedbackConfigCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setAdminKomunitasTheme('light');
    api.get.mockResolvedValue({
      data: {
        data: [
          {
            kuesioner_id: 1,
            pertanyaan: 'Bagaimana kejelasan materi pembelajaran?',
            tipe_skala: 'kepuasan',
            opsi_jawaban: ['Sangat Puas', 'Puas', 'Cukup Puas', 'Kurang Puas', 'Tidak Puas'],
            apakah_wajib: true,
          },
          {
            kuesioner_id: 2,
            pertanyaan: 'Bagaimana kesesuaian studi kasus dengan tugas sehari-hari?',
            tipe_skala: 'kepuasan',
            opsi_jawaban: ['Sangat Puas', 'Puas', 'Cukup Puas', 'Kurang Puas', 'Tidak Puas'],
            apakah_wajib: true,
          },
        ],
      },
    });
  });

  afterEach(() => {
    cleanup();
    setAdminKomunitasTheme('light');
  });

  it('portals preview dialog to document.body with dark theme sync and accessible Tutup Pratinjau controls', async () => {
    setAdminKomunitasTheme('dark');
    const { container } = render(<CourseFeedbackConfigCard courseId={101} />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('Bagaimana kejelasan materi pembelajaran?')).toBeTruthy();
    });

    const previewBtn = screen.getByRole('button', { name: /Pratinjau Kuesioner/i });
    fireEvent.click(previewBtn);

    const dialog = screen.getByRole('dialog', { name: /Kuesioner Evaluasi & Kepuasan Pelatihan/i });
    expect(dialog).toBeTruthy();

    // Must be portaled outside the .ui-clean-card section so backdrop-filter does not clip fixed modal
    const cardSection = container.querySelector('section.ui-clean-card');
    expect(cardSection.contains(dialog)).toBe(false);
    expect(document.body.contains(dialog)).toBe(true);

    // Portaled shell inherits Admin Komunitas Dark Mode
    const portalShell = dialog.closest('.admin-komunitas-shell');
    expect(portalShell).toBeTruthy();
    expect(portalShell.getAttribute('data-komunitas-theme')).toBe('dark');

    // Scrollable internal body + visible fixed footer close button
    const scrollRegion = dialog.querySelector('.overflow-y-auto');
    expect(scrollRegion).toBeTruthy();
    expect(scrollRegion.getAttribute('tabindex')).toBe('0');

    const closeFooterBtn = screen.getByRole('button', { name: /^Tutup Pratinjau$/i });
    expect(closeFooterBtn).toBeTruthy();

    // Close via Escape key
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    // Reopen and close via Tutup Pratinjau button
    fireEvent.click(previewBtn);
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Tutup Pratinjau$/i }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('paginates 5 questions per page, jumps to new page on add, and clamps page when deleting last item on page 2', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        data: buildQuestions(6),
      },
    });

    render(<CourseFeedbackConfigCard courseId={202} />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('Pertanyaan Evaluasi Ke-1')).toBeTruthy();
    });

    expect(screen.getByDisplayValue('Pertanyaan Evaluasi Ke-5')).toBeTruthy();
    expect(screen.queryByDisplayValue('Pertanyaan Evaluasi Ke-6')).toBeNull();
    expect(screen.getByRole('navigation', { name: /Navigasi halaman kuesioner feedback/i })).toBeTruthy();

    // Go to page 2
    fireEvent.click(screen.getByRole('button', { name: 'Halaman 2' }));
    expect(screen.getByDisplayValue('Pertanyaan Evaluasi Ke-6')).toBeTruthy();
    expect(screen.getByText('Pertanyaan #6')).toBeTruthy();

    // Delete question #6 -> page clamps cleanly back to page 1 showing #1..#5
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Pertanyaan #6' }));
    expect(screen.getByDisplayValue('Pertanyaan Evaluasi Ke-1')).toBeTruthy();
    expect(screen.getByDisplayValue('Pertanyaan Evaluasi Ke-5')).toBeTruthy();

    // Add a new question -> auto jumps to page 2 showing #6
    fireEvent.click(screen.getByRole('button', { name: /Tambah Butir Pertanyaan Kuesioner/i }));
    expect(screen.getByText('Pertanyaan #6')).toBeTruthy();
  });

  it('preserves trailing comma and spaces while typing custom options', async () => {
    const onQuestionsChange = vi.fn();
    render(<CourseFeedbackConfigCard courseId={101} onQuestionsChange={onQuestionsChange} />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('Bagaimana kejelasan materi pembelajaran?')).toBeTruthy();
    });

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: 'kustom' } });

    const customInput = screen.getByPlaceholderText(/Pisahkan pilihan dengan koma/i);
    fireEvent.change(customInput, { target: { value: 'Opsi A, ' } });

    expect(customInput.value).toBe('Opsi A, ');
    expect(screen.getByText(/Minimal 2 opsi jawaban dipisahkan tanda koma/i)).toBeTruthy();

    fireEvent.change(customInput, { target: { value: 'Opsi A, Opsi B' } });
    expect(screen.queryByText(/Minimal 2 opsi jawaban/i)).toBeNull();

    const latestEmit = onQuestionsChange.mock.calls.at(-1)[0];
    expect(latestEmit[0].opsi_jawaban).toEqual(['Opsi A', 'Opsi B']);
    expect(latestEmit[0]._clientId).toBeUndefined();
  });

  it('shows error banner with retry and does not emit empty array when fetch fails', async () => {
    api.get.mockRejectedValueOnce({
      response: { data: { message: 'Server kuesioner sedang gangguan' } },
    });
    const onQuestionsChange = vi.fn();

    render(<CourseFeedbackConfigCard courseId={303} onQuestionsChange={onQuestionsChange} />);

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Server kuesioner sedang gangguan');
    });

    expect(onQuestionsChange).not.toHaveBeenCalled();

    api.get.mockResolvedValueOnce({
      data: {
        data: buildQuestions(1),
      },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Coba Lagi' }));

    await waitFor(() => {
      expect(screen.getByDisplayValue('Pertanyaan Evaluasi Ke-1')).toBeTruthy();
    });
    expect(onQuestionsChange).toHaveBeenCalled();
  });
});
