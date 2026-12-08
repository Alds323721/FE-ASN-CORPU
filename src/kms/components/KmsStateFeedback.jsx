import React from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export function KmsPageTransitionLoader({ label = 'Memuat halaman KMS...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 top-16 bottom-0 z-30 flex items-center justify-center bg-[#0F2043]/15 backdrop-blur-[1px] pointer-events-none"
    >
      <span className="kms-spinner-ring" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function KmsLoadingSkeleton({ message = 'Memuat data pengetahuan...', count = 6 }) {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <div className="flex items-center gap-2.5">
        <span className="kms-spinner-sm" aria-hidden="true" />
        <p className="text-sm font-medium text-[#4B5563]">{message}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3 animate-pulse"
          >
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-5 w-4/5 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-2/3 rounded bg-slate-100" />
            <div className="pt-2 border-t border-slate-100 flex justify-between">
              <div className="h-3 w-28 rounded bg-slate-200" />
              <div className="h-3 w-16 rounded bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function KmsEmptyState({
  title = 'Belum ada pengetahuan tersedia',
  description = 'Pengetahuan yang sesuai kriteria pencarian belum ditemukan.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-8 sm:p-10 text-center max-w-xl mx-auto">
      <div className="w-12 h-12 rounded-xl bg-white border border-[#E5E7EB] text-[#1D315F] flex items-center justify-center mx-auto mb-4">
        <Inbox className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-[#1D315F]">{title}</h3>
      <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function KmsErrorState({
  title = 'Gagal memuat data',
  message = 'Terjadi kendala saat mengambil data dari server KMS. Periksa koneksi Anda lalu coba lagi.',
  onRetry,
}) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 sm:p-8 text-center max-w-xl mx-auto">
      <div className="w-11 h-11 rounded-xl bg-white border border-red-200 text-red-700 flex items-center justify-center mx-auto mb-3">
        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-red-900">{title}</h3>
      <p className="text-sm text-red-800 mt-1.5 leading-relaxed">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] transition-colors"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Muat Ulang
        </button>
      )}
    </div>
  );
}
