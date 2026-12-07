import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import api from '../../../api/axios';
import { Plus, Trash2, Eye, X, Check, HelpCircle, AlertCircle } from 'lucide-react';
import { useAdminKomunitasTheme } from '../../utils/adminKomunitasTheme';
import FeedbackPagination from './FeedbackPagination';

const QUESTIONS_PER_PAGE = 5;

const PRESET_OPTIONS = {
  kepuasan: [
    'Sangat Puas',
    'Puas',
    'Cukup Puas',
    'Kurang Puas',
    'Tidak Puas'
  ],
  pemahaman: [
    'Sangat Mudah Dipahami',
    'Mudah Dipahami',
    'Cukup Dipahami',
    'Sulit Dipahami',
    'Tidak Dapat Dipahami'
  ]
};

export default function CourseFeedbackConfigCard({
  courseId,
  isReadOnly = false,
  onQuestionsChange
}) {
  const { theme } = useAdminKomunitasTheme();
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewAnswers, setPreviewAnswers] = useState({});
  const nextClientIdRef = useRef(1);
  const fetchSeqRef = useRef(0);

  const normalizeQuestion = (q) => {
    const tipe = q?.tipe_skala || 'kepuasan';
    const defaultOptions = PRESET_OPTIONS[tipe] || PRESET_OPTIONS.kepuasan;
    const options = Array.isArray(q?.opsi_jawaban) ? q.opsi_jawaban : defaultOptions;
    return {
      _clientId: q?.kuesioner_id ? `db-${q.kuesioner_id}` : `local-${nextClientIdRef.current++}`,
      kuesioner_id: q?.kuesioner_id,
      pertanyaan: q?.pertanyaan ?? '',
      tipe_skala: tipe,
      opsi_jawaban: options,
      rawCustomOptions: options.join(', '),
      apakah_wajib: q?.apakah_wajib ?? true
    };
  };

  useEffect(() => {
    if (onQuestionsChange && hasLoaded && !fetchError) {
      onQuestionsChange(
        questions.map(({ _clientId, rawCustomOptions, ...clean }) => clean)
      );
    }
  }, [questions, hasLoaded, fetchError, onQuestionsChange]);

  useEffect(() => {
    if (courseId) {
      fetchKuesioner();
    }
  }, [courseId]);

  useEffect(() => {
    if (!showPreviewModal) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowPreviewModal(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showPreviewModal]);

  const fetchKuesioner = async () => {
    const requestSeq = ++fetchSeqRef.current;
    try {
      setLoading(true);
      setFetchError(null);
      setHasLoaded(false);
      setCurrentPage(1);
      setPreviewAnswers({});
      const res = await api.get(`/admin-komunitas/pembelajaran/${courseId}/kuesioner`);
      if (requestSeq !== fetchSeqRef.current) return;
      const data = Array.isArray(res.data?.data) ? res.data.data : [];
      setQuestions(data.map(normalizeQuestion));
      setHasLoaded(true);
    } catch (err) {
      if (requestSeq !== fetchSeqRef.current) return;
      console.error('Error fetching kuesioner:', err);
      setFetchError(
        err.response?.data?.message || 'Gagal memuat konfigurasi kuesioner. Silakan coba lagi.'
      );
    } finally {
      if (requestSeq === fetchSeqRef.current) {
        setLoading(false);
      }
    }
  };

  const handleAddQuestion = () => {
    const targetPage = Math.max(1, Math.ceil((questions.length + 1) / QUESTIONS_PER_PAGE));
    setQuestions((prev) => [
      ...prev,
      normalizeQuestion({
        pertanyaan: '',
        tipe_skala: 'kepuasan',
        opsi_jawaban: PRESET_OPTIONS.kepuasan,
        apakah_wajib: true
      })
    ]);
    setCurrentPage(targetPage);
  };

  const handleRemoveQuestion = (clientId) => {
    setQuestions((prev) => {
      const next = prev.filter((q) => q._clientId !== clientId);
      const nextLastPage = Math.max(1, Math.ceil(next.length / QUESTIONS_PER_PAGE));
      setCurrentPage((page) => Math.min(page, nextLastPage));
      return next;
    });
    setPreviewAnswers((prev) => {
      if (!(clientId in prev)) return prev;
      const copy = { ...prev };
      delete copy[clientId];
      return copy;
    });
  };

  const handleQuestionChange = (clientId, field, value) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q._clientId !== clientId) return q;
        const updated = { ...q, [field]: value };
        if (field === 'tipe_skala') {
          if (value === 'kepuasan') {
            updated.opsi_jawaban = PRESET_OPTIONS.kepuasan;
            updated.rawCustomOptions = PRESET_OPTIONS.kepuasan.join(', ');
          } else if (value === 'pemahaman') {
            updated.opsi_jawaban = PRESET_OPTIONS.pemahaman;
            updated.rawCustomOptions = PRESET_OPTIONS.pemahaman.join(', ');
          } else if (value === 'kustom') {
            updated.rawCustomOptions = q.rawCustomOptions ?? q.opsi_jawaban.join(', ');
          }
        }
        return updated;
      })
    );
  };

  const handleCustomOptionsChange = (clientId, commaSeparatedString) => {
    const list = commaSeparatedString
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setQuestions((prev) =>
      prev.map((q) =>
        q._clientId === clientId
          ? {
              ...q,
              rawCustomOptions: commaSeparatedString,
              opsi_jawaban: list
            }
          : q
      )
    );
  };

  const totalQuestions = questions.length;
  const lastPage = Math.max(1, Math.ceil(totalQuestions / QUESTIONS_PER_PAGE));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), lastPage);
  const startIndex = (safeCurrentPage - 1) * QUESTIONS_PER_PAGE;
  const paginatedQuestions = questions.slice(startIndex, startIndex + QUESTIONS_PER_PAGE);
  const from = totalQuestions > 0 ? startIndex + 1 : 0;
  const to = totalQuestions > 0 ? Math.min(totalQuestions, startIndex + paginatedQuestions.length) : 0;

  return (
    <section className="ui-clean-card overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200/70 bg-white/45 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-bold text-[#1E293B] text-base">Kuesioner Evaluasi Kursus (Feedback Peserta)</h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Susun butir pertanyaan evaluasi yang wajib dijawab peserta di halaman kelulusan sebelum mengunduh sertifikat.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreviewModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200/90 rounded-[10px] text-xs font-semibold text-[#1E293B] bg-white/85 hover:bg-white transition-colors shadow-2xs cursor-pointer min-h-[36px]"
          >
            <Eye className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Pratinjau Kuesioner</span>
          </button>
        </div>
      </div>

      {/* Body List */}
      <div className="p-6 space-y-5">
        {loading ? (
          <div aria-busy="true" className="space-y-3">
            {[1, 2].map((skeleton) => (
              <div key={skeleton} className="ui-glass-subcard p-4 rounded-[14px] animate-pulse space-y-3">
                <div className="h-4 w-32 bg-slate-200/80 rounded" />
                <div className="h-9 w-full bg-slate-200/70 rounded-[12px]" />
              </div>
            ))}
          </div>
        ) : fetchError ? (
          <div
            role="alert"
            className="ui-glass-subcard border border-red-200 bg-red-50/85 p-5 rounded-[14px] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h4 className="text-sm font-bold text-[#1E293B]">Gagal Memuat Kuesioner</h4>
                <p className="text-xs text-[#475569] mt-0.5">{fetchError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchKuesioner}
              className="px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[10px] text-xs font-semibold transition-colors cursor-pointer min-h-[36px] shrink-0"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {questions.length === 0 ? (
                <div className="ui-glass-subcard text-center py-8 border border-dashed border-slate-300/80 rounded-[14px] space-y-2">
                  <div className="w-10 h-10 mx-auto rounded-full bg-blue-50 flex items-center justify-center text-[#1D4ED8]">
                    <HelpCircle className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-medium text-[#1E293B]">Belum Ada Butir Pertanyaan Kuesioner</p>
                  <p className="text-xs text-[#475569] max-w-md mx-auto">
                    Kuesioner evaluasi bersifat opsional. Klik tombol di bawah untuk menambahkan butir pertanyaan evaluasi bagi peserta kursus.
                  </p>
                </div>
              ) : (
                paginatedQuestions.map((q, pageIdx) => {
                  const globalIndex = startIndex + pageIdx;

                  return (
                    <div
                      key={q._clientId}
                      className="ui-glass-subcard p-4 rounded-[14px] hover:bg-white/80 hover:border-blue-200 transition-all space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-blue-50 border border-blue-200 text-[#1D4ED8] font-bold text-xs flex items-center justify-center shrink-0">
                            {globalIndex + 1}
                          </span>
                          <span className="text-xs font-bold text-[#1E293B]">Pertanyaan #{globalIndex + 1}</span>
                        </div>

                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestion(q._clientId)}
                            className="text-[#475569] hover:text-red-700 transition-colors p-1.5 rounded-[8px] cursor-pointer min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
                            title="Hapus Pertanyaan"
                            aria-label={`Hapus Pertanyaan #${globalIndex + 1}`}
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      {/* Pertanyaan Input */}
                      <div>
                        <input
                          type="text"
                          disabled={isReadOnly}
                          value={q.pertanyaan}
                          onChange={(e) => handleQuestionChange(q._clientId, 'pertanyaan', e.target.value)}
                          placeholder="Contoh: Seberapa mudah materi pada kursus ini untuk dipahami dan dipelajari?"
                          className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[12px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] disabled:bg-slate-100/70"
                        />
                      </div>

                      {/* Format Pilihan Ganda & Tipe Skala */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start pt-1 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                            Jenis Skala Pilihan Ganda:
                          </label>
                          <select
                            disabled={isReadOnly}
                            value={q.tipe_skala}
                            onChange={(e) => handleQuestionChange(q._clientId, 'tipe_skala', e.target.value)}
                            className="w-full px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[10px] font-medium text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                          >
                            <option value="kepuasan">Skala Kepuasan (Puas s.d. Tidak Puas)</option>
                            <option value="pemahaman">Skala Pemahaman (Mudah s.d. Sulit Dipahami)</option>
                            <option value="kustom">Pilihan Kustom (Manual)</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                            Pratinjau Opsi Jawaban:
                          </label>
                          {q.tipe_skala === 'kustom' ? (
                            <>
                              <input
                                type="text"
                                disabled={isReadOnly}
                                value={q.rawCustomOptions ?? q.opsi_jawaban.join(', ')}
                                onChange={(e) => handleCustomOptionsChange(q._clientId, e.target.value)}
                                placeholder="Pisahkan pilihan dengan koma, contoh: Sangat Baik, Cukup, Kurang"
                                className="w-full px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                              />
                              {q.opsi_jawaban.length < 2 && (
                                <p className="text-[11px] text-[#B45309] mt-1">
                                  Minimal 2 opsi jawaban dipisahkan tanda koma.
                                </p>
                              )}
                            </>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {q.opsi_jawaban.map((opt, oIdx) => (
                                <span
                                  key={oIdx}
                                  className="px-2.5 py-1 bg-white/85 border border-slate-200/80 rounded-[8px] text-[11px] text-[#1E293B] font-medium shadow-2xs"
                                >
                                  {opt}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <FeedbackPagination
              currentPage={safeCurrentPage}
              lastPage={lastPage}
              total={totalQuestions}
              from={from}
              to={to}
              itemLabel="pertanyaan"
              ariaLabel="Navigasi halaman kuesioner feedback"
              hideWhenSinglePage={true}
              onPageChange={setCurrentPage}
            />

            {!isReadOnly && (
              <button
                type="button"
                onClick={handleAddQuestion}
                className="w-full py-2.5 bg-white/55 border border-dashed border-slate-300/90 rounded-[12px] text-xs font-semibold text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8] hover:bg-blue-50/50 transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Tambah Butir Pertanyaan Kuesioner</span>
              </button>
            )}
          </>
        )}
      </div>

      {/* MODAL PRATINJAU KUESIONER KURSUS (PREVIEW) */}
      {showPreviewModal && typeof document !== 'undefined' && createPortal(
        <div className="admin-komunitas-shell" data-komunitas-theme={theme}>
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 ui-glass-modal-backdrop"
            onClick={() => setShowPreviewModal(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="preview-kuesioner-title"
              onClick={(e) => e.stopPropagation()}
              className="ui-glass-modal max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden"
            >
              <div className="px-6 pt-5 pb-3.5 border-b border-slate-200/70 flex items-center justify-between shrink-0">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-[#1D4ED8] border border-blue-200">
                    Pratinjau Kursus (Tampilan Peserta)
                  </span>
                  <h3 id="preview-kuesioner-title" className="font-bold text-[#1E293B] text-lg mt-1">
                    Kuesioner Evaluasi & Kepuasan Pelatihan
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  aria-label="Tutup pratinjau kuesioner"
                  className="text-[#475569] hover:text-[#1E293B] min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-[10px] hover:bg-white/80 cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div
                tabIndex={0}
                className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-4"
              >
                <p className="text-xs text-[#475569] leading-relaxed">
                  Berikut adalah pratinjau form evaluasi yang akan ditampilkan kepada peserta pada halaman kelulusan. Peserta wajib melengkapi kuesioner ini agar tombol unduh sertifikat resmi menjadi aktif.
                </p>

                <div className="space-y-4">
                  {questions.length === 0 ? (
                    <div className="ui-glass-subcard text-center py-8 text-xs text-[#475569] border border-dashed border-slate-300/80 rounded-[14px]">
                      Belum ada butir pertanyaan kuesioner yang ditambahkan.
                    </div>
                  ) : (
                    questions.map((q, idx) => (
                      <div key={q._clientId} className="ui-glass-subcard p-4 rounded-[14px] space-y-3">
                        <p className="text-xs font-semibold text-[#1E293B] leading-snug">
                          <span className="text-[#1D4ED8] font-bold mr-1.5">{idx + 1}.</span>
                          {q.pertanyaan || `Pertanyaan #${idx + 1}`}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {q.opsi_jawaban.map((opt, oIdx) => {
                            const isSelected = previewAnswers[q._clientId] === opt;
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => setPreviewAnswers({ ...previewAnswers, [q._clientId]: opt })}
                                className={`px-3 py-2 text-xs font-medium rounded-[10px] border text-left transition-all flex items-center justify-between cursor-pointer min-h-[40px] ${
                                  isSelected
                                    ? 'bg-blue-50/90 border-[#1D4ED8] text-[#1D4ED8] font-semibold'
                                    : 'bg-white/75 border-slate-200/80 text-[#1E293B] hover:border-blue-300'
                                }`}
                              >
                                <span>{opt}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="px-6 py-4 border-t border-slate-200/70 flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="px-5 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[10px] text-xs font-semibold transition-colors cursor-pointer min-h-[40px]"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
