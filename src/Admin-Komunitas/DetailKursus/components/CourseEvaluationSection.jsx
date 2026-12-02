import React from 'react';
import { BookOpen, Star, Plus, Edit2, ChevronDown } from 'lucide-react';

const CourseEvaluationSection = ({
  modules,
  course,
  setCourse,
  postTest,
  setPostTest,
  getModulQuiz,
  handleOpenQuizModal,
  handleSavePostTestConfig,
  isReadOnly,
  onNavigate
}) => {
  return (
    <section className="ui-clean-card overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200/70 bg-white/45">
        <h2 className="font-bold text-[#1E293B]">Evaluasi Pembelajaran (Kuis & Post Test)</h2>
      </div>
      <div className="p-6 space-y-8">
        {/* Kuis per Modul */}
        <div>
          <h3 className="text-sm font-bold text-[#1E293B] mb-1">Kuis Evaluasi per Modul</h3>
          <p className="text-xs text-[#475569] mb-4">
            Setiap modul wajib memiliki minimal 1 kuis pemahaman sebelum kursus diajukan approval.
          </p>

          <div className="space-y-3">
            {modules.length === 0 ? (
              <p className="text-xs text-[#475569] italic">Tambahkan modul terlebih dahulu untuk menyusun kuis.</p>
            ) : (
              modules.map((m) => {
                const evalQuiz = getModulQuiz(m, 'evaluasi_modul');
                const hasEvalQuiz = Boolean(evalQuiz && evalQuiz.kuis_id);
                const evalCount = evalQuiz?.soal_kuis?.length || 0;

                const weightedQuiz = getModulQuiz(m, 'kuis_berbobot');
                const hasWeightedQuiz = Boolean(weightedQuiz && weightedQuiz.kuis_id);
                const weightedCount = weightedQuiz?.soal_kuis?.length || 0;

                return (
                  <div
                    key={m.modul_id}
                    className="ui-glass-subcard p-4 rounded-[14px] space-y-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-[#1E293B]">{m.judul_modul}</p>
                      <span className="text-[11px] text-[#475569] font-semibold bg-white/80 px-2 py-0.5 rounded-[8px] border border-slate-200/80">
                        Modul #{m.urutan || 1}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      {/* 1. Kuis Evaluasi Modul */}
                      <div
                        className={`p-3.5 rounded-[12px] border flex flex-col justify-between gap-3 ${
                          hasEvalQuiz
                            ? 'bg-white/80 border-blue-200 shadow-2xs'
                            : 'bg-white/50 border-dashed border-slate-300/80'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-[#1E293B] flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" /> Kuis Evaluasi Modul
                            </span>
                            {hasEvalQuiz ? (
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">
                                Aktif ({evalCount} Soal)
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-slate-100 text-[#475569] text-[10px] font-bold rounded-full">
                                Belum Ada
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#475569]">
                            {hasEvalQuiz
                              ? `Durasi: ${evalQuiz?.durasi_menit || 15}m • KKM: ${evalQuiz?.nilai_kelulusan ?? 70}% • Percobaan: ${evalQuiz?.maks_percobaan === 0 ? 'Tanpa Batas' : `${evalQuiz?.maks_percobaan ?? 3}x`}`
                              : 'Kuis evaluasi pemahaman modul dengan sistem salah & benar.'}
                          </p>
                        </div>
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => handleOpenQuizModal(m, 'evaluasi_modul')}
                            className={`flex items-center justify-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-[10px] transition-colors cursor-pointer ${
                              hasEvalQuiz
                                ? 'bg-blue-50 text-[#1D4ED8] border border-blue-200 hover:bg-blue-100'
                                : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                            }`}
                          >
                            {hasEvalQuiz ? (
                              <>
                                <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> Edit Kuis Evaluasi
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Buat Kuis Evaluasi
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* 2. Kuis Nilai Berbobot */}
                      <div
                        className={`p-3.5 rounded-[12px] border flex flex-col justify-between gap-3 ${
                          hasWeightedQuiz
                            ? 'bg-white/80 border-amber-300 shadow-2xs'
                            : 'bg-amber-50/45 border-dashed border-amber-300/80'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                              <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500" aria-hidden="true" /> Kuis Nilai Berbobot
                            </span>
                            {hasWeightedQuiz ? (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-bold rounded-full">
                                Aktif ({weightedCount} Soal)
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-slate-100 text-[#475569] text-[10px] font-bold rounded-full">
                                Opsional
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#475569]">
                            {hasWeightedQuiz
                              ? `Durasi: ${weightedQuiz?.durasi_menit || 15}m • Penilaian Bobot Nilai • Percobaan: ${weightedQuiz?.maks_percobaan === 0 ? 'Tanpa Batas' : `${weightedQuiz?.maks_percobaan ?? 3}x`}`
                              : 'Kuis dengan bobot nilai tiap butir & opsi jawaban (asesmen / skala nilai).'}
                          </p>
                        </div>
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => handleOpenQuizModal(m, 'kuis_berbobot')}
                            className={`flex items-center justify-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-[10px] transition-colors cursor-pointer ${
                              hasWeightedQuiz
                                ? 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
                                : 'bg-amber-600 text-white hover:bg-amber-700'
                            }`}
                          >
                            {hasWeightedQuiz ? (
                              <>
                                <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> Edit Kuis Berbobot
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Buat Kuis Berbobot
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="h-px bg-slate-200/70 w-full"></div>

        {/* Konfigurasi Post Test */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#1E293B]">Konfigurasi Post Test Akhir</h3>
              <p className="text-xs text-[#475569]">Evaluasi kelulusan komprehensif setelah seluruh modul diselesaikan.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Nilai Kelulusan (Passing Grade)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  disabled={isReadOnly}
                  value={course.nilai_kelulusan ?? 70}
                  onChange={(e) => setCourse({ ...course, nilai_kelulusan: e.target.value === '' ? '' : Number(e.target.value) })}
                  className="w-full pl-4 pr-10 py-2 bg-white/85 border border-slate-300/80 rounded-[12px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] disabled:bg-slate-100/70 disabled:text-[#475569]"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#475569] text-sm font-medium">%</span>
              </div>
              <span className="text-[10px] text-[#475569] mt-1 block">
                Standar nilai minimal kelulusan Post Test (0-100%).
              </span>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#1E293B]">
                  Batas Maksimal Percobaan (Kuis Post Test)
                </label>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                    Number(postTest?.maks_percobaan ?? 3) === 0
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-blue-50 text-[#1D4ED8] border border-blue-200'
                  }`}
                >
                  {Number(postTest?.maks_percobaan ?? 3) === 0
                    ? '∞ Tanpa Batas (Unlimited)'
                    : `Maks. ${postTest?.maks_percobaan ?? 3} Kali`}
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  disabled={isReadOnly}
                  placeholder="Isi 0 untuk Unlimited atau ketik jumlah batas..."
                  value={postTest?.maks_percobaan ?? 3}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPostTest((prev) => {
                      const nextVal = val === '' ? '' : Math.max(0, parseInt(val, 10) || 0);
                      return prev ? { ...prev, maks_percobaan: nextVal } : { maks_percobaan: nextVal };
                    });
                  }}
                  onBlur={(e) => {
                    if (e.target.value === '' || e.target.value === null) {
                      setPostTest((prev) => (prev ? { ...prev, maks_percobaan: 0 } : { maks_percobaan: 0 }));
                    }
                  }}
                  className="w-full px-3.5 py-2 pr-20 bg-white/85 border border-slate-300/80 rounded-[12px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] disabled:bg-slate-100/70 disabled:text-[#475569]"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#475569] font-semibold pointer-events-none">
                  {Number(postTest?.maks_percobaan ?? 3) === 0 ? 'Unlimited' : 'Kali'}
                </span>
              </div>
              {!isReadOnly && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[10px] text-[#475569] mr-1">Pilihan Cepat:</span>
                  {[
                    { label: '0 (Unlimited)', value: 0 },
                    { label: '1x', value: 1 },
                    { label: '2x', value: 2 },
                    { label: '3x', value: 3 },
                    { label: '5x', value: 5 },
                    { label: '10x', value: 10 }
                  ].map((preset) => {
                    const isActive =
                      postTest?.maks_percobaan !== '' &&
                      Number(postTest?.maks_percobaan ?? 3) === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() =>
                          setPostTest((prev) =>
                            prev ? { ...prev, maks_percobaan: preset.value } : { maks_percobaan: preset.value }
                          )
                        }
                        className={`px-2 py-0.5 rounded-[8px] text-[10px] font-semibold border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-white/70 text-[#475569] border-slate-200/80 hover:bg-blue-50 hover:text-[#1D4ED8] hover:border-blue-200'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              )}
              <span className="text-[10px] text-[#475569] mt-1 block">
                Isi <b>0</b> untuk tanpa batasan percobaan (Unlimited), atau ketik bebas angka batas maksimal percobaan.
              </span>
            </div>
          </div>
        </div>

        <div className="h-px bg-slate-200/70 w-full"></div>

        {/* Bank Soal Link Card */}
        <div className="ui-glass-subcard flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-blue-50/45 rounded-[14px] border-blue-200/80">
          <div>
            <h3 className="text-sm font-bold text-[#1E293B] mb-1">Bank Soal Post Test</h3>
            <p className="text-xs text-[#475569]">
              Total <span className="font-bold text-[#1D4ED8]">{postTest?.soal_post_test?.length || 0} Pertanyaan</span> telah dikonfigurasi pada Bank Soal kursus ini.
            </p>
          </div>
          {!isReadOnly && (
            <button
              onClick={() => {
                localStorage.setItem('adminKomunitasCourseId', course.pembelajaran_id);
                if (onNavigate) onNavigate('bank-soal');
              }}
              className="w-full sm:w-auto px-5 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[12px] text-sm font-semibold transition-colors shadow-sm text-center cursor-pointer"
            >
              Kelola Bank Soal
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default CourseEvaluationSection;
