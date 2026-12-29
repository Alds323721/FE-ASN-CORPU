import React, { useState } from 'react';
import { X, Layers, Package, Clock, Video, Link2, PlayCircle, Globe, ExternalLink, Eye, CheckCircle2 } from 'lucide-react';
import { getStorageUrl } from '../../../utils/url';
import { useModalEscape } from '../../../utils/useModalEscape';
import { buildIsolatedWebEmbedUrl, sanitizeExternalWebUrl } from '../../../utils/webMaterialUrl';

const MaterialModal = ({
  isOpen,
  onClose,
  isEdit = false,
  form,
  setForm,
  onSubmit,
  courseStatus,
  editingMaterial = null
}) => {
  const [showLivePreview, setShowLivePreview] = useState(false);

  useModalEscape(Boolean(isOpen), onClose);

  if (!isOpen) return null;

  const safeExternalPreviewUrl = sanitizeExternalWebUrl(form.tautan_atau_berkas_embed);
  const isolatedWebPreviewUrl = buildIsolatedWebEmbedUrl(form.tautan_atau_berkas_embed);
  const safeEditingWebUrl = sanitizeExternalWebUrl(editingMaterial?.tautan_atau_berkas);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Edit Materi Pembelajaran' : 'Tambah Materi Pembelajaran'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 ui-glass-modal-backdrop"
    >
      <div className="ui-glass-modal max-w-xl w-full p-6 space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-slate-200/70 pb-3">
          <div>
            <h3 className="font-bold text-[#1E293B] text-base">
              {isEdit ? 'Edit Materi Pembelajaran' : 'Tambah Materi Pembelajaran'}
            </h3>
            {isEdit && (
              <p className="text-xs text-[#475569]">Ubah detail atau berkas materi pada modul</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal materi"
            className="text-[#475569] hover:text-[#1E293B] p-1 rounded-[8px] hover:bg-white/75 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {isEdit && courseStatus === 'dipublikasikan' && (
          <div className="p-3 bg-amber-50/85 border border-amber-200 rounded-[12px] flex items-start gap-2.5 text-xs text-amber-950">
            <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <b>Peringatan Persetujuan:</b> Pelatihan ini aktif di katalog. Menyimpan perubahan materi akan mengunci pelatihan di katalog peserta hingga disetujui kembali oleh Admin BKPSDM.
            </p>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
              Judul Materi
            </label>
            <input
              type="text"
              required
              value={form.judul_materi || ''}
              onChange={(e) => setForm({ ...form, judul_materi: e.target.value })}
              placeholder="Contoh: Modul Bacaan Bab 1 (PDF) atau Artikel Kebijakan ASN"
              className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[12px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
              Deskripsi Materi (Opsional)
            </label>
            <textarea
              rows={3}
              value={form.deskripsi || ''}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              placeholder="Tuliskan ringkasan pokok bahasan, instruksi, atau panduan materi untuk peserta..."
              className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[12px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] resize-y"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-2">
              Tipe Materi
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, tipe_materi: 'pdf' })}
                className={`py-2 px-2 text-xs font-bold rounded-[10px] border text-center transition-all cursor-pointer ${form.tipe_materi === 'pdf'
                  ? 'bg-blue-50/90 border-[#1D4ED8] text-[#1D4ED8]'
                  : 'bg-white/75 border-slate-200/80 text-[#475569] hover:border-slate-300'
                  }`}
              >
                Dokumen PDF
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, tipe_materi: 'video_embed' })}
                className={`py-2 px-2 text-xs font-bold rounded-[10px] border text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${form.tipe_materi === 'video_embed'
                  ? 'bg-blue-50/90 border-[#1D4ED8] text-[#1D4ED8]'
                  : 'bg-white/75 border-slate-200/80 text-[#475569] hover:border-slate-300'
                  }`}
              >
                <Video className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Video (MP4/YT)</span>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, tipe_materi: 'h5p' })}
                className={`py-2 px-2 text-xs font-bold rounded-[10px] border text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${form.tipe_materi === 'h5p'
                  ? 'bg-purple-50/90 border-purple-600 text-purple-800'
                  : 'bg-white/75 border-slate-200/80 text-[#475569] hover:border-slate-300'
                  }`}
              >
                <Layers className="w-3.5 h-3.5 text-purple-600" aria-hidden="true" />
                <span>H5P Interaktif</span>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, tipe_materi: 'scorm' })}
                className={`py-2 px-2 text-xs font-bold rounded-[10px] border text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${form.tipe_materi === 'scorm'
                  ? 'bg-amber-50/90 border-amber-600 text-amber-800'
                  : 'bg-white/75 border-slate-200/80 text-[#475569] hover:border-slate-300'
                  }`}
              >
                <Package className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                <span>SCORM Interaktif</span>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, tipe_materi: 'tautan_web' })}
                className={`py-2 px-2 text-xs font-bold rounded-[10px] border text-center transition-all flex items-center justify-center gap-1 cursor-pointer ${form.tipe_materi === 'tautan_web'
                  ? 'bg-sky-50/90 border-sky-600 text-sky-800'
                  : 'bg-white/75 border-slate-200/80 text-[#475569] hover:border-slate-300'
                  }`}
              >
                <Globe className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                <span>Web / Webview</span>
              </button>
            </div>
          </div>

          {form.tipe_materi === 'pdf' ? (
            <div>
              <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
                {isEdit ? 'Ganti Berkas PDF (Opsional, Maks. 10MB)' : 'Unggah Berkas PDF (Maks. 10MB)'}
              </label>
              {isEdit && getStorageUrl(editingMaterial?.tautan_atau_berkas) && (
                <div className="ui-glass-subcard mb-2 p-2.5 rounded-[10px] text-xs text-[#475569] flex items-center justify-between">
                  <span className="truncate max-w-xs">
                    Berkas saat ini: {editingMaterial.tautan_atau_berkas.split('/').pop() || 'Berkas PDF'}
                  </span>
                  <a
                    href={getStorageUrl(editingMaterial.tautan_atau_berkas)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#1D4ED8] font-semibold hover:underline"
                  >
                    Pratinjau
                  </a>
                </div>
              )}
              <input
                type="file"
                required={!isEdit}
                accept="application/pdf"
                onChange={(e) => setForm({ ...form, file_pdf: e.target.files[0] || null })}
                className="w-full text-xs text-[#475569] file:mr-4 file:py-2 file:px-4 file:rounded-[10px] file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#1D4ED8] hover:file:bg-blue-100"
              />
              {isEdit && (
                <p className="text-[11px] text-[#475569] mt-1">Biarkan kosong jika tidak ingin mengubah berkas PDF.</p>
              )}
            </div>
          ) : form.tipe_materi === 'h5p' ? (
            <div className="ui-glass-subcard space-y-3 bg-purple-50/45 p-3.5 rounded-[12px] border-purple-200/80">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-purple-900 uppercase tracking-wider">
                  Metode Video Interaktif H5P
                </label>
                <span className="text-[10px] text-purple-800 font-semibold bg-purple-100/80 px-2 py-0.5 rounded">
                  Berkas .H5P (Maks. 200MB) / Embed
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, h5p_mode: 'file' })}
                  className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-[8px] border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${(form.h5p_mode || 'file') === 'file'
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : 'bg-white/85 text-[#475569] border-slate-200 hover:bg-white'
                    }`}
                >
                  <Package className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Unggah Berkas .H5P</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, h5p_mode: 'link' })}
                  className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-[8px] border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${form.h5p_mode === 'link'
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : 'bg-white/85 text-[#475569] border-slate-200 hover:bg-white'
                    }`}
                >
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tautan Embed / Lumi</span>
                </button>
              </div>

              {isEdit && editingMaterial?.tipe_materi === 'h5p' && editingMaterial?.tautan_atau_berkas && (
                <div className="p-2 bg-white/85 border border-purple-200 rounded-[8px] text-xs text-purple-950 flex items-center justify-between">
                  <span className="truncate max-w-xs font-medium">
                    H5P saat ini:{' '}
                    {editingMaterial.tautan_atau_berkas.includes('/storage/h5p/')
                      ? 'Paket H5P Lokal (' + (editingMaterial.tautan_atau_berkas.split('/')[3] || 'Unggahan') + ')'
                      : editingMaterial.tautan_atau_berkas}
                  </span>
                  <a
                    href={getStorageUrl(editingMaterial.tautan_atau_berkas)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-purple-800 font-bold hover:underline shrink-0 ml-2"
                  >
                    Pratinjau
                  </a>
                </div>
              )}

              {(form.h5p_mode || 'file') === 'file' ? (
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] uppercase tracking-wider mb-1">
                    {isEdit ? 'Ganti Berkas H5P (Opsional, Format .h5p, Maks. 200MB)' : 'Pilih Berkas H5P (Format .h5p, Maks. 200MB)'}
                  </label>
                  <input
                    type="file"
                    required={!isEdit || (editingMaterial?.tipe_materi === 'h5p' && !editingMaterial?.tautan_atau_berkas?.includes('/storage/h5p/'))}
                    accept=".h5p"
                    onChange={(e) => setForm({ ...form, file_h5p: e.target.files[0] || null })}
                    className="w-full text-xs text-[#475569] file:mr-4 file:py-2 file:px-4 file:rounded-[10px] file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-800 hover:file:bg-purple-200"
                  />
                  {isEdit && (
                    <p className="text-[11px] text-[#475569] mt-1">Biarkan kosong jika tidak ingin mengubah paket H5P saat ini.</p>
                  )}
                  <p className="text-[11px] text-[#475569] mt-1">
                    Sistem otomatis mengekstrak berkas <b>.h5p</b> dan memutar video interaktif di server.
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] uppercase tracking-wider mb-1">
                    Tautan Embed H5P
                  </label>
                  <input
                    type="text"
                    required
                    value={form.tautan_atau_berkas_embed || ''}
                    onChange={(e) => setForm({ ...form, tautan_atau_berkas_embed: e.target.value })}
                    placeholder="https://app.lumi.education/run/... atau URL embed H5P"
                    className="w-full px-3.5 py-2 border border-slate-300/80 rounded-[10px] text-sm text-[#1E293B] bg-white/85 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                  <p className="text-[11px] text-[#475569] mt-1">
                    Masukkan URL run/embed dari Lumi Cloud, H5P.org, atau kode iframe video interaktif.
                  </p>
                </div>
              )}
            </div>
          ) : form.tipe_materi === 'scorm' ? (
            <div className="ui-glass-subcard space-y-3 bg-amber-50/45 p-3.5 rounded-[12px] border-amber-200/80">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider">
                  Metode Pengisian SCORM
                </label>
                <span className="text-[10px] text-amber-800 font-semibold bg-amber-100/80 px-2 py-0.5 rounded">
                  SCORM 1.2 / 2004
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, scorm_mode: 'zip' })}
                  className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-[8px] border transition-all cursor-pointer ${form.scorm_mode === 'zip'
                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                    : 'bg-white/85 text-[#475569] border-slate-200 hover:bg-white'
                    }`}
                >
                  Unggah Paket ZIP
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, scorm_mode: 'link' })}
                  className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-[8px] border transition-all cursor-pointer ${form.scorm_mode === 'link'
                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                    : 'bg-white/85 text-[#475569] border-slate-200 hover:bg-white'
                    }`}
                >
                  Tautan Eksternal
                </button>
              </div>

              {isEdit && editingMaterial?.tipe_materi === 'scorm' && editingMaterial?.tautan_atau_berkas && (
                <div className="p-2 bg-white/85 border border-amber-200 rounded-[8px] text-xs text-amber-950 flex items-center justify-between">
                  <span className="truncate max-w-xs font-medium">
                    Materi SCORM saat ini: {editingMaterial.tautan_atau_berkas}
                  </span>
                  <a
                    href={getStorageUrl(editingMaterial.tautan_atau_berkas)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-800 font-bold hover:underline shrink-0 ml-2"
                  >
                    Buka
                  </a>
                </div>
              )}

              {form.scorm_mode === 'zip' ? (
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] uppercase tracking-wider mb-1">
                    {isEdit ? 'Ganti Berkas ZIP SCORM (Opsional, Maks. 100MB)' : 'Pilih Berkas ZIP SCORM (Maks. 100MB)'}
                  </label>
                  <input
                    type="file"
                    required={!isEdit}
                    accept=".zip,application/zip,application/x-zip-compressed"
                    onChange={(e) => setForm({ ...form, file_scorm: e.target.files[0] || null })}
                    className="w-full text-xs text-[#475569] file:mr-4 file:py-2 file:px-4 file:rounded-[10px] file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-800 hover:file:bg-amber-200"
                  />
                  <p className="text-[11px] text-[#475569] mt-1">
                    Sistem otomatis mengekstrak paket dan membaca berkas peluncur (
                    <code className="bg-amber-100 px-1 rounded">imsmanifest.xml</code> /{' '}
                    <code className="bg-amber-100 px-1 rounded">index.html</code>).
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] uppercase tracking-wider mb-1">
                    Tautan SCORM Cloud / Hosted URL
                  </label>
                  <input
                    type="text"
                    required
                    value={form.tautan_atau_berkas_embed || ''}
                    onChange={(e) => setForm({ ...form, tautan_atau_berkas_embed: e.target.value })}
                    placeholder="https://cloud.scorm.com/tc/... atau URL player SCORM"
                    className="w-full px-3.5 py-2 border border-slate-300/80 rounded-[10px] text-sm text-[#1E293B] bg-white/85 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                  <p className="text-[11px] text-[#475569] mt-1">
                    Masukkan URL player SCORM Cloud atau URL hosting web eksternal.
                  </p>
                </div>
              )}
            </div>
          ) : form.tipe_materi === 'tautan_web' ? (
            <div className="ui-glass-subcard space-y-3 bg-sky-50/45 p-3.5 rounded-[12px] border-sky-200/80">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-sky-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                  Materi Halaman Web / Webview
                </label>
                <span className="text-[10px] text-sky-800 font-semibold bg-sky-100/80 px-2 py-0.5 rounded">
                  Pratinjau Web
                </span>
              </div>

              {isEdit && editingMaterial?.tipe_materi === 'tautan_web' && editingMaterial?.tautan_atau_berkas && (
                <div className="p-2 bg-white/85 border border-sky-200 rounded-[8px] text-xs text-sky-950 flex items-center justify-between">
                  <span className="truncate max-w-xs font-medium">
                    Tautan saat ini: {editingMaterial.tautan_atau_berkas}
                  </span>
                  {safeEditingWebUrl && (
                    <a
                      href={safeEditingWebUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-800 font-bold hover:underline shrink-0 ml-2 flex items-center gap-1"
                    >
                      <span>Buka</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#1E293B] uppercase tracking-wider mb-1">
                  Tautan / URL Web Materi
                </label>
                <input
                  type="text"
                  required
                  value={form.tautan_atau_berkas_embed || ''}
                  onChange={(e) => setForm({ ...form, tautan_atau_berkas_embed: e.target.value })}
                  onBlur={(e) => {
                    const val = (e.target.value || '').trim();
                    if (val && !/^https?:\/\//i.test(val)) {
                      setForm({ ...form, tautan_atau_berkas_embed: `https://${val}` });
                    }
                  }}
                  placeholder="https://contoh-portal.id/modul-pembelajaran"
                  className="w-full px-3.5 py-2 border border-slate-300/80 rounded-[10px] text-sm text-[#1E293B] bg-white/85 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                />
                <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                  Masukkan URL lengkap artikel atau laman materi (otomatis menggunakan <b>https://</b>). Konten ditampilkan pada pratinjau peserta yang dapat digulir ke bawah.
                </p>
              </div>

              {/* Live Preview Tester */}
              {form.tautan_atau_berkas_embed && (
                <div className="pt-1 border-t border-sky-200/70">
                  <div className="flex items-center justify-between mb-1.5">
                    <button
                      type="button"
                      onClick={() => setShowLivePreview(!showLivePreview)}
                      className="text-xs font-semibold text-sky-800 hover:text-sky-950 flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{showLivePreview ? 'Tutup Uji Tampilan' : 'Uji Tampilan Web'}</span>
                    </button>
                    {safeExternalPreviewUrl && (
                      <a
                        href={safeExternalPreviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-[#475569] hover:text-sky-800 flex items-center gap-1"
                      >
                        <span>Buka di Tab Baru</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {showLivePreview && (
                    <div className="border border-sky-200 rounded-[10px] overflow-hidden bg-white/90 shadow-xs">
                      <div className="bg-sky-50/90 px-2.5 py-1.5 border-b border-sky-100 flex items-center justify-between text-[11px] text-sky-900 font-medium">
                        <span className="truncate max-w-[260px] text-[10px]">
                          Pratinjau: {form.tautan_atau_berkas_embed}
                        </span>
                        <span className="text-[10px] text-sky-700 bg-white px-1.5 py-0.2 rounded border border-sky-200">
                          Dapat Digulir
                        </span>
                      </div>
                      <div className="h-44 overflow-y-auto w-full bg-slate-50 relative">
                        {isolatedWebPreviewUrl ? (
                          <iframe
                            src={isolatedWebPreviewUrl}
                            title="Pratinjau Webview"
                            className="w-full h-full border-0"
                            sandbox="allow-popups allow-popups-to-escape-sandbox"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center p-4 text-center text-xs text-slate-600">
                            Pratinjau hanya tersedia untuk tautan eksternal HTTPS dari domain berbeda demi keamanan (tanpa eksekusi skrip same-origin).
                          </div>
                        )}
                      </div>
                      <p className="text-[10px] text-[#475569] p-2 bg-slate-50/80 border-t border-slate-100 leading-normal">
                        Catatan: Jika halaman tidak muncul, situs tujuan memblokir penyematan di dalam halaman. Peserta tetap dapat membuka materi melalui tautan alternatif di ruang belajar.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="ui-glass-subcard space-y-3 bg-blue-50/45 p-3.5 rounded-[12px] border-blue-200/80">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-[#1E40AF] uppercase tracking-wider">
                  Metode Video Pembelajaran
                </label>
                <span className="text-[10px] text-[#1D4ED8] font-semibold bg-blue-100/80 px-2 py-0.5 rounded">
                  MP4 (Maks. 500MB) / YouTube
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, video_mode: 'file' })}
                  className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-[8px] border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${(form.video_mode || 'file') === 'file'
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-sm'
                    : 'bg-white/85 text-[#475569] border-slate-200 hover:bg-white'
                    }`}
                >
                  <Video className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Unggah Berkas MP4</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, video_mode: 'link' })}
                  className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-[8px] border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${form.video_mode === 'link'
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-sm'
                    : 'bg-white/85 text-[#475569] border-slate-200 hover:bg-white'
                    }`}
                >
                  <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tautan YouTube</span>
                </button>
              </div>

              {isEdit && editingMaterial?.tipe_materi === 'video_embed' && getStorageUrl(editingMaterial?.tautan_atau_berkas) && (
                <div className="p-2 bg-white/85 border border-blue-200 rounded-[8px] text-xs text-[#1E40AF] flex items-center justify-between">
                  <span className="truncate max-w-xs font-medium">
                    Video saat ini:{' '}
                    {editingMaterial.tautan_atau_berkas.includes('/storage/')
                      ? editingMaterial.tautan_atau_berkas.split('/').pop() || 'Berkas Video'
                      : editingMaterial.tautan_atau_berkas}
                  </span>
                  <a
                    href={getStorageUrl(editingMaterial.tautan_atau_berkas)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#1D4ED8] font-bold hover:underline shrink-0 ml-2"
                  >
                    Pratinjau
                  </a>
                </div>
              )}

              {(form.video_mode || 'file') === 'file' ? (
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] uppercase tracking-wider mb-1">
                    {isEdit ? 'Ganti Berkas Video MP4 (Opsional, Maks. 500MB)' : 'Pilih Berkas Video MP4 (Maks. 500MB)'}
                  </label>
                  <input
                    type="file"
                    required={!isEdit || (editingMaterial?.tipe_materi === 'video_embed' && !editingMaterial?.tautan_atau_berkas?.includes('/storage/materi_video/'))}
                    accept="video/mp4,.mp4"
                    onChange={(e) => setForm({ ...form, file_video: e.target.files[0] || null })}
                    className="w-full text-xs text-[#475569] file:mr-4 file:py-2 file:px-4 file:rounded-[10px] file:border-0 file:text-xs file:font-semibold file:bg-blue-100 file:text-[#1D4ED8] hover:file:bg-blue-200"
                  />
                  {isEdit && (
                    <p className="text-[11px] text-[#475569] mt-1">Biarkan kosong jika tidak ingin mengubah berkas video saat ini.</p>
                  )}
                  <p className="text-[11px] text-[#475569] mt-1">
                    Berkas video format <b>.mp4</b> langsung diputar di pemutar video aplikasi peserta.
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] uppercase tracking-wider mb-1">
                    URL Video YouTube
                  </label>
                  <input
                    type="url"
                    required
                    value={form.tautan_atau_berkas_embed || ''}
                    onChange={(e) => setForm({ ...form, tautan_atau_berkas_embed: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3.5 py-2 border border-slate-300/80 rounded-[10px] text-sm text-[#1E293B] bg-white/85 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />
                  <p className="text-[11px] text-[#475569] mt-1">
                    Masukkan URL lengkap video YouTube (contoh: https://www.youtube.com/watch?v=... atau https://youtu.be/...).
                  </p>
                </div>
              )}
            </div>
          )}

          {isEdit ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="materi-durasi-menit" className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
                  Estimasi Durasi Belajar (Menit)
                </label>
                <input
                  id="materi-durasi-menit"
                  type="number"
                  min="1"
                  max="10080"
                  required
                  value={form.durasi_menit ?? 15}
                  onChange={(e) => {
                    const rawVal = e.target.value;
                    const minutes = rawVal === '' ? '' : Math.max(1, Number(rawVal) || 1);
                    setForm({
                      ...form,
                      durasi_menit: minutes,
                      waktu_muncul_tombol_menit: minutes === '' ? 1 : minutes
                    });
                  }}
                  className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[10px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                />
                <p className="text-[11px] text-[#475569] mt-1">Minimal 1 menit, maksimal 10.080 menit (7 hari).</p>
              </div>
              <div>
                <label htmlFor="materi-sifat-wajib" className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
                  Sifat Materi
                </label>
                <select
                  id="materi-sifat-wajib"
                  value={form.apakah_wajib ? '1' : '0'}
                  onChange={(e) => setForm({ ...form, apakah_wajib: e.target.value === '1' })}
                  className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[10px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                >
                  <option value="1">Wajib Dipelajari</option>
                  <option value="0">Materi Pengayaan (Opsional)</option>
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="materi-durasi-menit" className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
                Estimasi Durasi Belajar (Menit)
              </label>
              <input
                id="materi-durasi-menit"
                type="number"
                min="1"
                max="10080"
                required
                value={form.durasi_menit ?? 15}
                onChange={(e) => {
                  const rawVal = e.target.value;
                  const minutes = rawVal === '' ? '' : Math.max(1, Number(rawVal) || 1);
                  setForm({
                    ...form,
                    durasi_menit: minutes,
                    waktu_muncul_tombol_menit: minutes === '' ? 1 : minutes
                  });
                }}
                className="w-full px-3.5 py-2 bg-white/85 border border-slate-300/80 rounded-[10px] text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
              <p className="text-[11px] text-[#475569] mt-1">Minimal 1 menit, maksimal 10.080 menit (7 hari).</p>
            </div>
          )}

          {(form.tipe_materi === 'h5p' || form.tipe_materi === 'scorm') && (
            <div className="ui-glass-subcard p-3.5 rounded-[12px] border-blue-200/80 bg-blue-50/45 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h4 className="text-xs font-bold text-[#1E293B] uppercase tracking-wider">
                      Aturan Tombol &quot;Tandai Sudah Ditonton&quot;
                    </h4>
                    <p className="text-[11px] text-[#475569] mt-0.5 leading-relaxed">
                      Mengatur kemunculan tombol penyelesaian materi video interaktif ({form.tipe_materi === 'h5p' ? 'H5P' : 'SCORM'}) agar peserta tidak melewati materi terlalu cepat dan tidak terkendala saat menyelesaikan materi.
                    </p>
                  </div>
                </div>
                <label className="inline-flex items-center gap-1.5 cursor-pointer shrink-0 select-none">
                  <input
                    type="checkbox"
                    checked={form.gunakan_tombol_selesai !== false}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        gunakan_tombol_selesai: e.target.checked,
                        waktu_muncul_tombol_menit: Math.max(1, Number(form.durasi_menit) || 15)
                      })
                    }
                    className="w-4 h-4 accent-[#1D4ED8] rounded cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#1D4ED8]">Aktifkan Tombol</span>
                </label>
              </div>

              {form.gunakan_tombol_selesai !== false && (
                <div className="bg-white/85 p-3 rounded-[10px] border border-blue-200/80 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label htmlFor="waktu-muncul-tombol-menit" className="text-xs font-semibold text-[#1E293B]">
                      Waktu Kemunculan Tombol (Sesuai Estimasi Materi):
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="waktu-muncul-tombol-menit"
                        type="number"
                        min="1"
                        max="10080"
                        required
                        value={form.durasi_menit ?? 15}
                        onChange={(e) => {
                          const rawVal = e.target.value;
                          const minutes = rawVal === '' ? '' : Math.max(1, Number(rawVal) || 1);
                          setForm({
                            ...form,
                            durasi_menit: minutes,
                            waktu_muncul_tombol_menit: minutes === '' ? 1 : minutes
                          });
                        }}
                        className="w-24 px-2.5 py-1.5 border border-blue-300 rounded-[8px] text-xs font-bold text-[#1E40AF] bg-blue-50/40 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] text-center"
                      />
                      <span className="text-xs font-bold text-[#1E40AF]">Menit</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#475569] leading-relaxed flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                    <span>
                      Tombol <b>&quot;Tandai Sudah Ditonton&quot;</b> akan muncul kepada peserta tepat setelah <b>{Math.max(1, Number(form.durasi_menit) || 15)} menit</b> belajar.
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}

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
              className="px-5 py-2 bg-[#1D4ED8] text-white rounded-[10px] text-xs font-semibold hover:bg-[#1E40AF] shadow-sm cursor-pointer"
            >
              {isEdit ? 'Simpan Perubahan Materi' : 'Unggah Materi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MaterialModal;
