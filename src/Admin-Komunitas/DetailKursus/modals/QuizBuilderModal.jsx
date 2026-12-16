import React, { useId } from 'react';
import {
  X, BookOpen, Grid, Layers, Star, Trash2, Plus, RefreshCw, AlertCircle
} from 'lucide-react';
import CrosswordBoard from '../../../components/CrosswordBoard';
import DragDropQuiz from '../../../components/DragDropQuiz';
import { useModalEscape } from '../../../utils/useModalEscape';

const QuizBuilderModal = ({
  isOpen,
  onClose,
  targetQuizModule,
  targetQuizType,
  targetQuizMateri,
  quizForm,
  setQuizForm,
  quizActiveTab,
  setQuizActiveTab,
  newQuizItem,
  setNewQuizItem,
  handleAddQuestionToQuiz,
  handleRemoveQuestionFromQuiz,
  ttsInputWords,
  newTtsItem,
  setNewTtsItem,
  handleAddTtsWord,
  handleRemoveTtsWord,
  ttsLayout,
  handleRegenerateTtsLayout,
  newDragDropItem,
  setNewDragDropItem,
  handleAddDragDropToQuiz,
  handleRemoveDragDropFromQuiz,
  newWeightedItem,
  setNewWeightedItem,
  handleAddWeightedToQuiz,
  handleRemoveWeightedFromQuiz,
  getModulQuiz,
  handleDeleteQuiz,
  handleSaveQuiz
}) => {
  useModalEscape(Boolean(isOpen && targetQuizModule), onClose);
  const dragDropFieldId = useId();
  const dragDropDistractorsId = `${dragDropFieldId}-distractors`;
  const dragDropDistractorsHintId = `${dragDropFieldId}-distractors-hint`;
  const dragDropWeightId = `${dragDropFieldId}-weight`;

  if (!isOpen || !targetQuizModule) return null;

  const modalTitleLabel =
    targetQuizType === 'pre_test'
      ? `Kelola Pre-Test Materi: ${targetQuizMateri?.judul_materi || ''}`
      : targetQuizType === 'kuis_berbobot'
      ? `Kelola Kuis Nilai Berbobot: ${targetQuizModule.judul_modul}`
      : `Kelola Kuis Evaluasi: ${targetQuizModule.judul_modul}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={modalTitleLabel}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 ui-glass-modal-backdrop"
    >
      <div className="ui-glass-modal max-w-5xl w-full p-6 sm:p-7 space-y-5 max-h-[92vh] overflow-y-auto overflow-x-hidden">
        <div className="flex justify-between items-center border-b border-slate-200/70 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-[#1E293B] text-base">
                {targetQuizType === 'pre_test'
                  ? `Kelola Pre-Test Materi: ${targetQuizMateri?.judul_materi}`
                  : targetQuizType === 'kuis_berbobot'
                  ? `Kelola Kuis Nilai Berbobot: ${targetQuizModule.judul_modul}`
                  : `Kelola Kuis Evaluasi: ${targetQuizModule.judul_modul}`}
              </h3>
              <span
                className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  targetQuizType === 'pre_test'
                    ? 'bg-amber-100 text-amber-900'
                    : targetQuizType === 'kuis_berbobot'
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-blue-100 text-[#1D4ED8]'
                }`}
              >
                {targetQuizType === 'pre_test'
                  ? 'Pre-Test Materi'
                  : targetQuizType === 'kuis_berbobot'
                  ? 'Kuis Nilai Berbobot'
                  : 'Evaluasi Modul'}
              </span>
            </div>
            <p className="text-xs text-[#475569] mt-0.5">
              {targetQuizType === 'pre_test'
                ? 'Pre-test ini wajib dikerjakan peserta untuk membuka berkas materi. Tidak ada nilai kelulusan minimal.'
                : targetQuizType === 'kuis_berbobot'
                ? 'Kuis dengan sistem penilaian berbasis bobot nilai pada setiap butir soal & opsi (tidak ada salah/benar mutlak).'
                : 'Konfigurasi soal evaluasi pemahaman modul (Pilihan Ganda, TTS, Drag & Drop, atau Pilihan Berbobot).'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal kuis"
            className="text-[#475569] hover:text-[#1E293B] p-1 rounded-[8px] hover:bg-white/75 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Quiz General Settings */}
        <div className="ui-glass-subcard grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-[14px]">
          <div>
            <label className="block text-xs font-semibold text-[#1E293B] mb-1">
              Judul {targetQuizType === 'pre_test' ? 'Pre-Test' : targetQuizType === 'kuis_berbobot' ? 'Kuis Berbobot' : 'Kuis'}
            </label>
            <input
              type="text"
              value={quizForm.judul_kuis || ''}
              onChange={(e) => setQuizForm({ ...quizForm, judul_kuis: e.target.value })}
              className="w-full px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[8px] text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1E293B] mb-1">Durasi (Menit)</label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="300"
                value={quizForm.durasi_menit ?? 15}
                onChange={(e) => setQuizForm({ ...quizForm, durasi_menit: e.target.value === '' ? '' : Number(e.target.value) })}
                className="w-full px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[8px] text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                placeholder="15"
              />
              <span className="absolute right-2.5 top-1.5 text-xs text-[#475569] pointer-events-none">menit</span>
            </div>
          </div>
          {targetQuizType === 'evaluasi_modul' ? (
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1">Nilai Kelulusan (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={quizForm.nilai_kelulusan ?? 70}
                onChange={(e) => setQuizForm({ ...quizForm, nilai_kelulusan: e.target.value === '' ? '' : Number(e.target.value) })}
                className="w-full px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[8px] text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </div>
          ) : targetQuizType === 'kuis_berbobot' ? (
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1">Nilai Kelulusan (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={quizForm.nilai_kelulusan ?? 0}
                onChange={(e) => setQuizForm({ ...quizForm, nilai_kelulusan: e.target.value === '' ? '' : Number(e.target.value) })}
                className="w-full px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[8px] text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                placeholder="0 (Selalu Lulus)"
              />
              <span className="text-[10px] text-[#475569]">0 = Otomatis lulus</span>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1">Syarat Kelulusan</label>
              <div className="text-[11px] text-amber-900 bg-amber-50/85 p-2 rounded-[8px] border border-amber-200">
                Pre-test tidak memerlukan batas nilai kelulusan.
              </div>
            </div>
          )}

          {/* Batas Maksimal Percobaan untuk Ketiga Jenis Asesmen Kuis */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[#1E293B]">Maks. Percobaan</label>
              <span
                className={`px-1.5 py-0.5 text-[9px] font-bold rounded-full ${
                  Number(quizForm.maks_percobaan ?? 3) === 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-blue-100 text-[#1D4ED8]'
                }`}
              >
                {Number(quizForm.maks_percobaan ?? 3) === 0
                  ? 'Tanpa Batas'
                  : `${quizForm.maks_percobaan ?? 3}x`}
              </span>
            </div>
            <input
              type="number"
              min="0"
              value={quizForm.maks_percobaan ?? 3}
              onChange={(e) => {
                const val = e.target.value;
                setQuizForm({
                  ...quizForm,
                  maks_percobaan: val === '' ? '' : Math.max(0, parseInt(val, 10) || 0)
                });
              }}
              onBlur={(e) => {
                if (e.target.value === '' || e.target.value === null) {
                  setQuizForm({ ...quizForm, maks_percobaan: 0 });
                }
              }}
              className="w-full px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[8px] text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              placeholder="0 = Tanpa batas, atau ketik jumlah"
            />
            <div className="flex items-center gap-1 mt-1 flex-wrap">
              {[
                { label: '0 (Tanpa Batas)', val: 0 },
                { label: '1x', val: 1 },
                { label: '3x', val: 3 },
                { label: '5x', val: 5 }
              ].map((p) => (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => setQuizForm({ ...quizForm, maks_percobaan: p.val })}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border cursor-pointer transition-colors ${
                    quizForm.maks_percobaan !== '' && Number(quizForm.maks_percobaan ?? 3) === p.val
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-white/85 text-[#475569] border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <span className="text-[10px] text-[#475569] block mt-0.5">
              Isi 0 untuk tanpa batas, atau ketik jumlah percobaan
            </span>
          </div>
        </div>

        {/* Tab Nav: Pilihan Ganda vs Teka-Teki Silang vs Drag & Drop vs Pilihan Berbobot */}
        <div className="flex border-b border-slate-200/80 gap-2 sm:gap-4 overflow-x-auto">
          <button
            type="button"
            onClick={() => setQuizActiveTab('pilihan_ganda')}
            className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 shrink-0 cursor-pointer ${
              quizActiveTab === 'pilihan_ganda'
                ? 'border-[#1D4ED8] text-[#1D4ED8]'
                : 'border-transparent text-[#475569] hover:text-[#1E293B]'
            }`}
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Pilihan Ganda ({quizForm.soal.filter((s) => s.tipe_soal === 'pilihan_ganda' || !s.tipe_soal).length})
          </button>
          <button
            type="button"
            onClick={() => setQuizActiveTab('tts')}
            className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 shrink-0 cursor-pointer ${
              quizActiveTab === 'tts'
                ? 'border-[#1D4ED8] text-[#1D4ED8]'
                : 'border-transparent text-[#475569] hover:text-[#1E293B]'
            }`}
          >
            <Grid className="w-4 h-4" aria-hidden="true" />
            Teka-Teki Silang (TTS) ({ttsInputWords.length})
          </button>
          <button
            type="button"
            onClick={() => setQuizActiveTab('drag_drop')}
            className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 shrink-0 cursor-pointer ${
              quizActiveTab === 'drag_drop'
                ? 'border-[#1D4ED8] text-[#1D4ED8]'
                : 'border-transparent text-[#475569] hover:text-[#1E293B]'
            }`}
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
            Drag & Drop ({quizForm.soal.filter((s) => s.tipe_soal === 'drag_drop').length})
          </button>
          <button
            type="button"
            onClick={() => setQuizActiveTab('pilihan_berbobot')}
            className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 shrink-0 cursor-pointer ${
              quizActiveTab === 'pilihan_berbobot'
                ? 'border-amber-600 text-amber-800'
                : 'border-transparent text-[#475569] hover:text-[#1E293B]'
            }`}
          >
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" aria-hidden="true" />
            Pilihan Berbobot ({quizForm.soal.filter((s) => s.tipe_soal === 'pilihan_berbobot').length})
          </button>
        </div>

        {/* TAB CONTENT: PILIHAN GANDA */}
        {quizActiveTab === 'pilihan_ganda' && (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold text-[#475569] uppercase tracking-wider mb-2">
                Daftar Butir Pilihan Ganda ({quizForm.soal.filter((s) => s.tipe_soal === 'pilihan_ganda' || !s.tipe_soal).length})
              </h4>
              {quizForm.soal.filter((s) => s.tipe_soal === 'pilihan_ganda' || !s.tipe_soal).length === 0 ? (
                <p className="ui-glass-subcard text-xs text-[#475569] italic py-3 rounded-[10px] text-center">
                  Belum ada butir soal pilihan ganda. Tambahkan melalui formulir di bawah jika diperlukan.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {quizForm.soal
                    .filter((s) => s.tipe_soal === 'pilihan_ganda' || !s.tipe_soal)
                    .map((q, idx) => (
                      <div
                        key={idx}
                        className="ui-glass-subcard p-3 rounded-[10px] flex justify-between items-start gap-2"
                      >
                        <div className="text-xs space-y-1">
                          <p className="font-bold text-[#1E293B]">
                            {idx + 1}. {q.teks_soal}
                          </p>
                          <div className="flex items-center gap-3">
                            <span className="text-[#1D4ED8] font-semibold">Kunci: {q.kunci_jawaban}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-[#475569] font-medium">Bobot: {q.bobot_nilai || 1} Poin</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestionFromQuiz(idx)}
                          className="text-[#475569] hover:text-red-700 p-1 cursor-pointer"
                          title="Hapus Soal"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Add Question Form PG */}
            <form onSubmit={handleAddQuestionToQuiz} className="ui-glass-subcard border-blue-200/80 bg-blue-50/40 p-4 rounded-[14px] space-y-3">
              <h4 className="text-xs font-bold text-[#1E40AF] uppercase tracking-wider">Tambah Pertanyaan Pilihan Ganda</h4>
              <div>
                <input
                  type="text"
                  placeholder="Tuliskan teks pertanyaan"
                  value={newQuizItem.teks_soal || ''}
                  onChange={(e) => setNewQuizItem({ ...newQuizItem, teks_soal: e.target.value })}
                  className="w-full px-3 py-2 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs text-[#1E293B]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {['A', 'B', 'C', 'D'].map((optKey) => (
                  <div key={optKey} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#475569] w-4">{optKey}.</span>
                    <input
                      type="text"
                      placeholder={`Pilihan ${optKey}`}
                      value={newQuizItem[`opsi${optKey}`] || ''}
                      onChange={(e) => setNewQuizItem({ ...newQuizItem, [`opsi${optKey}`]: e.target.value })}
                      className="flex-1 px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[8px] text-xs text-[#1E293B]"
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-bold text-[#1E293B]">Bobot Nilai:</label>
                    <input
                      type="number"
                      min="1"
                      value={newQuizItem.bobot_nilai || 1}
                      onChange={(e) => setNewQuizItem({ ...newQuizItem, bobot_nilai: Number(e.target.value) })}
                      className="w-16 h-8 px-2 bg-white/85 border border-slate-300/80 rounded-[8px] text-xs font-bold text-[#1E40AF] text-center"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#1E293B]">Kunci Jawaban Benar:</span>
                    <select
                      value={newQuizItem.kunci_jawaban || 'A'}
                      onChange={(e) => setNewQuizItem({ ...newQuizItem, kunci_jawaban: e.target.value })}
                      className="px-2 py-1 bg-white/85 border border-slate-300/80 rounded-[8px] text-xs font-bold text-[#1D4ED8]"
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#1D4ED8] text-white rounded-[10px] text-xs font-semibold hover:bg-[#1E40AF] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Tambah Soal PG
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB CONTENT: TEKA-TEKI SILANG (TTS) */}
        {quizActiveTab === 'tts' && (
          <div className="space-y-4">
            <div className="bg-amber-50/85 border border-amber-200 rounded-[12px] p-3 flex items-start gap-2 text-xs text-amber-950">
              <Grid className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-bold">Teka-Teki Silang Interaktif:</span> Masukkan kata kunci jawaban dan petunjuk soal. Kotak persilangan kata dan nomor petunjuk akan disusun otomatis pada papan TTS.
              </div>
            </div>

            <form onSubmit={handleAddTtsWord} className="ui-glass-subcard border-blue-200/80 bg-blue-50/40 p-4 sm:p-5 rounded-[16px] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-[#1D4ED8] uppercase tracking-wider flex items-center gap-1.5">
                  <Plus className="w-4 h-4" aria-hidden="true" /> Tambah Kata & Petunjuk TTS
                </h4>
                <span className="text-[11px] text-[#475569] font-medium">Hanya huruf A-Z, tanpa spasi</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                <div className="md:col-span-4">
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold text-[#1E293B]">Kata Kunci (Jawaban)</label>
                    <span className="text-[10px] text-[#1D4ED8] font-semibold">{newTtsItem.word.length} huruf</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Contoh: INTEGRITAS"
                    value={newTtsItem.word}
                    onChange={(e) =>
                      setNewTtsItem({
                        ...newTtsItem,
                        word: e.target.value.toUpperCase().replace(/[^A-Z]/g, '')
                      })
                    }
                    className="w-full h-10 px-3.5 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs font-extrabold tracking-wider text-[#1E40AF] uppercase focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/25 focus:outline-none shadow-2xs"
                  />
                </div>

                <div className="md:col-span-5">
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold text-[#1E293B]">Petunjuk Soal</label>
                    <span className="text-[10px] text-[#475569]">Pertanyaan peserta</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Contoh: Sikap teguh berpegang pada nilai moral dan kejujuran"
                    value={newTtsItem.clue}
                    onChange={(e) => setNewTtsItem({ ...newTtsItem, clue: e.target.value })}
                    className="w-full h-10 px-3.5 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs text-[#1E293B] focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/25 focus:outline-none shadow-2xs"
                  />
                </div>

                <div className="md:col-span-1">
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold text-[#1E293B]">Bobot</label>
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={newTtsItem.bobot_nilai || 1}
                    onChange={(e) => setNewTtsItem({ ...newTtsItem, bobot_nilai: Number(e.target.value) })}
                    className="w-full h-10 px-2 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs font-bold text-[#1E40AF] text-center focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/25 focus:outline-none shadow-2xs"
                  />
                </div>

                <div className="md:col-span-2">
                  <div className="h-[17px] mb-1"></div>
                  <button
                    type="submit"
                    className="w-full h-10 bg-[#1D4ED8] text-white rounded-[10px] text-xs font-bold hover:bg-[#1E40AF] transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" /> Tambah
                  </button>
                </div>
              </div>
            </form>

            {/* List Kata TTS */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-[#475569] uppercase tracking-wider flex items-center gap-1.5">
                  <span>Daftar Kata TTS</span>
                  <span className="bg-blue-100 text-[#1D4ED8] px-2 py-0.5 rounded-full text-[10px] font-bold">
                    {ttsInputWords.length} Kata
                  </span>
                </h4>
                {ttsInputWords.length > 1 && (
                  <button
                    type="button"
                    onClick={handleRegenerateTtsLayout}
                    className="text-xs text-[#1D4ED8] hover:text-[#1E40AF] font-bold flex items-center gap-1.5 hover:underline cursor-pointer bg-blue-50 px-2.5 py-1 rounded-[8px] border border-blue-200"
                    title="Acak ulang susunan persilangan kata"
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" /> Acak Ulang Susunan
                  </button>
                )}
              </div>

              {ttsInputWords.length === 0 ? (
                <div className="ui-glass-subcard text-center py-6 border border-dashed border-slate-300/80 rounded-[14px]">
                  <Grid className="w-8 h-8 text-[#475569] mx-auto mb-1.5" aria-hidden="true" />
                  <p className="text-xs font-medium text-[#1E293B]">Belum ada kata TTS yang ditambahkan.</p>
                  <p className="text-[11px] text-[#475569]">Tambahkan minimal 2 kata di atas untuk menghasilkan papan TTS otomatis.</p>
                </div>
              ) : (
                <div className="ui-glass-subcard flex flex-wrap gap-2 max-h-36 overflow-y-auto p-2.5 rounded-[12px]">
                  {ttsInputWords.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 bg-white/85 px-3 py-1.5 rounded-[10px] border border-blue-200/80 shadow-2xs text-xs group hover:border-blue-400 transition-colors"
                    >
                      <span className="font-extrabold text-[#1E40AF] tracking-wider uppercase">{item.word}</span>
                      <span className="bg-blue-50 text-[#1D4ED8] text-[10px] px-1.5 py-0.5 rounded font-bold">
                        {item.word.length} huruf
                      </span>
                      <span className="text-slate-300">|</span>
                      <span className="text-[#475569] truncate max-w-[220px]" title={item.clue}>
                        {item.clue}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTtsWord(item.id)}
                        className="text-[#475569] hover:text-red-600 ml-1 p-0.5 rounded hover:bg-red-50 transition-colors cursor-pointer"
                        title="Hapus kata"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live Preview Grid TTS */}
            {ttsLayout && (
              <div className="ui-glass-subcard border-blue-200/80 rounded-[16px] p-4 sm:p-5 bg-blue-50/35 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#1E293B] flex items-center gap-2">
                    <Grid className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                    Pratinjau Papan Teka-Teki Silang ({ttsLayout.rows} &times; {ttsLayout.cols} Kotak)
                  </span>
                  <span className="text-[11px] text-[#1D4ED8] bg-blue-100/80 px-2.5 py-0.5 rounded-full border border-blue-200 font-bold">
                    {ttsLayout.placedWords.length} Kata Tersusun
                  </span>
                </div>

                {ttsLayout.unplacedWords && ttsLayout.unplacedWords.length > 0 && (
                  <div className="bg-amber-50/85 border border-amber-200 p-2.5 rounded-[12px] text-xs text-amber-950 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <span className="font-bold">Perhatian:</span> Kata (
                      <b>{ttsLayout.unplacedWords.map((w) => w.word).join(', ')}</b>) belum memiliki huruf yang bersilangan dengan kata lainnya. Coba klik <b>"Acak Ulang Susunan"</b> atau tambahkan kata lain yang memiliki huruf yang sama.
                    </div>
                  </div>
                )}

                <div className="bg-white/90 p-4 rounded-[12px] border border-slate-200/80 shadow-2xs w-full overflow-hidden">
                  <CrosswordBoard gridData={ttsLayout} showAnswers={true} isReadOnly={true} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: DRAG & DROP / DROPDOWN */}
        {quizActiveTab === 'drag_drop' && (
          <div className="space-y-5">
            <div className="bg-blue-50/75 border border-blue-200/90 rounded-[12px] p-3.5 flex items-start gap-2.5 text-xs text-blue-950">
              <Layers className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="leading-relaxed">
                <span className="font-bold">Cara Membuat Soal Dropdown / Drag & Drop:</span> Tuliskan kalimat soal dan apit kata yang ingin dijadikan titik-titik kosong menggunakan tanda kurung siku <b>[ ... ]</b>. Kata di dalam kurung siku otomatis menjadi kunci jawaban dan bank pilihan.
                <div className="mt-1 text-[11px] text-[#1D4ED8] font-mono bg-white/85 px-2 py-1 rounded border border-blue-100">
                  Contoh: Peserta wajib menyelesaikan [modul] sebelum mengikuti [ujian]
                </div>
              </div>
            </div>

            {/* Form Tambah Soal Drag & Drop */}
            <form onSubmit={handleAddDragDropToQuiz} className="ui-glass-subcard border-blue-200/80 bg-blue-50/35 p-4 sm:p-5 rounded-[16px] space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-[#1D4ED8] uppercase tracking-wider flex items-center gap-1.5">
                  <Plus className="w-4 h-4" aria-hidden="true" /> Tambah Soal Dropdown / Drag & Drop
                </h4>
                <span className="text-[11px] text-[#475569] font-medium">Apit kata kunci dengan [ ]</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Kalimat Soal (Gunakan [kunci] untuk titik-titik kosong)
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: ASN harus memiliki nilai dasar [BerAKHLAK] dan selalu menjaga [integritas] dalam melayani masyarakat."
                  value={newDragDropItem.teks_soal}
                  onChange={(e) => setNewDragDropItem({ ...newDragDropItem, teks_soal: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs text-[#1E293B] leading-relaxed focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/25 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-x-3 gap-y-0 sm:gap-y-1">
                <label
                  htmlFor={dragDropDistractorsId}
                  className="block text-xs font-bold text-[#1E293B] mb-1 sm:mb-0 sm:col-start-1 sm:col-span-8 sm:row-start-1 sm:self-end"
                >
                  Pilihan Pengecoh / Tambahan (Opsional)
                </label>
                <input
                  id={dragDropDistractorsId}
                  type="text"
                  aria-describedby={dragDropDistractorsHintId}
                  placeholder="Contoh: loyalitas, adaptif, kompeten (pisahkan dengan koma)"
                  value={newDragDropItem.distractors}
                  onChange={(e) => setNewDragDropItem({ ...newDragDropItem, distractors: e.target.value })}
                  className="w-full h-10 px-3.5 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs text-[#1E293B] focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/25 focus:outline-none sm:col-start-1 sm:col-span-8 sm:row-start-2"
                />
                <span
                  id={dragDropDistractorsHintId}
                  className="text-[10px] text-[#475569] mt-0.5 sm:mt-0 block sm:col-start-1 sm:col-span-8 sm:row-start-3"
                >
                  Kata pengecoh untuk memperkaya pilihan
                </span>

                <label
                  htmlFor={dragDropWeightId}
                  className="block text-xs font-bold text-[#1E293B] mt-3 mb-1 sm:mt-0 sm:mb-0 sm:col-start-9 sm:col-span-2 sm:row-start-1 sm:self-end"
                >
                  Bobot Nilai
                </label>
                <input
                  id={dragDropWeightId}
                  type="number"
                  min="1"
                  value={newDragDropItem.bobot_nilai}
                  onChange={(e) => setNewDragDropItem({ ...newDragDropItem, bobot_nilai: Number(e.target.value) })}
                  className="w-full h-10 px-3.5 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs font-bold text-[#1E40AF] focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/25 focus:outline-none sm:col-start-9 sm:col-span-2 sm:row-start-2"
                />

                <button
                  type="submit"
                  className="w-full h-10 mt-3 sm:mt-0 bg-[#1D4ED8] text-white rounded-[10px] text-xs font-bold hover:bg-[#1E40AF] transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer sm:col-start-11 sm:col-span-2 sm:row-start-2"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" /> Simpan Soal
                </button>
              </div>
            </form>

            {/* Daftar Soal Drag & Drop */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#475569] uppercase tracking-wider flex items-center gap-1.5">
                <span>Daftar Soal Dropdown / Drag & Drop</span>
                <span className="bg-blue-100 text-[#1D4ED8] px-2 py-0.5 rounded-full text-[10px] font-bold">
                  {quizForm.soal.filter((s) => s.tipe_soal === 'drag_drop').length} Soal
                </span>
              </h4>

              {quizForm.soal.filter((s) => s.tipe_soal === 'drag_drop').length === 0 ? (
                <div className="ui-glass-subcard text-center py-6 border border-dashed border-slate-300/80 rounded-[14px]">
                  <Layers className="w-8 h-8 text-[#475569] mx-auto mb-1.5" aria-hidden="true" />
                  <p className="text-xs font-medium text-[#1E293B]">Belum ada butir soal Drag & Drop.</p>
                  <p className="text-[11px] text-[#475569]">Tambahkan kalimat rumpang melalui formulir di atas.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {quizForm.soal
                    .filter((s) => s.tipe_soal === 'drag_drop')
                    .map((item, idx) => (
                      <div key={idx} className="ui-glass-subcard rounded-[16px] p-4 space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                          <span className="text-xs font-bold text-[#1E40AF] flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-full bg-blue-100 text-[#1D4ED8] flex items-center justify-center text-[10px]">
                              {idx + 1}
                            </span>
                            Soal #{idx + 1} (Bobot: {item.bobot_nilai || 1})
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDragDropFromQuiz(idx)}
                            className="text-[#475569] hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors cursor-pointer text-xs flex items-center gap-1"
                            title="Hapus Soal"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Hapus
                          </button>
                        </div>

                        <DragDropQuiz question={item} isReadOnly={true} showAnswers={true} />
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB CONTENT: PILIHAN BERBOBOT */}
        {quizActiveTab === 'pilihan_berbobot' && (
          <div className="space-y-5">
            <div className="bg-amber-50/85 border border-amber-200 rounded-[12px] p-3.5 flex items-start gap-2.5 text-xs text-amber-950">
              <Star className="w-4 h-4 text-amber-600 fill-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="leading-relaxed">
                <span className="font-bold">Konsep Soal Berbobot Nilai (Tanpa Benar/Salah Mutlak):</span> Setiap pilihan jawaban memiliki poin bobot tersendiri (misalnya A=5, B=4, C=3, D=2, E=1). Peserta akan mendapatkan skor sesuai opsi yang dipilih secara proporsional terhadap bobot maksimal butir soal ini.
              </div>
            </div>

            <form onSubmit={handleAddWeightedToQuiz} className="ui-glass-subcard border-amber-200/90 bg-amber-50/35 p-4 sm:p-5 rounded-[16px] space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-amber-700" aria-hidden="true" /> Tambah Soal Pilihan Berbobot
                </h4>
                <span className="text-[11px] text-[#475569] font-medium">Tentukan poin untuk masing-masing opsi</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Pertanyaan / Pernyataan Soal
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Seberapa siap instansi Anda dalam menerapkan transformasi digital pelayanan publik?"
                  value={newWeightedItem.teks_soal}
                  onChange={(e) => setNewWeightedItem({ ...newWeightedItem, teks_soal: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs text-[#1E293B] leading-relaxed focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-[#1E293B]">
                  Opsi Pilihan Jawaban & Bobot Nilai Poin
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {/* Opsi A */}
                  <div className="flex items-center gap-2 bg-white/85 p-2 rounded-[10px] border border-slate-200/80 shadow-2xs">
                    <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">A</span>
                    <input
                      type="text"
                      placeholder="Teks Opsi A (Wajib)"
                      value={newWeightedItem.opsiA}
                      onChange={(e) => setNewWeightedItem({ ...newWeightedItem, opsiA: e.target.value })}
                      className="w-full text-xs text-[#1E293B] bg-transparent focus:outline-none"
                    />
                    <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 pl-2">
                      <span className="text-[10px] text-[#475569] font-semibold">Poin:</span>
                      <input
                        type="number"
                        min="0"
                        value={newWeightedItem.bobotA}
                        onChange={(e) => setNewWeightedItem({ ...newWeightedItem, bobotA: Number(e.target.value) })}
                        className="w-12 h-7 px-1 bg-amber-50 border border-amber-300 rounded text-center text-xs font-bold text-amber-900"
                      />
                    </div>
                  </div>

                  {/* Opsi B */}
                  <div className="flex items-center gap-2 bg-white/85 p-2 rounded-[10px] border border-slate-200/80 shadow-2xs">
                    <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">B</span>
                    <input
                      type="text"
                      placeholder="Teks Opsi B (Wajib)"
                      value={newWeightedItem.opsiB}
                      onChange={(e) => setNewWeightedItem({ ...newWeightedItem, opsiB: e.target.value })}
                      className="w-full text-xs text-[#1E293B] bg-transparent focus:outline-none"
                    />
                    <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 pl-2">
                      <span className="text-[10px] text-[#475569] font-semibold">Poin:</span>
                      <input
                        type="number"
                        min="0"
                        value={newWeightedItem.bobotB}
                        onChange={(e) => setNewWeightedItem({ ...newWeightedItem, bobotB: Number(e.target.value) })}
                        className="w-12 h-7 px-1 bg-amber-50 border border-amber-300 rounded text-center text-xs font-bold text-amber-900"
                      />
                    </div>
                  </div>

                  {/* Opsi C */}
                  <div className="flex items-center gap-2 bg-white/85 p-2 rounded-[10px] border border-slate-200/80 shadow-2xs">
                    <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">C</span>
                    <input
                      type="text"
                      placeholder="Teks Opsi C (Opsional)"
                      value={newWeightedItem.opsiC}
                      onChange={(e) => setNewWeightedItem({ ...newWeightedItem, opsiC: e.target.value })}
                      className="w-full text-xs text-[#1E293B] bg-transparent focus:outline-none"
                    />
                    <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 pl-2">
                      <span className="text-[10px] text-[#475569] font-semibold">Poin:</span>
                      <input
                        type="number"
                        min="0"
                        value={newWeightedItem.bobotC}
                        onChange={(e) => setNewWeightedItem({ ...newWeightedItem, bobotC: Number(e.target.value) })}
                        className="w-12 h-7 px-1 bg-amber-50 border border-amber-300 rounded text-center text-xs font-bold text-amber-900"
                      />
                    </div>
                  </div>

                  {/* Opsi D */}
                  <div className="flex items-center gap-2 bg-white/85 p-2 rounded-[10px] border border-slate-200/80 shadow-2xs">
                    <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">D</span>
                    <input
                      type="text"
                      placeholder="Teks Opsi D (Opsional)"
                      value={newWeightedItem.opsiD}
                      onChange={(e) => setNewWeightedItem({ ...newWeightedItem, opsiD: e.target.value })}
                      className="w-full text-xs text-[#1E293B] bg-transparent focus:outline-none"
                    />
                    <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 pl-2">
                      <span className="text-[10px] text-[#475569] font-semibold">Poin:</span>
                      <input
                        type="number"
                        min="0"
                        value={newWeightedItem.bobotD}
                        onChange={(e) => setNewWeightedItem({ ...newWeightedItem, bobotD: Number(e.target.value) })}
                        className="w-12 h-7 px-1 bg-amber-50 border border-amber-300 rounded text-center text-xs font-bold text-amber-900"
                      />
                    </div>
                  </div>

                  {/* Opsi E */}
                  <div className="flex items-center gap-2 bg-white/85 p-2 rounded-[10px] border border-slate-200/80 shadow-2xs md:col-span-2">
                    <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">E</span>
                    <input
                      type="text"
                      placeholder="Teks Opsi E (Opsional)"
                      value={newWeightedItem.opsiE}
                      onChange={(e) => setNewWeightedItem({ ...newWeightedItem, opsiE: e.target.value })}
                      className="w-full text-xs text-[#1E293B] bg-transparent focus:outline-none"
                    />
                    <div className="flex items-center gap-1 shrink-0 border-l border-slate-200 pl-2">
                      <span className="text-[10px] text-[#475569] font-semibold">Poin:</span>
                      <input
                        type="number"
                        min="0"
                        value={newWeightedItem.bobotE}
                        onChange={(e) => setNewWeightedItem({ ...newWeightedItem, bobotE: Number(e.target.value) })}
                        className="w-12 h-7 px-1 bg-amber-50 border border-amber-300 rounded text-center text-xs font-bold text-amber-900"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-200/60">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#1E293B]">Bobot Maksimal Soal:</span>
                  <input
                    type="number"
                    min="1"
                    value={newWeightedItem.bobot_nilai || 5}
                    onChange={(e) => setNewWeightedItem({ ...newWeightedItem, bobot_nilai: Number(e.target.value) })}
                    className="w-16 h-8 px-2 bg-white/85 border border-slate-300/80 rounded-[8px] text-xs font-bold text-amber-900 text-center"
                  />
                  <span className="text-[11px] text-[#475569]">(Digunakan saat kalkulasi total nilai)</span>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 text-white rounded-[10px] text-xs font-bold hover:bg-amber-700 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" /> Simpan Soal Berbobot
                </button>
              </div>
            </form>

            {/* Daftar Soal Berbobot */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#475569] uppercase tracking-wider flex items-center gap-1.5">
                <span>Daftar Soal Pilihan Berbobot</span>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  {quizForm.soal.filter((s) => s.tipe_soal === 'pilihan_berbobot').length} Soal
                </span>
              </h4>

              {quizForm.soal.filter((s) => s.tipe_soal === 'pilihan_berbobot').length === 0 ? (
                <div className="ui-glass-subcard text-center py-6 border border-dashed border-slate-300/80 rounded-[14px]">
                  <Star className="w-8 h-8 text-[#475569] mx-auto mb-1.5" aria-hidden="true" />
                  <p className="text-xs font-medium text-[#1E293B]">Belum ada butir soal pilihan berbobot.</p>
                  <p className="text-[11px] text-[#475569]">Tambahkan pertanyaan asesmen / skala bertingkat di atas.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {quizForm.soal
                    .filter((s) => s.tipe_soal === 'pilihan_berbobot')
                    .map((item, idx) => (
                      <div key={idx} className="ui-glass-subcard border-amber-200/80 rounded-[14px] p-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs space-y-1">
                            <p className="font-bold text-[#1E293B] flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center text-[10px] font-bold">
                                {idx + 1}
                              </span>
                              {item.teks_soal}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-bold">
                              Bobot Soal: {item.bobot_nilai || 5}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveWeightedFromQuiz(idx)}
                              className="text-[#475569] hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors cursor-pointer text-xs"
                              title="Hapus Soal"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 pt-1">
                          {Object.entries(item.pilihan_jawaban_json || {}).map(([key, opt]) => (
                            <div
                              key={key}
                              className="flex items-center justify-between text-[11px] bg-amber-50/65 border border-amber-200/70 rounded px-2 py-1"
                            >
                              <span className="text-[#1E293B] truncate pr-1">
                                <strong className="text-amber-900 mr-1">{key}.</strong>
                                {typeof opt === 'object' ? opt.teks : opt}
                              </span>
                              <span className="text-[10px] font-bold bg-amber-200/80 text-amber-950 px-1.5 py-0.5 rounded shrink-0">
                                {typeof opt === 'object' ? opt.bobot : 0} poin
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-3 border-t border-slate-200/70">
          <div className="text-xs text-[#475569]">
            Total Soal: <span className="font-bold text-[#1E293B]">{quizForm.soal.length}</span> (
            {quizForm.soal.filter((s) => s.tipe_soal === 'pilihan_ganda' || !s.tipe_soal).length} PG,{' '}
            {quizForm.soal.filter((s) => s.tipe_soal === 'tts').length} TTS,{' '}
            {quizForm.soal.filter((s) => s.tipe_soal === 'drag_drop').length} Drag & Drop,{' '}
            {quizForm.soal.filter((s) => s.tipe_soal === 'pilihan_berbobot').length} Berbobot)
          </div>
          <div className="flex items-center gap-2">
            {((targetQuizType === 'pre_test' && targetQuizMateri?.pre_test?.kuis_id) ||
              (targetQuizType === 'evaluasi_modul' && getModulQuiz(targetQuizModule, 'evaluasi_modul')?.kuis_id) ||
              (targetQuizType === 'kuis_berbobot' && getModulQuiz(targetQuizModule, 'kuis_berbobot')?.kuis_id)) && (
              <button
                type="button"
                onClick={() => {
                  const qId =
                    targetQuizType === 'pre_test'
                      ? targetQuizMateri?.pre_test?.kuis_id
                      : targetQuizType === 'kuis_berbobot'
                      ? getModulQuiz(targetQuizModule, 'kuis_berbobot')?.kuis_id
                      : getModulQuiz(targetQuizModule, 'evaluasi_modul')?.kuis_id;
                  handleDeleteQuiz(
                    qId,
                    targetQuizType === 'pre_test'
                      ? 'Pre-Test'
                      : targetQuizType === 'kuis_berbobot'
                      ? 'Kuis Berbobot'
                      : 'Kuis'
                  );
                }}
                className="px-3 py-2 bg-white/80 border border-red-200 text-red-700 rounded-[10px] text-xs font-semibold hover:bg-red-50 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Hapus{' '}
                {targetQuizType === 'pre_test'
                  ? 'Pre-Test'
                  : targetQuizType === 'kuis_berbobot'
                  ? 'Kuis Berbobot'
                  : 'Kuis'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white/80 border border-slate-300/80 text-[#1E293B] rounded-[10px] text-xs font-semibold hover:bg-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSaveQuiz}
              className="px-6 py-2 bg-[#1D4ED8] text-white rounded-[10px] text-xs font-semibold hover:bg-[#1E40AF] shadow-sm cursor-pointer"
            >
              Simpan Seluruh{' '}
              {targetQuizType === 'pre_test'
                ? 'Pre-Test'
                : targetQuizType === 'kuis_berbobot'
                ? 'Kuis Berbobot'
                : 'Kuis'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizBuilderModal;
