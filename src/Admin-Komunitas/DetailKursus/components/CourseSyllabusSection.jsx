import React from 'react';
import {
  Plus, BookOpen, ChevronDown, Edit, Edit2, Trash2, FileText, Layers, Package, Video, Eye, Globe, Clock
} from 'lucide-react';
import { getStorageUrl } from '../../../utils/url';

const CourseSyllabusSection = ({
  modules,
  totalJp,
  isReadOnly,
  openModuleIds,
  toggleModuleOpen,
  handleOpenAddModuleModal,
  handleOpenEditModuleModal,
  handleDeleteModule,
  handleOpenAddMaterialModal,
  handleOpenEditMaterialModal,
  handleDeleteMaterial,
  handleOpenQuizModal
}) => {
  return (
    <section className="ui-clean-card overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200/70 bg-white/45 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-bold text-[#1E293B]">Modul & Materi Pembelajaran</h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50/90 text-indigo-800 border border-indigo-200">
              Total: {totalJp % 1 === 0 ? totalJp : totalJp.toFixed(2)} JP
            </span>
          </div>
          <p className="text-xs text-[#475569]">Kelola bab, dokumen bacaan PDF, dan video pendukung.</p>
        </div>
        {!isReadOnly && (
          <button
            onClick={handleOpenAddModuleModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50/90 border border-blue-200 text-[#1D4ED8] text-sm font-semibold rounded-[10px] hover:bg-blue-100 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> Tambah Modul
          </button>
        )}
      </div>

      <div className="p-6 space-y-4">
        {modules.length === 0 ? (
          <div className="ui-glass-subcard py-10 text-center border-2 border-dashed border-slate-300/80 rounded-[14px]">
            <BookOpen className="w-10 h-10 text-[#475569] mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#1E293B]">Belum ada modul pada kursus ini</p>
            <p className="text-xs text-[#475569] mt-1 mb-4">Mulai dengan menambahkan modul pembelajaran pertama.</p>
            {!isReadOnly && (
              <button
                onClick={handleOpenAddModuleModal}
                className="px-4 py-2 bg-[#1D4ED8] text-white rounded-[10px] text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                Tambah Modul Sekarang
              </button>
            )}
          </div>
        ) : (
          modules.map((modul, idx) => {
            const isOpen = !!openModuleIds[modul.modul_id];
            const materiList = modul.materi || [];

            return (
              <div key={modul.modul_id} className="ui-glass-subcard rounded-[14px] overflow-hidden transition-all">
                {/* Accordion Header */}
                <div
                  className={`flex items-center justify-between px-4 py-3.5 cursor-pointer transition-colors ${
                    isOpen ? 'bg-blue-50/55 border-b border-blue-200/70' : 'bg-white/40 hover:bg-white/75'
                  }`}
                >
                  <div
                    className="flex items-center gap-3 text-sm font-bold text-[#1E293B] flex-1 min-w-0"
                    onClick={() => toggleModuleOpen(modul.modul_id)}
                  >
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#1D4ED8] text-xs flex items-center justify-center font-bold shrink-0">
                      {idx + 1}
                    </span>
                    {modul.thumbnail_url && (
                      <img
                        src={modul.thumbnail_url}
                        alt={modul.judul_modul}
                        className="w-8 h-8 rounded-md object-cover border border-slate-200 shrink-0"
                      />
                    )}
                    <span className="truncate">{modul.judul_modul}</span>
                    <span className="text-xs font-normal text-[#475569] hidden sm:inline">
                      ({materiList.length} Materi • {modul.durasi_total_menit || 0} Menit)
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-50/90 text-indigo-800 border border-indigo-200 shrink-0">
                      {parseFloat(modul.jp_modul || 0)} JP
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isReadOnly && (
                      <>
                        <button
                          onClick={() => handleOpenAddMaterialModal(modul.modul_id)}
                          title="Tambah Materi"
                          className="px-2.5 py-1 bg-white/85 border border-slate-200 text-[#1D4ED8] hover:bg-blue-50 rounded-[8px] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" /> <span className="hidden sm:inline">Materi</span>
                        </button>
                        <button
                          onClick={() => handleOpenEditModuleModal(modul)}
                          title="Edit Modul"
                          className="p-1 text-[#475569] hover:text-[#1D4ED8] rounded hover:bg-blue-50 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          onClick={() => handleDeleteModule(modul.modul_id, modul.judul_modul)}
                          title="Hapus Modul"
                          className="p-1 text-[#475569] hover:text-red-700 rounded hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => toggleModuleOpen(modul.modul_id)}
                      className="p-1 text-[#475569] hover:text-[#1E293B] cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                {/* Accordion Body */}
                {isOpen && (
                  <div className="p-4 sm:p-5 bg-white/45 space-y-4">
                    {(modul.deskripsi || modul.gambaran_umum || modul.thumbnail_url) && (
                      <div className="text-xs text-[#475569] bg-white/75 p-3 rounded-[10px] border border-white/90 flex items-start gap-3">
                        {modul.thumbnail_url && (
                          <img
                            src={modul.thumbnail_url}
                            alt={modul.judul_modul}
                            className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        )}
                        <div className="flex-1">
                          <span className="font-semibold text-[#1E293B] block mb-0.5">Deskripsi Modul:</span>
                          <span className="leading-relaxed text-[#475569]">
                            {modul.deskripsi || modul.gambaran_umum || '-'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Materi List */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-bold text-[#475569] uppercase tracking-wider">Daftar Materi:</h4>
                        <span className="text-[11px] text-[#475569]">Total: {materiList.length} berkas</span>
                      </div>

                      {materiList.length === 0 ? (
                        <div className="p-4 text-center border border-dashed border-slate-300/80 rounded-[12px] bg-white/55">
                          <p className="text-xs text-[#475569] mb-2">Belum ada berkas materi di modul ini.</p>
                          {!isReadOnly && (
                            <button
                              onClick={() => handleOpenAddMaterialModal(modul.modul_id)}
                              className="text-xs font-semibold text-[#1D4ED8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Tambah materi sekarang
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {materiList.map((mat) => (
                            <div
                              key={mat.materi_id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border border-white/90 rounded-[12px] bg-white/70 hover:bg-white/90 transition-colors gap-2"
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div
                                  className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 ${
                                    mat.tipe_materi === 'pdf'
                                      ? 'bg-red-50 text-red-600'
                                      : mat.tipe_materi === 'h5p'
                                      ? 'bg-purple-50 text-purple-700'
                                      : mat.tipe_materi === 'scorm'
                                      ? 'bg-amber-50 text-amber-700'
                                      : mat.tipe_materi === 'tautan_web'
                                      ? 'bg-sky-50 text-sky-700'
                                      : 'bg-blue-50 text-[#1D4ED8]'
                                  }`}
                                >
                                  {mat.tipe_materi === 'pdf' ? (
                                    <FileText className="w-4 h-4" aria-hidden="true" />
                                  ) : mat.tipe_materi === 'h5p' ? (
                                    <Layers className="w-4 h-4" aria-hidden="true" />
                                  ) : mat.tipe_materi === 'scorm' ? (
                                    <Package className="w-4 h-4" aria-hidden="true" />
                                  ) : mat.tipe_materi === 'tautan_web' ? (
                                    <Globe className="w-4 h-4" aria-hidden="true" />
                                  ) : (
                                    <Video className="w-4 h-4" aria-hidden="true" />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-sm font-semibold text-[#1E293B] truncate">
                                      {mat.judul_materi}
                                    </p>
                                    {mat.tipe_materi === 'h5p' && (
                                      <span className="px-2 py-0.5 bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-bold rounded-full flex items-center gap-1">
                                        <Layers className="w-3 h-3 text-purple-600" aria-hidden="true" />
                                        H5P Interaktif
                                      </span>
                                    )}
                                    {mat.tipe_materi === 'scorm' && (
                                      <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold rounded-full flex items-center gap-1">
                                        <Package className="w-3 h-3 text-amber-600" aria-hidden="true" />
                                        SCORM Interaktif
                                      </span>
                                    )}
                                    {mat.tipe_materi === 'tautan_web' && (
                                      <span className="px-2 py-0.5 bg-sky-50 text-sky-800 border border-sky-200 text-[10px] font-bold rounded-full flex items-center gap-1">
                                        <Globe className="w-3 h-3 text-sky-600" aria-hidden="true" />
                                        Webview / Tautan Web
                                      </span>
                                    )}
                                    {mat.pre_test ? (
                                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold rounded-full">
                                        Pre-test Aktif ({mat.pre_test.durasi_menit || 15}m)
                                      </span>
                                    ) : (
                                      <span className="px-2 py-0.5 bg-slate-100 text-[#475569] text-[10px] rounded-full">
                                        Tanpa Pre-test
                                      </span>
                                    )}
                                    {(mat.tipe_materi === 'h5p' || mat.tipe_materi === 'scorm') && (
                                      <span className="px-2 py-0.5 bg-blue-50 text-[#1D4ED8] border border-blue-200 text-[10px] font-bold rounded-full flex items-center gap-1">
                                        <Clock className="w-3 h-3 text-[#1D4ED8]" aria-hidden="true" />
                                        Tombol Muncul: {mat.waktu_muncul_tombol_menit || mat.durasi_menit || 15} Menit
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-[#475569]">
                                    {mat.tipe_materi === 'pdf'
                                      ? 'Dokumen PDF'
                                      : mat.tipe_materi === 'h5p'
                                      ? 'Video Interaktif (H5P)'
                                      : mat.tipe_materi === 'scorm'
                                      ? 'Video Interaktif (SCORM)'
                                      : mat.tipe_materi === 'tautan_web'
                                      ? 'Materi Web (Webview)'
                                      : 'Video Pembelajaran'}{' '}
                                    • {mat.durasi_menit} Menit
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                                {!isReadOnly && (
                                  <>
                                    <button
                                      onClick={() => handleOpenQuizModal(modul, 'pre_test', mat)}
                                      className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-[8px] transition-colors cursor-pointer ${
                                        mat.pre_test
                                          ? 'bg-white/90 border border-blue-200 text-[#1D4ED8] hover:bg-blue-50'
                                          : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                                      }`}
                                      title={mat.pre_test ? 'Edit Pre-test Materi' : 'Buat Pre-test untuk Materi ini'}
                                    >
                                      {mat.pre_test ? (
                                        <>
                                          <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> Edit Pre-test
                                        </>
                                      ) : (
                                        <>
                                          <Plus className="w-3.5 h-3.5" aria-hidden="true" /> + Pre-test
                                        </>
                                      )}
                                    </button>

                                    <button
                                      onClick={() => handleOpenEditMaterialModal(mat, modul.modul_id)}
                                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-[8px] bg-blue-50 text-[#1D4ED8] hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer"
                                      title="Edit Materi Pembelajaran"
                                    >
                                      <Edit className="w-3.5 h-3.5" aria-hidden="true" /> Edit Materi
                                    </button>
                                  </>
                                )}

                                {(() => {
                                  const fileUrl = getStorageUrl(mat.tautan_atau_berkas);
                                  const hasValidFile = Boolean(fileUrl && fileUrl.trim() !== '');

                                  return hasValidFile ? (
                                    <a
                                      href={fileUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-50 rounded-[8px] transition-colors"
                                      title="Lihat / Buka Materi"
                                    >
                                      <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Buka
                                    </a>
                                  ) : (
                                    <span
                                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#475569] bg-slate-100/80 border border-slate-200 rounded-[8px] cursor-not-allowed select-none"
                                      title="Berkas materi belum diunggah atau tautan belum tersedia"
                                    >
                                      <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Belum Ada Berkas
                                    </span>
                                  );
                                })()}
                                {!isReadOnly && (
                                  <button
                                    onClick={() => handleDeleteMaterial(mat.materi_id, mat.judul_materi)}
                                    className="p-1 text-[#475569] hover:text-red-700 rounded transition-colors cursor-pointer"
                                    title="Hapus Materi"
                                  >
                                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

export default CourseSyllabusSection;
