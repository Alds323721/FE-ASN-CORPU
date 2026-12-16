// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockApiGet, mockApiPost, mockApiPut, mockSwalFire } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
  mockApiPost: vi.fn(() => Promise.resolve({ data: { success: true, data: {} } })),
  mockApiPut: vi.fn(() => Promise.resolve({ data: { success: true, data: {} } })),
  mockSwalFire: vi.fn(() => Promise.resolve({ isConfirmed: true })),
}));

vi.mock('../../api/axios', () => ({
  default: {
    get: mockApiGet,
    post: mockApiPost,
    put: mockApiPut,
    delete: vi.fn(() => Promise.resolve({ data: {} })),
  },
}));

vi.mock('sweetalert2', () => ({
  default: {
    fire: mockSwalFire,
    mixin: vi.fn(() => ({ fire: mockSwalFire })),
  },
}));

vi.mock('../../components/AdminLoadingSkeleton', () => ({
  default: () => <div data-testid="loading-skeleton">Loading...</div>,
}));

vi.mock('../../components/AdminBkpsdmProfile', () => ({
  default: () => <div data-testid="admin-profile">Admin</div>,
}));

vi.mock('../../Admin-BKPSDM/components/AdminBkpsdmBackground', () => ({
  default: () => <div data-testid="admin-bg" />,
}));

vi.mock('../../Admin-BKPSDM/components/AdminBkpsdmThemeToggle', () => ({
  default: () => <button type="button">Theme</button>,
}));

vi.mock('../../components/layout/AdminKomunitasShell', () => ({
  default: ({ children }) => <div data-testid="admin-komunitas-shell">{children}</div>,
}));

vi.mock('../../components/CrosswordBoard', () => ({
  default: () => <div data-testid="crossword-board" />,
}));

vi.mock('../../components/DragDropQuiz', () => ({
  default: () => <div data-testid="drag-drop-quiz" />,
}));

vi.mock('../../utils/auth', () => ({
  logout: vi.fn(),
}));

import CategoryManagement from '../../Admin-BKPSDM/CategoryManagement';
import CommunityManagement from '../../Admin-BKPSDM/CommunityManagement';
import MonitoringReports from '../../Admin-BKPSDM/MonitoringReports';
import PelatihanSaya from '../../Admin-Komunitas/PelatihanSaya';
import BankSoal from '../../Admin-Komunitas/BankSoal';
import ModuleModal from '../../Admin-Komunitas/DetailKursus/modals/ModuleModal';
import MaterialModal from '../../Admin-Komunitas/DetailKursus/modals/MaterialModal';
import QuizBuilderModal from '../../Admin-Komunitas/DetailKursus/modals/QuizBuilderModal';

