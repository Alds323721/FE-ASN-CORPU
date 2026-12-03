// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import CourseFeedbackConfigCard from '../DetailKursus/components/CourseFeedbackConfigCard';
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

describe('CourseFeedbackConfigCard Preview Modal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
  });

  it('portals preview dialog to document.body with scrollable body and accessible Tutup Pratinjau controls', async () => {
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
});
