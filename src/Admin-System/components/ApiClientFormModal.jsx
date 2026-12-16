import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AlertCircle, KeyRound, ShieldCheck, X } from 'lucide-react';

const slugifyCode = (value) =>
  String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

const INITIAL_FORM = {
  nama_aplikasi: '',
  kode_aplikasi: '',
  instansi_pemilik: '',
  pic_nama: '',
  pic_kontak: '',
  deskripsi: '',
  status: 'aktif',
  scopes: ['integration:ping'],
};

const ApiClientFormModal = ({
  isOpen,
  mode = 'create',
  initialClient = null,
  availableScopes = [],
  serverErrors = {},
  isSubmitting = false,
  onClose,
  onSubmit,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();
  const namaErrorId = useId();
  const kodeErrorId = useId();
  const scopesErrorId = useId();

  const [form, setForm] = useState(INITIAL_FORM);
  const [kodeEditedManually, setKodeEditedManually] = useState(false);
  const [localErrors, setLocalErrors] = useState({});

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setLocalErrors({});
      if (mode === 'edit' && initialClient) {
        setForm({
          nama_aplikasi: initialClient.nama_aplikasi || '',
          kode_aplikasi: initialClient.kode_aplikasi || '',
          instansi_pemilik: initialClient.instansi_pemilik || '',
          pic_nama: initialClient.pic_nama || '',
          pic_kontak: initialClient.pic_kontak || '',
          deskripsi: initialClient.deskripsi || '',
          status: initialClient.status || 'aktif',
          scopes: Array.isArray(initialClient.scopes) ? initialClient.scopes : [],
        });
        setKodeEditedManually(true);
      } else {
        setForm({
          ...INITIAL_FORM,
          scopes: availableScopes.some((s) => s.key === 'integration:ping')
            ? ['integration:ping']
            : availableScopes.slice(0, 1).map((s) => s.key),
        });
        setKodeEditedManually(false);
      }

      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, mode, initialClient, availableScopes]);

  // Fallback light-dismiss untuk browser tanpa dukungan closedby (Safari)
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
      if (pressedOutside && isOutside(e) && !isSubmitting) {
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
  }, [isSubmitting]);

  const groupedScopes = useMemo(() => {
    const groups = new Map();
    for (const scope of availableScopes) {
      const groupName = scope.group || 'Umum';
      if (!groups.has(groupName)) {
        groups.set(groupName, []);
      }
      groups.get(groupName).push(scope);
    }
    return Array.from(groups.entries());
  }, [availableScopes]);

  const mergedErrors = {
    nama_aplikasi: localErrors.nama_aplikasi || serverErrors?.nama_aplikasi?.[0] || '',
    kode_aplikasi: localErrors.kode_aplikasi || serverErrors?.kode_aplikasi?.[0] || '',
    scopes: localErrors.scopes || serverErrors?.scopes?.[0] || serverErrors?.['scopes.0']?.[0] || '',
  };

  const handleCloseEvent = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    if (!isSubmitting && onClose) {
      onClose();
    }
  };

  const handleCancelEvent = (e) => {
    if (isSubmitting) {
      e.preventDefault();
    }
  };

  const handleNamaChange = (value) => {
    setForm((prev) => ({
      ...prev,
      nama_aplikasi: value,
      kode_aplikasi: mode === 'create' && !kodeEditedManually ? slugifyCode(value) : prev.kode_aplikasi,
    }));
    if (localErrors.nama_aplikasi) {
      setLocalErrors((prev) => ({ ...prev, nama_aplikasi: '' }));
    }
  };

  const handleKodeChange = (value) => {
    setKodeEditedManually(true);
    setForm((prev) => ({
      ...prev,
      kode_aplikasi: value.toLowerCase().replace(/[^a-z0-9_-]/g, ''),
    }));
    if (localErrors.kode_aplikasi) {
      setLocalErrors((prev) => ({ ...prev, kode_aplikasi: '' }));
    }
  };

  const handleToggleScope = (scopeKey) => {
    setForm((prev) => {
      const exists = prev.scopes.includes(scopeKey);
      const nextScopes = exists
        ? prev.scopes.filter((s) => s !== scopeKey)
        : [...prev.scopes, scopeKey];
      return { ...prev, scopes: nextScopes };
    });
    if (localErrors.scopes) {
      setLocalErrors((prev) => ({ ...prev, scopes: '' }));
    }
  };

  const handleSelectAllScopes = () => {
    setForm((prev) => ({
      ...prev,
      scopes: availableScopes.map((s) => s.key),
    }));
    if (localErrors.scopes) {
      setLocalErrors((prev) => ({ ...prev, scopes: '' }));
    }
  };

  const handleClearScopes = () => {
    setForm((prev) => ({ ...prev, scopes: [] }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = {};
    if (!form.nama_aplikasi.trim()) {
      nextErrors.nama_aplikasi = 'Nama aplikasi wajib diisi.';
    }
    if (!form.kode_aplikasi.trim()) {
      nextErrors.kode_aplikasi = 'Kode aplikasi wajib diisi.';
    } else if (!/^[a-z0-9_-]+$/.test(form.kode_aplikasi.trim())) {
      nextErrors.kode_aplikasi = 'Kode aplikasi hanya boleh berisi huruf kecil, angka, tanda hubung (-), atau garis bawah (_).';
    }
    if (!Array.isArray(form.scopes) || form.scopes.length === 0) {
      nextErrors.scopes = 'Pilih minimal satu scope akses API.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setLocalErrors(nextErrors);
      return;
    }

    const payload = {
      nama_aplikasi: form.nama_aplikasi.trim(),
      kode_aplikasi: form.kode_aplikasi.trim().toLowerCase(),
      instansi_pemilik: form.instansi_pemilik.trim() || null,
      pic_nama: form.pic_nama.trim() || null,
      pic_kontak: form.pic_kontak.trim() || null,
      deskripsi: form.deskripsi.trim() || null,
      scopes: form.scopes,
    };

    if (mode === 'edit') {
      payload.status = form.status;
    }

    if (onSubmit) {
      await onSubmit(payload);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby={isSubmitting ? 'none' : 'any'}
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
              <KeyRound className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 id={titleId} className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {mode === 'edit' ? 'Perbarui Client API Terintegrasi' : 'Daftarkan Client API Baru'}
              </h1>
              <p className="text-xs text-slate-600">
                {mode === 'edit'
                  ? 'Ubah metadata atau scope akses tanpa mengganti token aktif.'
                  : 'Sistem akan menerbitkan satu Bearer token unik sesuai scope yang dipilih.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => !isSubmitting && dialogRef.current?.close()}
            disabled={isSubmitting}
            aria-label="Tutup formulir client API"
            className="min-w-11 min-h-11 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-40"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} noValidate className="flex flex-col flex-1 min-h-0">
          <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-sm">
            <p className="text-xs text-slate-600">
              Kolom bertanda <span aria-hidden="true" className="text-rose-700 font-bold">*</span> wajib diisi.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="api-client-nama" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Aplikasi <span aria-hidden="true" className="text-rose-700">*</span>
                </label>
                <input
                  id="api-client-nama"
                  name="nama_aplikasi"
                  type="text"
                  required
                  autoFocus
                  maxLength={150}
                  value={form.nama_aplikasi}
                  onChange={(e) => handleNamaChange(e.target.value)}
                  aria-invalid={mergedErrors.nama_aplikasi ? 'true' : 'false'}
                  aria-describedby={mergedErrors.nama_aplikasi ? namaErrorId : undefined}
                  placeholder="Contoh: SIMPEG Buleleng"
                  className={`w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700 ${
                    mergedErrors.nama_aplikasi ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {mergedErrors.nama_aplikasi && (
                  <p id={namaErrorId} className="mt-1.5 text-xs text-rose-700 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{mergedErrors.nama_aplikasi}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="api-client-kode" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kode Aplikasi <span aria-hidden="true" className="text-rose-700">*</span>
                </label>
                <input
                  id="api-client-kode"
                  name="kode_aplikasi"
                  type="text"
                  required
                  maxLength={60}
                  value={form.kode_aplikasi}
                  onChange={(e) => handleKodeChange(e.target.value)}
                  aria-invalid={mergedErrors.kode_aplikasi ? 'true' : 'false'}
                  aria-describedby={mergedErrors.kode_aplikasi ? kodeErrorId : undefined}
                  placeholder="simpeg-buleleng"
                  className={`w-full min-h-11 px-3 py-2 text-sm font-mono text-slate-900 bg-white border rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700 ${
                    mergedErrors.kode_aplikasi ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300'
                  }`}
                />
                {mergedErrors.kode_aplikasi ? (
                  <p id={kodeErrorId} className="mt-1.5 text-xs text-rose-700 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{mergedErrors.kode_aplikasi}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Huruf kecil, angka, tanda hubung (-), atau garis bawah (_).
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="api-client-instansi" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Instansi / OPD Pemilik
                </label>
                <input
                  id="api-client-instansi"
                  name="instansi_pemilik"
                  type="text"
                  maxLength={150}
                  value={form.instansi_pemilik}
                  onChange={(e) => setForm((prev) => ({ ...prev, instansi_pemilik: e.target.value }))}
                  placeholder="BKPSDM / Diskominfosanti"
                  className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                />
              </div>

              <div>
                <label htmlFor="api-client-pic-nama" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama PIC
                </label>
                <input
                  id="api-client-pic-nama"
                  name="pic_nama"
                  type="text"
                  maxLength={120}
                  value={form.pic_nama}
                  onChange={(e) => setForm((prev) => ({ ...prev, pic_nama: e.target.value }))}
                  placeholder="Nama penanggung jawab"
                  className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                />
              </div>

              <div>
                <label htmlFor="api-client-pic-kontak" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kontak PIC
                </label>
                <input
                  id="api-client-pic-kontak"
                  name="pic_kontak"
                  type="text"
                  maxLength={100}
                  value={form.pic_kontak}
                  onChange={(e) => setForm((prev) => ({ ...prev, pic_kontak: e.target.value }))}
                  placeholder="Email atau No. HP"
                  className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                />
              </div>
            </div>

            {mode === 'edit' && (
              <div>
                <label htmlFor="api-client-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Status Akses Client
                </label>
                <select
                  id="api-client-status"
                  name="status"
                  value={form.status}
                  onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                  className="w-full sm:w-64 min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                >
                  <option value="aktif">Aktif (Diizinkan Mengakses API)</option>
                  <option value="nonaktif">Nonaktif (Akses Ditolak)</option>
                </select>
              </div>
            )}

            <div>
              <label htmlFor="api-client-deskripsi" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Deskripsi Integrasi
              </label>
              <textarea
                id="api-client-deskripsi"
                name="deskripsi"
                rows={2}
                maxLength={1000}
                value={form.deskripsi}
                onChange={(e) => setForm((prev) => ({ ...prev, deskripsi: e.target.value }))}
                placeholder="Tujuan integrasi data atau layanan yang dikonsumsi client"
                className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
              />
            </div>

            {/* Scope Selection */}
            <fieldset className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <legend className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  <span>
                    Hak Akses (Scopes) <span aria-hidden="true" className="text-rose-700">*</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                    {form.scopes.length} dipilih
                  </span>
                </legend>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={handleSelectAllScopes}
                    className="min-h-8 px-2.5 py-1 rounded-md text-teal-800 font-semibold hover:bg-teal-50 border border-teal-200 transition-colors"
                  >
                    Pilih Semua
                  </button>
                  <button
                    type="button"
                    onClick={handleClearScopes}
                    className="min-h-8 px-2.5 py-1 rounded-md text-slate-700 font-semibold hover:bg-slate-100 border border-slate-200 transition-colors"
                  >
                    Bersihkan
                  </button>
                </div>
              </div>

              {mergedErrors.scopes && (
                <p id={scopesErrorId} className="text-xs text-rose-700 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{mergedErrors.scopes}</span>
                </p>
              )}

              <div className="space-y-3">
                {groupedScopes.map(([groupName, items]) => (
                  <div key={groupName} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      {groupName}
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {items.map((scope) => {
                        const checked = form.scopes.includes(scope.key);
                        return (
                          <label
                            key={scope.key}
                            className={`flex items-start gap-3 p-2.5 rounded-lg border transition-colors ${
                              checked
                                ? 'bg-white border-teal-400'
                                : 'bg-white/80 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleScope(scope.key)}
                              className="mt-0.5 w-4 h-4 accent-teal-700 rounded border-slate-300"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-slate-900">
                                  {scope.label}
                                </span>
                                <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                                  {scope.key}
                                </code>
                              </div>
                              {scope.description && (
                                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                                  {scope.description}
                                </p>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>
          </div>

          {/* Footer */}
          <div className="px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => !isSubmitting && dialogRef.current?.close()}
              disabled={isSubmitting}
              className="min-h-11 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-40"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50"
            >
              <span>
                {isSubmitting
                  ? 'Menyimpan...'
                  : mode === 'edit'
                  ? 'Simpan Perubahan'
                  : 'Daftarkan & Terbitkan Token'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default ApiClientFormModal;