describe('Modal Escape Dismissal across all 14 target Admin BKPSDM & Admin Komunitas modals', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    document.body.innerHTML = '';

    mockApiGet.mockImplementation((url) => {
      if (url === '/admin-bkpsdm/kategori-kursus') {
        return Promise.resolve({
          data: {
            success: true,
            data: [
              {
                kategori_id: 1,
                nama_kategori: 'Tata Kelola',
                deskripsi: 'Kategori tata kelola pemerintahan',
                pembelajaran_count: 2,
              },
            ],
          },
        });
      }

      if (url === '/admin-bkpsdm/komunitas') {
        return Promise.resolve({
          data: {
            data: [
              {
                komunitas_id: 10,
                nama_komunitas: 'Komunitas Keuangan',
                deskripsi: 'Deskripsi komunitas',
                rumpun_jabatan: 'JF',
                jumlah_anggota: 20,
                nama_ketua: 'Budi',
                nip_ketua: '199001012020121001',
                nama_admin: 'Ani',
                nip_admin: '199101012020122001',
                status: 'menunggu_persetujuan',
                memerlukan_tte: false,
              },
            ],
            meta: { current_page: 1, last_page: 1, per_page: 10, total: 1, from: 1, to: 1 },
            stats: { total: 1, menunggu_persetujuan: 1, aktif: 0, nonaktif: 0 },
          },
        });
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
            stats: { total_peserta: 0, progres_rata_rata: 0, sertifikat_terbit: 0, tingkat_kelulusan: 0 },
          },
        });
      }

      if (url === '/admin-bkpsdm/laporan/sertifikat/courses-for-import') {
        return Promise.resolve({
          data: {
            data: [
              {
                pembelajaran_id: 99,
                judul_pembelajaran: 'Pelatihan TTE',
                nama_komunitas: 'BKPSDM',
                is_tte: true,
                total_lulus: 5,
              },
            ],
          },
        });
      }

      if (url === '/admin-bkpsdm/laporan/sertifikat/courses/99/participants') {
        return Promise.resolve({ data: { data: { participants: [] } } });
      }

      if (url === '/admin-komunitas/pembelajaran') {
        return Promise.resolve({ data: { data: [] } });
      }

      if (url === '/admin-komunitas/komunitas-saya') {
        return Promise.resolve({
          data: {
            data: [{ komunitas_id: 7, nama_komunitas: 'Komunitas ASN Digital', rumpun_jabatan: 'JF' }],
          },
        });
      }

      if (url === '/kategori-kursus') {
        return Promise.resolve({
          data: { data: [{ kategori_id: 1, nama_kategori: 'Tata Kelola' }] },
        });
      }

      if (url === '/admin-komunitas/pembelajaran/123') {
        return Promise.resolve({
          data: { data: { pembelajaran_id: 123, judul_pembelajaran: 'Pelatihan Integritas', dapat_dikelola: true } },
        });
      }

      if (url === '/admin-komunitas/pembelajaran/123/post-test') {
        return Promise.resolve({
          data: { data: { kuis_id: 5, maks_percobaan: 3, soal_post_test: [] } },
        });
      }

      return Promise.resolve({ data: { data: [] } });
    });
  });

  afterEach(() => {
    cleanup();
    document.body.innerHTML = '';
  });

  it('closes Tambah Kategori Kursus Baru and Edit Kategori Kursus on Escape, and blocks Escape while submitting', async () => {
    let resolveSubmit;
    mockApiPost.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveSubmit = resolve;
        })
    );

    render(<CategoryManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);

    fireEvent.click(await screen.findByRole('button', { name: /Tambah Kategori/i }));
    expect(screen.getByRole('dialog', { name: 'Tambah Kategori Kursus Baru' })).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    fireEvent.click(screen.getByTitle('Edit Kategori'));
    expect(screen.getByRole('dialog', { name: 'Edit Kategori Kursus' })).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    // Re-open Add modal and trigger submitting state; Escape must not close while submitting
    fireEvent.click(screen.getByRole('button', { name: /Tambah Kategori/i }));
    fireEvent.change(screen.getByPlaceholderText('Contoh: Tata Kelola Pemerintahan'), {
      target: { value: 'Kategori Baru' },
    });
    fireEvent.submit(screen.getByRole('dialog').querySelector('form'));

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('dialog', { name: 'Tambah Kategori Kursus Baru' })).toBeTruthy();

    resolveSubmit({ data: { success: true } });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('closes Detail Permohonan Komunitas, Tambah Komunitas Baru, and Edit Komunitas on Escape', async () => {
    render(<CommunityManagement onNavigate={vi.fn()} onLogout={vi.fn()} />);

    fireEvent.click(await screen.findByTitle('Lihat Detail Permohonan'));
    expect(screen.getByRole('dialog', { name: 'Detail Permohonan Komunitas' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    fireEvent.click(screen.getByRole('button', { name: /Tambah Komunitas Baru/i }));
    expect(screen.getByRole('dialog', { name: 'Tambah Komunitas Baru' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    fireEvent.click(screen.getByTitle('Edit Komunitas'));
    expect(screen.getByRole('dialog', { name: 'Edit Komunitas' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('closes Import Sertifikat Ber-TTE (Unggah Sertifikat TTE B-Sign) on Escape unless SweetAlert2 is active', async () => {
    render(<MonitoringReports onNavigate={vi.fn()} onLogout={vi.fn()} />);

    fireEvent.click(await screen.findByText('Import Sertifikat TTE'));
    expect(await screen.findByRole('dialog', { name: 'Unggah Sertifikat TTE B-Sign' })).toBeTruthy();

    const swalEl = document.createElement('div');
    swalEl.className = 'swal2-container';
    document.body.appendChild(swalEl);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('dialog', { name: 'Unggah Sertifikat TTE B-Sign' })).toBeTruthy();

    swalEl.remove();
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Unggah Sertifikat TTE B-Sign' })).toBeNull());
  });

  it('closes Buat Pelatihan Baru on Escape and closes SearchableCommunitySelect dropdown first when open', async () => {
    render(<PelatihanSaya onNavigate={vi.fn()} onLogout={vi.fn()} />);

    fireEvent.click(await screen.findByRole('button', { name: /Buat Pelatihan Baru/i }));
    expect(screen.getByRole('dialog', { name: 'Buat Pelatihan Baru' })).toBeTruthy();

    // Open inner SearchableCommunitySelect dropdown
    fireEvent.click(screen.getByRole('button', { name: /Komunitas ASN Digital/i }));
    expect(screen.getByRole('listbox')).toBeTruthy();

    // First Escape closes only the dropdown, modal stays open
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Buat Pelatihan Baru' })).toBeTruthy();

    // Second Escape closes the modal
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Buat Pelatihan Baru' })).toBeNull());
  });

  it('closes Tambah & Edit Modul Pembelajaran on Escape', () => {
    const onCloseAdd = vi.fn();
    const { rerender } = render(
      <ModuleModal
        isOpen={true}
        onClose={onCloseAdd}
        isEditing={false}
        moduleForm={{ judul_modul: '', deskripsi: '', jp_modul: '' }}
        setModuleForm={vi.fn()}
        moduleThumbnailPreview=""
        setModuleThumbnailPreview={vi.fn()}
        setModuleThumbnailFile={vi.fn()}
        handleModuleThumbnailChange={vi.fn()}
        handleSaveModule={vi.fn()}
      />
    );

    expect(screen.getByRole('dialog', { name: 'Tambah Modul Pembelajaran' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseAdd).toHaveBeenCalledTimes(1);

    const onCloseEdit = vi.fn();
    rerender(
      <ModuleModal
        isOpen={true}
        onClose={onCloseEdit}
        isEditing={true}
        moduleForm={{ judul_modul: 'Modul 1', deskripsi: '', jp_modul: '2' }}
        setModuleForm={vi.fn()}
        moduleThumbnailPreview=""
        setModuleThumbnailPreview={vi.fn()}
        setModuleThumbnailFile={vi.fn()}
        handleModuleThumbnailChange={vi.fn()}
        handleSaveModule={vi.fn()}
      />
    );

    expect(screen.getByRole('dialog', { name: 'Edit Modul Pembelajaran' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseEdit).toHaveBeenCalledTimes(1);
  });

  it('closes Tambah & Edit Materi Pembelajaran on Escape and respects SweetAlert2 guard', () => {
    const onCloseAdd = vi.fn();
    const { rerender } = render(
      <MaterialModal
        isOpen={true}
        onClose={onCloseAdd}
        isEdit={false}
        form={{ judul_materi: '', tipe_materi: 'pdf', durasi_menit: 15 }}
        setForm={vi.fn()}
        onSubmit={vi.fn()}
        courseStatus="draft"
      />
    );

    expect(screen.getByRole('dialog', { name: 'Tambah Materi Pembelajaran' })).toBeTruthy();
    const swalEl = document.createElement('div');
    swalEl.className = 'swal2-container';
    document.body.appendChild(swalEl);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseAdd).not.toHaveBeenCalled();

    swalEl.remove();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseAdd).toHaveBeenCalledTimes(1);

    const onCloseEdit = vi.fn();
    rerender(
      <MaterialModal
        isOpen={true}
        onClose={onCloseEdit}
        isEdit={true}
        form={{ judul_materi: 'Materi 1', tipe_materi: 'pdf', durasi_menit: 15, apakah_wajib: true }}
        setForm={vi.fn()}
        onSubmit={vi.fn()}
        courseStatus="draft"
        editingMaterial={{ materi_id: 1, tipe_materi: 'pdf', tautan_atau_berkas: '' }}
      />
    );

    expect(screen.getByRole('dialog', { name: 'Edit Materi Pembelajaran' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseEdit).toHaveBeenCalledTimes(1);
  });

  it('closes Kelola Pre-Test and Kelola Kuis Evaluasi on Escape', () => {
    const baseProps = {
      isOpen: true,
      targetQuizModule: { modul_id: 1, judul_modul: 'Modul Integritas' },
      targetQuizMateri: { materi_id: 2, judul_materi: 'Pengantar ASN' },
      quizForm: { judul_kuis: 'Kuis', durasi_menit: 15, nilai_kelulusan: 70, maks_percobaan: 3, soal: [] },
      setQuizForm: vi.fn(),
      quizActiveTab: 'pilihan_ganda',
      setQuizActiveTab: vi.fn(),
      newQuizItem: { teks_soal: '', kunci_jawaban: 'A', opsiA: '', opsiB: '', opsiC: '', opsiD: '', bobot_nilai: 1 },
      setNewQuizItem: vi.fn(),
      handleAddQuestionToQuiz: vi.fn(),
      handleRemoveQuestionFromQuiz: vi.fn(),
      ttsInputWords: [],
      newTtsItem: { word: '', clue: '', bobot_nilai: 1 },
      setNewTtsItem: vi.fn(),
      handleAddTtsWord: vi.fn(),
      handleRemoveTtsWord: vi.fn(),
      ttsLayout: null,
      handleRegenerateTtsLayout: vi.fn(),
      newDragDropItem: { teks_soal: '', distractors: '', bobot_nilai: 1 },
      setNewDragDropItem: vi.fn(),
      handleAddDragDropToQuiz: vi.fn(),
      handleRemoveDragDropFromQuiz: vi.fn(),
      newWeightedItem: { teks_soal: '', opsiA: '', bobotA: 5, opsiB: '', bobotB: 4, opsiC: '', bobotC: 3, opsiD: '', bobotD: 2, opsiE: '', bobotE: 1 },
      setNewWeightedItem: vi.fn(),
      handleAddWeightedToQuiz: vi.fn(),
      handleRemoveWeightedFromQuiz: vi.fn(),
      getModulQuiz: vi.fn(),
      handleDeleteQuiz: vi.fn(),
      handleSaveQuiz: vi.fn(),
    };

    const onClosePreTest = vi.fn();
    const { rerender } = render(
      <QuizBuilderModal {...baseProps} onClose={onClosePreTest} targetQuizType="pre_test" />
    );

    expect(screen.getByRole('dialog', { name: /Kelola Pre-Test Materi/i })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClosePreTest).toHaveBeenCalledTimes(1);

    const onCloseEval = vi.fn();
    rerender(
      <QuizBuilderModal {...baseProps} onClose={onCloseEval} targetQuizType="evaluasi_modul" />
    );

    expect(screen.getByRole('dialog', { name: /Kelola Kuis Evaluasi/i })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseEval).toHaveBeenCalledTimes(1);
  });

  it('aligns Bobot Nilai, Pilihan Pengecoh input, and Simpan Soal button on the same desktop grid row', () => {
    render(
      <QuizBuilderModal
        isOpen={true}
        onClose={vi.fn()}
        targetQuizModule={{ modul_id: 1, judul_modul: 'Modul Integritas' }}
        targetQuizType="pre_test"
        targetQuizMateri={{ materi_id: 2, judul_materi: 'Pengantar ASN' }}
        quizForm={{ judul_kuis: 'Kuis', durasi_menit: 15, nilai_kelulusan: 70, maks_percobaan: 3, soal: [] }}
        setQuizForm={vi.fn()}
        quizActiveTab="drag_drop"
        setQuizActiveTab={vi.fn()}
        newQuizItem={{ teks_soal: '', kunci_jawaban: 'A', opsiA: '', opsiB: '', opsiC: '', opsiD: '', bobot_nilai: 1 }}
        setNewQuizItem={vi.fn()}
        handleAddQuestionToQuiz={vi.fn()}
        handleRemoveQuestionFromQuiz={vi.fn()}
        ttsInputWords={[]}
        newTtsItem={{ word: '', clue: '', bobot_nilai: 1 }}
        setNewTtsItem={vi.fn()}
        handleAddTtsWord={vi.fn()}
        handleRemoveTtsWord={vi.fn()}
        ttsLayout={null}
        handleRegenerateTtsLayout={vi.fn()}
        newDragDropItem={{ teks_soal: '', distractors: '', bobot_nilai: 1 }}
        setNewDragDropItem={vi.fn()}
        handleAddDragDropToQuiz={vi.fn()}
        handleRemoveDragDropFromQuiz={vi.fn()}
        newWeightedItem={{ teks_soal: '', opsiA: '', bobotA: 5, opsiB: '', bobotB: 4, opsiC: '', bobotC: 3, opsiD: '', bobotD: 2, opsiE: '', bobotE: 1 }}
        setNewWeightedItem={vi.fn()}
        handleAddWeightedToQuiz={vi.fn()}
        handleRemoveWeightedFromQuiz={vi.fn()}
        getModulQuiz={vi.fn()}
        handleDeleteQuiz={vi.fn()}
        handleSaveQuiz={vi.fn()}
      />
    );

    const distractorsLabel = screen.getByText('Pilihan Pengecoh / Tambahan (Opsional)');
    const weightLabel = screen.getByText('Bobot Nilai');
    const distractorsInput = screen.getByLabelText('Pilihan Pengecoh / Tambahan (Opsional)');
    const weightInput = screen.getByLabelText('Bobot Nilai');
    const submitButton = screen.getByRole('button', { name: /Simpan Soal/i });
    const helperText = screen.getByText('Kata pengecoh untuk memperkaya pilihan');

    expect(distractorsLabel.className).toContain('sm:row-start-1');
    expect(distractorsLabel.className).toContain('sm:self-end');
    expect(weightLabel.className).toContain('sm:row-start-1');
    expect(weightLabel.className).toContain('sm:self-end');

    expect(distractorsInput.className).toContain('sm:row-start-2');
    expect(distractorsInput.className).toContain('h-10');
    expect(weightInput.className).toContain('sm:row-start-2');
    expect(weightInput.className).toContain('h-10');
    expect(submitButton.className).toContain('sm:row-start-2');
    expect(submitButton.className).toContain('h-10');

    expect(helperText.className).toContain('sm:row-start-3');
    expect(distractorsInput.getAttribute('aria-describedby')).toBe(helperText.id);
  });

  it('closes Tambah Soal Post Test on Escape', async () => {
    localStorage.setItem('adminKomunitasCourseId', '123');
    render(<BankSoal onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const addBtn = await screen.findByRole('button', { name: /Tambah Soal Sekarang/i });
    fireEvent.click(addBtn);

    expect(screen.getByRole('dialog', { name: 'Tambah Soal Post Test' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Tambah Soal Post Test' })).toBeNull());
  });
});
