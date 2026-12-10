import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';

const TteBackupDetailModal = ({
  isOpen,
  onClose,
  backupItem,
  onDownload,
  onDelete,
  onVerify,
  isVerifying,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [copiedHash, setCopiedHash] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && backupItem) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, backupItem]);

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
      if (pressedOutside && isOutside(e)) {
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
  }, []);

  const handleCloseEvent = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    setCopiedHash(false);
    if (onClose) onClose();
  };

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const coursesSummary = backupItem?.ringkasan_json?.courses || [];
  const anomalies = backupItem?.ringkasan_json?.anomalies || [];

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      onClose={handleCloseEvent}
      className="root-native-dialog"
    >
      {backupItem && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-h-[88dvh] flex flex-col overflow-hidden text-slate-800">
          {/* Header */}
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-white">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <Archive className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 id={titleId} className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  Detail Arsip Backup Sertifikat ber-TTE
                </h1>
                <p className="text-xs text-slate-600">
                  ID Arsip: <span className="font-mono font-semibold text-slate-800">#{backupItem.backup_tte_id}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Tutup detail arsip backup"
              className="min-w-11 min-h-11 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
            {/* Nama Berkas & Status */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                  Nama Berkas Arsip (.ZIP)
                </span>
                {backupItem.status === 'sukses' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Sukses
                  </span>
                ) : backupItem.status === 'berjalan' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    Berjalan
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Gagal
                  </span>
                )}
              </div>
              <p className="font-mono text-sm font-bold text-slate-900 break-all select-all">
                {backupItem.nama_file}
              </p>
              <p className="text-xs text-slate-600">
                Cakupan: <strong className="text-slate-900">{backupItem.label_cakupan || backupItem.cakupan}</strong>
              </p>
              {backupItem.pesan_error && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                  Error: {backupItem.pesan_error}
                </p>
              )}
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
                <span className="text-xs text-slate-600 block font-medium">Ukuran Arsip</span>
                <p className="font-bold text-slate-900 font-mono text-sm">
                  {backupItem.ukuran_formatted || formatBytes(backupItem.ukuran_bytes)}
                  <span className="text-xs text-slate-500 font-sans font-normal ml-1.5">
                    ({(backupItem.ukuran_bytes || 0).toLocaleString('id-ID')} bytes)
                  </span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
                <span className="text-xs text-slate-600 block font-medium">Ringkasan PDF Dikemas</span>
                <p className="font-bold text-slate-900 font-mono text-sm">
                  {backupItem.total_berkas_dikemas} / {backupItem.total_sertifikat_terdata} PDF
                </p>
                {(backupItem.total_berkas_hilang > 0 || backupItem.total_hash_mismatch > 0) && (
                  <p className="text-xs text-amber-700 font-medium">
                    Hilang: {backupItem.total_berkas_hilang} | Hash mismatch: {backupItem.total_hash_mismatch}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
                <span className="text-xs text-slate-600 block font-medium">Waktu Pembuatan</span>
                <div className="flex items-center gap-1.5 text-slate-800 font-mono text-xs">
                  <Clock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>
                    {backupItem.dibuat_pada ? new Date(backupItem.dibuat_pada).toLocaleString('id-ID') : '-'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
                <span className="text-xs text-slate-600 block font-medium">Pembuat & Tipe</span>
                <div className="flex items-center gap-1.5 text-slate-800 text-xs">
                  <User className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span className="font-semibold truncate">
                    {backupItem.dibuat_oleh?.nama_lengkap || 'Sistem Terjadwal (CLI)'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono uppercase text-[11px]">
                    {backupItem.tipe_backup || 'manual'}
                  </span>
                </div>
              </div>
            </div>

            {/* Integritas SHA-256 & Verifikasi */}
            <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-teal-900 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  <span>Integritas Arsip (SHA-256 Checksum)</span>
                </div>

                <div className="flex items-center gap-2">
                  {backupItem.checksum_hash && (
                    <button
                      type="button"
                      onClick={() => handleCopy(backupItem.checksum_hash)}
                      className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-teal-300 text-teal-800 hover:bg-teal-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                    >
                      {copiedHash ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Salin Hash</span>
                        </>
                      )}
                    </button>
                  )}

                  {backupItem.status === 'sukses' && onVerify && (
                    <button
                      type="button"
                      onClick={() => onVerify(backupItem)}
                      disabled={isVerifying}
                      className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>{isVerifying ? 'Memverifikasi...' : 'Verifikasi SHA-256'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="font-mono text-xs text-slate-800 bg-white p-2.5 rounded-lg border border-teal-100 break-all select-all">
                {backupItem.checksum_hash || 'Hash integritas tidak tersedia.'}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                <span className="text-slate-600">
                  Verifikasi terakhir:{' '}
                  <strong className="text-slate-800">
                    {backupItem.terakhir_diverifikasi_pada
                      ? new Date(backupItem.terakhir_diverifikasi_pada).toLocaleString('id-ID')
                      : 'Belum pernah diverifikasi'}
                  </strong>
                </span>
                {backupItem.status_verifikasi_terakhir && (
                  <span
                    className={`px-2 py-0.5 rounded-md font-semibold uppercase text-[11px] ${
                      backupItem.status_verifikasi_terakhir === 'valid'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {backupItem.status_verifikasi_terakhir === 'valid'
                      ? 'Valid & Utuh'
                      : backupItem.status_verifikasi_terakhir === 'corrupt'
                      ? 'Korup / Hash Berubah'
                      : 'Berkas Fisik Hilang'}
                  </span>
                )}
              </div>
            </div>

            {/* Ringkasan Pelatihan dalam Arsip */}
            {coursesSummary.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Rincian Pelatihan Dalam Arsip ({coursesSummary.length})
                </h2>
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-44 overflow-y-auto bg-white">
                  {coursesSummary.map((c) => (
                    <div key={c.pembelajaran_id} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{c.judul_pembelajaran}</p>
                        <p className="text-[11px] text-slate-600 truncate">{c.nama_komunitas}</p>
                      </div>
                      <div className="text-right shrink-0 font-mono">
                        <span className="font-bold text-emerald-700">{c.dikemas} PDF</span>
                        {c.hilang > 0 && (
                          <span className="block text-[11px] text-rose-700">{c.hilang} hilang</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Daftar Anomali (Hilang / Hash Mismatch) */}
            {anomalies.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-bold text-amber-800 uppercase tracking-wide flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  <span>Anomali Terdeteksi Saat Pengemasan ({anomalies.length})</span>
                </h2>
                <div className="border border-amber-200 rounded-xl divide-y divide-amber-100 max-h-44 overflow-y-auto bg-amber-50/40">
                  {anomalies.map((an, i) => (
                    <div key={`${an.sertifikat_id}-${i}`} className="px-3.5 py-2.5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          {an.nama_lengkap} <span className="font-mono text-slate-600">({an.nip})</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            an.status === 'missing'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {an.status === 'missing' ? 'Hilang' : 'Hash Mismatch'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">{an.keterangan}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 sm:px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50">
            <button
              type="button"
              onClick={() => {
                dialogRef.current?.close();
                if (onDelete) onDelete(backupItem);
              }}
              className="min-h-11 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-white hover:bg-rose-50 border border-rose-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Hapus Arsip</span>
            </button>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => dialogRef.current?.close()}
                className="min-h-11 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Tutup
              </button>

              <button
                type="button"
                onClick={() => {
                  dialogRef.current?.close();
                  if (onDownload) onDownload(backupItem);
                }}
                disabled={!backupItem.file_exists || backupItem.status !== 'sukses'}
                className="min-h-11 inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-40"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Unduh Arsip (.ZIP)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
};

export default TteBackupDetailModal;
