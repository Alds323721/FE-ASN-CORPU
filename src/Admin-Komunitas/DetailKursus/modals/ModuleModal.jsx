import React from 'react';
import { X, ImageIcon, Upload } from 'lucide-react';
import { useModalEscape } from '../../../utils/useModalEscape';

const ModuleModal = ({
  isOpen,
  onClose,
  isEditing,
  moduleForm,
  setModuleForm,
  moduleThumbnailPreview,
  setModuleThumbnailPreview,
  setModuleThumbnailFile,
  handleModuleThumbnailChange,
  handleSaveModule
}) => {
  useModalEscape(Boolean(isOpen), onClose);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Modul Pembelajaran' : 'Tambah Modul Pembelajaran'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 ui-glass-modal-backdrop"
    >
      <div className="ui-glass-modal max-w-lg w-full p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-200/70 pb-3">
          <h3 className="font-bold text-[#1E293B] text-base">
            {isEditing ? 'Edit Modul Pembelajaran' : 'Tambah Modul Pembelajaran'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal modul"
            className="text-[#475569] hover:text-[#1E293B] p-1 rounded-[8px] hover:bg-white/75 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={handleSaveModule} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
              Thumbnail / Gambar Modul
            </label>
            <div className="flex items-center gap-3.5">
              {moduleThumbnailPreview ? (
                <div className="relative w-16 h-16 rounded-[10px] border border-slate-200/80 overflow-hidden shrink-0 group">
                  <img src={moduleThumbnailPreview} alt="Thumbnail Modul" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setModuleThumbnailFile(null);
                      setModuleThumbnailPreview('');
                    }}
                    className="absolute inset-0 bg-slate-900/55 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[10px] font-bold cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              ) : (
                <div className="ui-glass-subcard w-16 h-16 rounded-[10px] border-2 border-dashed border-slate-300/80 flex flex-col items-center justify-center text-[#475569] shrink-0">
                  <ImageIcon className="w-5 h-5 mb-0.5 text-[#475569]" aria-hidden="true" />
                  <span className="text-[9px]">Tanpa Gambar</span>
                </div>
              )}
              <div className="flex-1">
                <input
                  type="file"
                  id="module-thumbnail-upload"
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={handleModuleThumbnailChange}
                  className="hidden"
                />
                <label
                  htmlFor="module-thumbnail-upload"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/85 border border-slate-300/80 rounded-[10px] text-xs font-semibold text-[#1E293B] hover:bg-white cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" /> {moduleThumbnailPreview ? 'Ganti Gambar' : 'Pilih Gambar'}
                </label>
                <p className="text-[11px] text-[#475569] mt-1">Format: JPG, PNG, WEBP. Maksimal 2MB.</p>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">Judul Modul</label>
            <input
              type="text"
              required
              value={moduleForm.judul_modul || ''}
              onChange={(e) => setModuleForm({ ...moduleForm, judul_modul: e.target.value })}
              placeholder="Contoh: Modul 1: Konsep Dasar Integritas"
              className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[12px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
              Alokasi Jam Pelajaran (JP) Modul
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0"
                max="999.99"
                value={moduleForm.jp_modul ?? ''}
                onChange={(e) => setModuleForm({ ...moduleForm, jp_modul: e.target.value })}
                placeholder="Contoh: 2 atau 1.5"
                className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[12px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] pr-12"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#475569] pointer-events-none">
                JP
              </span>
            </div>
            <p className="text-[11px] text-[#475569] mt-1">
              Alokasi JP untuk modul ini. Nilai otomatis diakumulasikan ke total JP kursus.
            </p>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
              Deskripsi / Gambaran Umum Modul
            </label>
            <textarea
              rows="3"
              value={moduleForm.deskripsi || ''}
              onChange={(e) => setModuleForm({ ...moduleForm, deskripsi: e.target.value })}
              placeholder="Tuliskan deskripsi atau gambaran umum mengenai materi pada modul ini..."
              className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[12px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] resize-none"
            ></textarea>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200/70">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white/80 border border-slate-300/80 text-[#1E293B] rounded-[10px] text-xs font-semibold hover:bg-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#1D4ED8] text-white rounded-[10px] text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
            >
              {isEditing ? 'Simpan Perubahan' : 'Simpan Modul'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModuleModal;
