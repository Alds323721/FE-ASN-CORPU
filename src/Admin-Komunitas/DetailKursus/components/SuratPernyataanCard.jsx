import React from 'react';
import { CheckCircle2, Eye, Trash2, Upload, X } from 'lucide-react';
import { getStorageUrl } from '../../../utils/url';

const SuratPernyataanCard = ({
  course,
  suratFile,
  setSuratFile,
  isUploadingSurat,
  handleUploadSuratPernyataan,
  handleRemoveSuratPernyataan,
  isReadOnly = false
}) => {
  return (
    <section className="ui-clean-card overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200/70 bg-white/45 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-bold text-[#1E293B] flex items-center gap-2">
            Surat Pernyataan Keabsahan Konten
          </h2>
        </div>
        <span className="px-3 py-1 bg-emerald-50/90 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-full">
          Opsional (Tidak Wajib)
        </span>
      </div>
      <div className="p-6 space-y-6">
        <div className="bg-emerald-50/75 border border-emerald-200/90 rounded-[14px] p-4 flex gap-3">
          <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-emerald-700 shrink-0 shadow-xs">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-emerald-950 mb-1">Status Pengunggahan: Bersifat Opsional</h4>
            <p className="text-xs text-emerald-900 leading-relaxed">
              Pengunggahan berkas Surat Pernyataan Keabsahan Konten bersifat <b>opsional</b>. Admin Komunitas{' '}
              <b>tetap dapat mengajukan persetujuan publikasi ke Admin BKPSDM</b> meskipun berkas ini tidak diisi atau tidak diunggah.
            </p>
          </div>
        </div>

        {/* Upload or View */}
        {course.surat_pernyataan_url ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-emerald-200/90 bg-emerald-50/65 rounded-[14px] gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-800 rounded-[10px] flex items-center justify-center font-bold text-sm shrink-0">
                PDF
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#1E293B] truncate">
                  Surat Pernyataan Keabsahan Konten (PDF)
                </p>
                <p className="text-xs text-emerald-800 font-semibold mt-0.5">Berkas telah tersimpan di server</p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <a
                href={getStorageUrl(course.surat_pernyataan_url)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-xs font-bold text-[#1D4ED8] hover:text-[#1E40AF] px-3 py-1.5 rounded-[10px] bg-white/90 border border-blue-200 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Buka Dokumen
              </a>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={handleRemoveSuratPernyataan}
                  className="flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-900 px-3 py-1.5 rounded-[10px] bg-white/90 border border-red-200 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Hapus Berkas
                </button>
              )}
            </div>
          </div>
        ) : null}

        {/* File Upload Box */}
        {!isReadOnly && (
          <div>
            <label className="block text-sm font-semibold text-[#1E293B] mb-1">
              {course.surat_pernyataan_url
                ? 'Ganti Surat Pernyataan (PDF - Opsional)'
                : 'Unggah Berkas Surat Pernyataan (PDF - Opsional)'}
            </label>
            <p className="text-xs text-[#475569] mb-3">
              Kosongkan bagian ini jika instansi Anda tidak memerlukan surat pengantar khusus keabsahan.
            </p>
            <div className="ui-glass-subcard border-2 border-dashed border-slate-300/80 rounded-[14px] p-6 flex flex-col items-center justify-center text-center">
              <Upload className="w-8 h-8 text-[#1D4ED8] mb-2" aria-hidden="true" />
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setSuratFile(e.target.files[0] || null)}
                className="text-xs text-[#475569] file:mr-4 file:py-2 file:px-4 file:rounded-[10px] file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#1D4ED8] hover:file:bg-blue-100"
              />
              <p className="text-xs text-[#475569] mt-2">Maksimal ukuran berkas 5 MB (format .pdf) • Opsional</p>
              {suratFile && (
                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50/90 border border-blue-200 rounded-[10px] text-xs text-[#1E40AF] font-medium">
                  <span>Berkas dipilih: <b>{suratFile.name}</b> (Akan diunggah saat klik <b>Simpan Perubahan</b>)</span>
                  <button type="button" onClick={() => setSuratFile(null)} className="text-red-700 hover:text-red-900 font-bold ml-1 cursor-pointer inline-flex items-center" aria-label="Hapus berkas dipilih"><X className="w-3.5 h-3.5" aria-hidden="true" /></button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default SuratPernyataanCard;
