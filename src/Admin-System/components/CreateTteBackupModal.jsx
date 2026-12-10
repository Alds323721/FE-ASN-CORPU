import React, { useEffect, useId, useRef, useState } from 'react';
import { Archive, Calendar, FolderCheck, Layers, RefreshCw, ShieldCheck, X } from 'lucide-react';

const SCOPE_OPTIONS = [
  {
    value: 'semua',
    label: 'Seluruh Sertifikat ber-TTE (Backup Penuh)',
    hint: 'Mengemas seluruh berkas PDF berstatus signed di server beserta manifest.json dan CSV.',
  },
  {
    value: 'pembelajaran',
    label: 'Berdasarkan Pelatihan Tertentu',
    hint: 'Hanya mencadangkan sertifikat ber-TTE dari satu pelatihan terpilih.',
  },
  {
    value: 'komunitas',
    label: 'Berdasarkan Komunitas Tertentu',
    hint: 'Mencadangkan seluruh sertifikat ber-TTE milik pelatihan pada satu komunitas.',
  },
  {
    value: 'rentang_tanggal',
    label: 'Berdasarkan Rentang Tanggal TTE',
    hint: 'Mencadangkan sertifikat berdasarkan periode tanggal penandatanganan elektronik.',
  },
];

const CreateTteBackupModal = ({ isOpen, onClose, onSubmit, overview, isGenerating }) => {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [cakupan, setCakupan] = useState('semua');
  const [pembelajaranId, setPembelajaranId] = useState('');
  const [komunitasId, setKomunitasId] = useState('');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [verifyHash, setVerifyHash] = useState(true);
  const [validationError, setValidationError] = useState('');

  const courses = overview?.filter_options?.courses || [];
  const communities = overview?.filter_options?.communities || [];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setValidationError('');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback light-dismiss untuk browser tanpa dukungan closedby (misal Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e) => {
      if (pressedOutside && isOutside(e) && !isGenerating) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isGenerating]);

  const handleCloseEvent = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    if (!isGenerating && onClose) {
      onClose();
    }
  };

  const handleCancelEvent = (e) => {
    if (isGenerating) {
      e.preventDefault();
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (cakupan === 'pembelajaran' && !pembelajaranId) {
      setValidationError('Pilih pelatihan terlebih dahulu sebelum memulai backup.');
      return;
    }
    if (cakupan === 'komunitas' && !komunitasId) {
      setValidationError('Pilih komunitas terlebih dahulu sebelum memulai backup.');
      return;
    }
    if (cakupan === 'rentang_tanggal') {
      if (!tanggalMulai || !tanggalSelesai) {
        setValidationError('Tanggal mulai dan tanggal selesai wajib diisi.');
        return;
      }
      if (tanggalSelesai < tanggalMulai) {
        setValidationError('Tanggal selesai harus sama atau lebih baru dari tanggal mulai.');
        return;
      }
    }

    const payload = {
      cakupan,
      verify_hash: verifyHash,
    };

    if (cakupan === 'pembelajaran') payload.pembelajaran_id = Number(pembelajaranId);
    if (cakupan === 'komunitas') payload.komunitas_id = Number(komunitasId);
    if (cakupan === 'rentang_tanggal') {
      payload.tanggal_mulai = tanggalMulai;
      payload.tanggal_selesai = tanggalSelesai;
    }

    if (onSubmit) {
      await onSubmit(payload);
    }
  };

  const selectedCourseInfo = courses.find((c) => String(c.pembelajaran_id) === String(pembelajaranId));
  const selectedCommunityInfo = communities.find((k) => String(k.komunitas_id) === String(komunitasId));

  return (
    <dialog
      ref={dialogRef}
      closedby={isGenerating ? 'none' : 'any'}
      aria-labelledby={titleId}
      onClose={handleCloseEvent}
      onCancel={handleCancelEvent}
      className="root-native-dialog"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-h-[88dvh] flex flex-col overflow-hidden text-slate-800">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center shrink-0">
              <Archive className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 id={titleId} className="text-base sm:text-lg font-bold text-slate-900 truncate">
                Buat Arsip Backup Sertifikat ber-TTE
              </h1>
              <p className="text-xs text-slate-600">
                Kemas berkas PDF bertanda tangan elektronik (BSrE) ke arsip ZIP terverifikasi SHA-256.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => !isGenerating && dialogRef.current?.close()}
            disabled={isGenerating}
            aria-label="Tutup dialog buat backup"
            className="min-w-11 min-h-11 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-40"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
            {/* Ringkasan Sumber Data */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600 font-medium block">Sertifikat ber-TTE Siap Cadang</span>
                <p className="text-sm font-bold text-slate-900 font-mono mt-1">
                  {overview?.total_physical_valid ?? 0} / {overview?.total_signed_records ?? 0} berkas
                  <span className="text-slate-600 font-sans font-normal ml-1.5">
                    ({overview?.total_signed_formatted || '0 B'})
                  </span>
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600 font-medium block">Sisa Ruang Disk Server</span>
                <p className="text-sm font-bold text-emerald-700 font-mono mt-1">
                  {overview?.free_disk_formatted || '0 B'}
                  <span className="text-slate-600 font-sans font-normal ml-1.5">
                    dari {overview?.total_disk_formatted || '0 B'}
                  </span>
                </p>
              </div>
            </div>

            {/* Pilihan Cakupan Backup (Radio Group sesuai Forms Guidance 2-5 pilihan eksklusif) */}
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold text-slate-900 mb-2">
                Pilih Cakupan Arsip Backup
              </legend>

              <div className="space-y-2">
                {SCOPE_OPTIONS.map((opt, idx) => {
                  const isChecked = cakupan === opt.value;
                  const radioId = `tte-scope-${opt.value}`;
                  return (
                    <label
                      key={opt.value}
                      htmlFor={radioId}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors ${
                        isChecked
                          ? 'bg-teal-50/70 border-teal-600'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        id={radioId}
                        type="radio"
                        name="cakupan"
                        value={opt.value}
                        checked={isChecked}
                        autoFocus={idx === 0}
                        disabled={isGenerating}
                        onChange={(e) => {
                          setCakupan(e.target.value);
                          setValidationError('');
                        }}
                        className="mt-0.5 w-4 h-4 accent-teal-700 shrink-0"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900">{opt.label}</span>
                        <span className="block text-xs text-slate-600 mt-0.5">{opt.hint}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Input Kondisional per Cakupan */}
            {cakupan === 'pembelajaran' && (
              <div className="space-y-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <label htmlFor="backup-select-course" className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Layers className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  <span>Pelatihan Target</span>
                </label>
                <select
                  id="backup-select-course"
                  name="pembelajaran_id"
                  value={pembelajaranId}
                  onChange={(e) => {
                    setPembelajaranId(e.target.value);
                    setValidationError('');
                  }}
                  disabled={isGenerating}
                  required
                  className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                >
                  <option value="">-- Pilih pelatihan yang memiliki sertifikat ber-TTE --</option>
                  {courses.map((course) => (
                    <option key={course.pembelajaran_id} value={course.pembelajaran_id}>
                      {course.judul_pembelajaran} ({course.total_signed} sertifikat TTE)
                    </option>
                  ))}
                </select>
                {selectedCourseInfo && (
                  <p className="text-xs text-slate-600 pt-1">
                    Estimasi cakupan: <strong className="text-slate-900">{selectedCourseInfo.total_signed}</strong> sertifikat ber-TTE.
                  </p>
                )}
              </div>
            )}

            {cakupan === 'komunitas' && (
              <div className="space-y-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <label htmlFor="backup-select-community" className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <FolderCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  <span>Komunitas Target</span>
                </label>
                <select
                  id="backup-select-community"
                  name="komunitas_id"
                  value={komunitasId}
                  onChange={(e) => {
                    setKomunitasId(e.target.value);
                    setValidationError('');
                  }}
                  disabled={isGenerating}
                  required
                  className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                >
                  <option value="">-- Pilih komunitas --</option>
                  {communities.map((kom) => (
                    <option key={kom.komunitas_id} value={kom.komunitas_id}>
                      {kom.nama_komunitas} ({kom.total_signed} sertifikat TTE)
                    </option>
                  ))}
                </select>
                {selectedCommunityInfo && (
                  <p className="text-xs text-slate-600 pt-1">
                    Estimasi cakupan: <strong className="text-slate-900">{selectedCommunityInfo.total_signed}</strong> sertifikat ber-TTE.
                  </p>
                )}
              </div>
            )}

            {cakupan === 'rentang_tanggal' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="space-y-1.5">
                  <label htmlFor="backup-date-start" className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    <Calendar className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                    <span>Tanggal Mulai TTE</span>
                  </label>
                  <input
                    id="backup-date-start"
                    type="date"
                    name="tanggal_mulai"
                    value={tanggalMulai}
                    onChange={(e) => {
                      setTanggalMulai(e.target.value);
                      setValidationError('');
                    }}
                    disabled={isGenerating}
                    required
                    className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="backup-date-end" className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    <Calendar className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                    <span>Tanggal Selesai TTE</span>
                  </label>
                  <input
                    id="backup-date-end"
                    type="date"
                    name="tanggal_selesai"
                    value={tanggalSelesai}
                    min={tanggalMulai || undefined}
                    onChange={(e) => {
                      setTanggalSelesai(e.target.value);
                      setValidationError('');
                    }}
                    disabled={isGenerating}
                    required
                    className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                  />
                </div>
              </div>
            )}

            {/* Opsi Verifikasi Hash Per Berkas */}
            <label
              htmlFor="backup-verify-hash"
              className="flex items-start gap-3 p-3.5 rounded-xl bg-teal-50/50 border border-teal-200"
            >
              <input
                id="backup-verify-hash"
                type="checkbox"
                checked={verifyHash}
                disabled={isGenerating}
                onChange={(e) => setVerifyHash(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-teal-700 shrink-0"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  Verifikasi SHA-256 tiap PDF saat pengemasan
                </strong>
                Mencocokkan hash berkas fisik terhadap catatan impor TTE dan melaporkan anomali di manifest arsip.
              </span>
            </label>

            {validationError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
              >
                {validationError}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => !isGenerating && dialogRef.current?.close()}
              disabled={isGenerating}
              className="min-h-11 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-40"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="min-h-11 px-5 py-2 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors inline-flex items-center justify-center gap-2 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Mengemas Arsip ZIP...</span>
                </>
              ) : (
                <>
                  <Archive className="w-4 h-4" aria-hidden="true" />
                  <span>Mulai Kemas Arsip (.ZIP)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default CreateTteBackupModal;
