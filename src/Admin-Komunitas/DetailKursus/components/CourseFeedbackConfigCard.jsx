import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../../../api/axios';
import Swal from 'sweetalert2';
import { Plus, Trash2, Eye, X, Check, HelpCircle, Save } from 'lucide-react';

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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewAnswers, setPreviewAnswers] = useState({});

  useEffect(() => {
    if (onQuestionsChange) {
      onQuestionsChange(questions);
    }
  }, [questions, onQuestionsChange]);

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
    try {
      setLoading(true);
      const res = await api.get(`/admin-komunitas/pembelajaran/${courseId}/kuesioner`);
      const data = res.data?.data || [];
      if (data.length > 0) {
        setQuestions(
          data.map((q) => ({
            kuesioner_id: q.kuesioner_id,
            pertanyaan: q.pertanyaan,
            tipe_skala: q.tipe_skala || 'kepuasan',
            opsi_jawaban: Array.isArray(q.opsi_jawaban) ? q.opsi_jawaban : PRESET_OPTIONS.kepuasan,
            apakah_wajib: q.apakah_wajib ?? true
          }))
        );
      } else {
        setQuestions([]);
      }
    } catch (err) {
      console.error('Error fetching kuesioner:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        pertanyaan: '',
        tipe_skala: 'kepuasan',
        opsi_jawaban: PRESET_OPTIONS.kepuasan,
        apakah_wajib: true
      }
    ]);
  };

  const handleRemoveQuestion = (index) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleQuestionChange = (index, field, value) => {
    setQuestions((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      if (field === 'tipe_skala') {
        if (value === 'kepuasan') {
          copy[index].opsi_jawaban = PRESET_OPTIONS.kepuasan;
        } else if (value === 'pemahaman') {
          copy[index].opsi_jawaban = PRESET_OPTIONS.pemahaman;
        }
      }
      return copy;
    });
  };

  const handleCustomOptionsChange = (index, commaSeparatedString) => {
    const list = commaSeparatedString
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setQuestions((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        opsi_jawaban: list.length > 0 ? list : ['Opsi 1', 'Opsi 2']
      };
      return copy;
    });
  };

  const handleSave = async () => {
    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].pertanyaan.trim()) {
        Swal.fire({
          icon: 'warning',
          title: 'Pertanyaan Belum Lengkap',
          text: `Silakan isi teks pertanyaan pada butir kuesioner #${i + 1}.`,
          confirmButtonColor: '#1D4ED8'
        });
        return;
      }
      if (!questions[i].opsi_jawaban || questions[i].opsi_jawaban.length < 2) {
        Swal.fire({
          icon: 'warning',
          title: 'Opsi Jawaban Kurang',
          text: `Butir kuesioner #${i + 1} minimal harus memiliki 2 opsi pilihan ganda.`,
          confirmButtonColor: '#1D4ED8'
        });
        return;
      }
    }

    try {
      setSaving(true);
      await api.post(`/admin-komunitas/pembelajaran/${courseId}/kuesioner`, {
        soal: questions
      });
      Swal.fire({
        icon: 'success',
        title: 'Kuesioner Tersimpan',
        text: 'Format kuesioner evaluasi kursus berhasil diperbarui dan siap digunakan.',
        timer: 1800,
        showConfirmButton: false
      });
      fetchKuesioner();
    } catch (err) {
      console.error('Error saving kuesioner:', err);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan',
        text: err.response?.data?.message || 'Terjadi kesalahan saat menyimpan kuesioner.',
        confirmButtonColor: '#1D4ED8'
      });
    } finally {
      setSaving(false);
    }
  };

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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200/90 rounded-[10px] text-xs font-semibold text-[#1E293B] bg-white/85 hover:bg-white transition-colors shadow-2xs cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Pratinjau Kuesioner</span>
          </button>
        </div>
      </div>

      {/* Body List */}
      <div className="p-6 space-y-5">
        {loading ? (
          <div className="py-8 text-center text-xs text-[#475569]">Memuat konfigurasi kuesioner...</div>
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
              questions.map((q, idx) => (
                <div
                  key={idx}
                  className="ui-glass-subcard p-4 rounded-[14px] hover:bg-white/80 hover:border-blue-200 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-blue-50 border border-blue-200 text-[#1D4ED8] font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-[#1E293B]">Pertanyaan #{idx + 1}</span>
                    </div>

                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(idx)}
                        className="text-[#475569] hover:text-red-700 transition-colors p-1 cursor-pointer"
                        title="Hapus Pertanyaan"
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
                      onChange={(e) => handleQuestionChange(idx, 'pertanyaan', e.target.value)}
                      placeholder="Contoh: Seberapa mudah materi pada kursus ini untuk dipahami dan dipelajari?"
                      className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[12px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] disabled:bg-slate-100/70"
                    />
                  </div>

                  {/* Format Pilihan Ganda & Tipe Skala */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center pt-1 text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                        Jenis Skala Pilihan Ganda:
                      </label>
                      <select
                        disabled={isReadOnly}
                        value={q.tipe_skala}
                        onChange={(e) => handleQuestionChange(idx, 'tipe_skala', e.target.value)}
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
                        <input
                          type="text"
                          disabled={isReadOnly}
                          value={q.opsi_jawaban.join(', ')}
                          onChange={(e) => handleCustomOptionsChange(idx, e.target.value)}
                          placeholder="Pisahkan pilihan dengan koma, contoh: Sangat Baik, Cukup, Kurang"
                          className="w-full px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                        />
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
              ))
            )}
            </div>

            {!isReadOnly && (
              <button
                type="button"
                onClick={handleAddQuestion}
                className="w-full py-2.5 bg-white/55 border border-dashed border-slate-300/90 rounded-[12px] text-xs font-semibold text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8] hover:bg-blue-50/50 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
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
                  <div key={idx} className="ui-glass-subcard p-4 rounded-[14px] space-y-3">
                    <p className="text-xs font-semibold text-[#1E293B] leading-snug">
                      <span className="text-[#1D4ED8] font-bold mr-1.5">{idx + 1}.</span>
                      {q.pertanyaan || `Pertanyaan #${idx + 1}`}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {q.opsi_jawaban.map((opt, oIdx) => {
                        const isSelected = previewAnswers[idx] === opt;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => setPreviewAnswers({ ...previewAnswers, [idx]: opt })}
                            className={`px-3 py-2 text-xs font-medium rounded-[10px] border text-left transition-all flex items-center justify-between cursor-pointer ${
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
        </div>,
        document.body
      )}
    </section>
  );
}
