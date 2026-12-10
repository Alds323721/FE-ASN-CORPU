import React, { forwardRef, useId } from 'react';
import {
  AlertCircle,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Clock,
  ExternalLink,
  Award,
  BookOpen,
  CheckCircle2,
  X,
  XCircle,
  Info,
  Trash2,
  Loader2,
} from 'lucide-react';

const formatRelativeTime = (isoString) => {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSec < 60) return 'Baru saja';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} menit lalu`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} jam lalu`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 7) return `${diffDay} hari lalu`;
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
};

const getTypeIcon = (type, isDark = false, isKms = false) => {
  switch (type) {
    case 'module_approved':
    case 'access_approved':
    case 'kms_submission_approved':
    case 'kms_knowledge_published':
      return <CheckCircle2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`} aria-hidden="true" />;
    case 'module_rejected':
    case 'access_rejected':
    case 'kms_submission_rejected':
      return <XCircle className={`w-4 h-4 shrink-0 ${isDark ? 'text-rose-300' : 'text-red-700'}`} aria-hidden="true" />;
    case 'kms_revision_requested':
      return <AlertCircle className={`w-4 h-4 shrink-0 ${isDark ? 'text-amber-300' : 'text-amber-700'}`} aria-hidden="true" />;
    case 'certificate_issued':
      return <Award className={`w-4 h-4 shrink-0 ${isDark ? 'text-amber-300' : 'text-amber-700'}`} aria-hidden="true" />;
    case 'course_published':
    case 'module_submitted':
    case 'kms_submission_received':
    case 'kms_review_assigned':
    case 'kms_review_completed':
      return (
        <BookOpen
          className={`w-4 h-4 shrink-0 ${
            isDark ? 'text-teal-300' : isKms ? 'text-[#0369A1]' : 'text-teal-700'
          }`}
          aria-hidden="true"
        />
      );
    default:
      return <Info className={`w-4 h-4 shrink-0 ${isDark ? 'text-sky-300' : 'text-[#1D315F]'}`} aria-hidden="true" />;
  }
};

const NotificationDropdown = forwardRef(function NotificationDropdown(
  {
    id,
    isDark = false,
    theme = 'default',
    panelLayout = null,
    notifications,
    unreadCount,
    loading,
    error,
    permissionState,
    enablingPush,
    deletingId,
    onClose,
    onRetry,
    onEnablePush,
    onMarkAsRead,
    onMarkAllAsRead,
    onDeleteNotification,
    onDeleteAllNotifications,
    onSelectNotification,
    hasMore,
    onLoadMore,
    loadingMore,
  },
  ref
) {
  const headingId = useId();
  const isKms = theme === 'kms' && !isDark;
  const hasBulkActions = unreadCount > 0 || notifications.length > 0;
  const isMobile = Boolean(panelLayout?.isMobile);
  const topPx = panelLayout?.top ?? 68;

  const dialogStyle = panelLayout
    ? isMobile
      ? {
          top: `${topPx}px`,
          left: '12px',
          right: '12px',
          maxHeight: `calc(100dvh - ${topPx}px - 16px)`,
        }
      : {
          top: `${topPx}px`,
          right: `${panelLayout.right ?? 16}px`,
          width: 'min(420px, calc(100% - 2rem))',
          maxHeight: `calc(100dvh - ${topPx}px - 16px)`,
        }
    : undefined;

  return (
    <div
      ref={ref}
      id={id}
      role="dialog"
      aria-modal={isMobile ? 'true' : 'false'}
      aria-labelledby={headingId}
      style={dialogStyle}
      className={`fixed flex flex-col z-[80] overflow-hidden overscroll-contain animate-in fade-in slide-in-from-top-2 duration-200 ${
        panelLayout ? '' : 'inset-x-3 top-[4.25rem] sm:inset-x-auto sm:right-4 sm:w-[min(420px,calc(100%-2rem))] max-h-[calc(100dvh-5.5rem)]'
      } ${
        isDark
          ? 'rounded-[22px] sm:rounded-[24px] ios-glass-modal text-slate-100'
          : isKms
            ? 'rounded-2xl bg-white border border-[#E5E7EB] shadow-xl text-[#111827]'
            : 'rounded-[22px] sm:rounded-[24px] ios-glass-modal-light text-slate-900'
      }`}
    >
      <div
        className={`shrink-0 px-4 py-3.5 border-b ${
          isDark
            ? 'bg-white/[0.04] border-white/[0.1]'
            : isKms
              ? 'bg-[#F8FAFC] border-[#E5E7EB]'
              : 'bg-white/40 border-slate-900/[0.08]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h3
              id={headingId}
              className={`text-sm font-bold tracking-tight ${
                isDark ? 'text-white' : 'text-[#1D315F]'
              }`}
            >
              Notifikasi
            </h3>
            {unreadCount > 0 && (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-bold rounded-full shrink-0 ${
                  isDark
                    ? 'bg-teal-400/20 text-teal-200 border border-teal-300/35'
                    : isKms
                      ? 'bg-[#1D315F] text-white'
                      : 'bg-[#006A63]/90 text-white shadow-sm'
                }`}
              >
                {unreadCount > 99 ? '99+' : unreadCount} Baru
              </span>
            )}
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel notifikasi"
              title="Tutup"
              className={`min-h-11 min-w-11 lg:min-h-8 lg:min-w-8 inline-flex items-center justify-center rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 shrink-0 cursor-pointer ${
                isDark
                  ? 'bg-white/[0.06] hover:bg-white/[0.14] border-white/[0.08] text-slate-300 hover:text-white focus-visible:ring-teal-400'
                  : isKms
                    ? 'bg-white hover:bg-[#F4F7FB] border-[#E5E7EB] hover:border-[#1D315F] text-[#4B5563] hover:text-[#1D315F] focus-visible:ring-[#1D315F]'
                    : 'bg-slate-900/[0.05] hover:bg-slate-900/[0.1] border-slate-900/[0.08] text-slate-600 hover:text-[#1D315F] focus-visible:ring-teal-400'
              }`}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {hasBulkActions && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2.5 border-t ${
              isDark ? 'border-white/[0.08]' : isKms ? 'border-[#E5E7EB]' : 'border-slate-900/[0.08]'
            }`}
          >
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllAsRead}
                className={`min-h-11 lg:min-h-8 px-2.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${
                  isDark
                    ? 'text-teal-300 hover:text-teal-200 hover:bg-teal-400/15 active:bg-teal-400/25 focus-visible:ring-teal-400'
                    : isKms
                      ? 'text-[#0369A1] hover:text-[#1D315F] hover:bg-[#F0F9FF] active:bg-[#E0F2FE] focus-visible:ring-[#1D315F]'
                      : 'text-[#006A63] hover:text-[#00534D] hover:bg-teal-500/10 active:bg-teal-500/20 focus-visible:ring-teal-400'
                }`}
              >
                <CheckCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Tandai semua dibaca</span>
              </button>
            )}

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onDeleteAllNotifications}
                aria-label="Hapus semua notifikasi"
                className={`min-h-11 lg:min-h-8 px-2.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ml-auto cursor-pointer ${
                  isDark
                    ? 'text-slate-300 hover:text-rose-300 hover:bg-rose-400/15 active:bg-rose-400/25'
                    : 'text-slate-600 hover:text-red-700 hover:bg-red-500/10 active:bg-red-500/20'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Hapus semua</span>
              </button>
            )}
          </div>
        )}
      </div>

      {permissionState === 'default' && (
        <div
          className={`shrink-0 px-4 py-3 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            isDark
              ? 'bg-teal-400/10 border-white/[0.1] backdrop-blur-md'
              : isKms
                ? 'bg-[#F0F9FF] border-[#BAE6FD]'
                : 'bg-teal-500/[0.08] border-teal-500/20 backdrop-blur-md'
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <BellRing
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                isDark ? 'text-teal-300' : isKms ? 'text-[#0369A1]' : 'text-[#006A63]'
              }`}
              aria-hidden="true"
            />
            <p
              className={`text-xs leading-snug font-medium ${
                isDark ? 'text-slate-200' : isKms ? 'text-[#1D315F]' : 'text-teal-950'
              }`}
            >
              {isKms
                ? 'Aktifkan notifikasi browser agar info pengajuan, review, dan publikasi pengetahuan langsung muncul di perangkat Anda.'
                : 'Aktifkan notifikasi browser agar info persetujuan modul & sertifikat langsung muncul di perangkat Anda.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onEnablePush}
            disabled={enablingPush}
            className={`min-h-11 lg:min-h-9 w-full sm:w-auto px-3.5 py-2 text-xs font-bold rounded-lg shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 disabled:opacity-60 cursor-pointer ${
              isDark
                ? 'bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 border border-teal-300/40 shadow-[0_6px_18px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-teal-400'
                : isKms
                  ? 'bg-[#1D315F] hover:bg-[#152549] text-white focus-visible:ring-[#1D315F]'
                  : 'bg-gradient-to-b from-[#007a72] to-[#006A63] hover:from-[#006A63] hover:to-[#00534D] text-white border border-white/20 shadow-[0_6px_16px_rgba(0,106,99,0.28),inset_0_1px_0_rgba(255,255,255,0.25)] focus-visible:ring-teal-400'
            }`}
          >
            {enablingPush ? 'Memproses...' : 'Aktifkan Notifikasi'}
          </button>
        </div>
      )}

      {permissionState === 'denied' && (
        <div
          className={`shrink-0 px-4 py-2.5 border-b text-xs backdrop-blur-md ${
            isDark
              ? 'bg-amber-400/15 border-amber-300/25 text-amber-200'
              : 'bg-amber-500/10 border-amber-500/25 text-amber-900'
          }`}
        >
          Izin Web Push diblokir di browser. Notifikasi tetap tersimpan dan dapat dilihat pada daftar di bawah.
        </div>
      )}

      <div
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${
          isDark ? 'ios-glass-scroll' : 'ios-glass-scroll-light'
        }`}
      >
        {loading ? (
          <div
            role="status"
            className={`p-6 text-center text-xs font-medium flex items-center justify-center gap-2 ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            <Loader2
              className={`w-4 h-4 animate-spin motion-reduce:animate-none ${
                isDark ? 'text-teal-300' : isKms ? 'text-[#0369A1]' : 'text-[#006A63]'
              }`}
              aria-hidden="true"
            />
            <span>Memuat riwayat notifikasi...</span>
          </div>
        ) : error ? (
          <div role="alert" className="p-6 text-center flex flex-col items-center justify-center gap-2">
            <AlertCircle
              className={`w-8 h-8 ${isDark ? 'text-rose-400' : 'text-red-700'}`}
              aria-hidden="true"
            />
            <p className={`text-xs font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
              Gagal memuat notifikasi
            </p>
            <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {error}
            </p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className={`mt-1 min-h-11 lg:min-h-9 px-4 py-2 rounded-lg text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${
                  isDark
                    ? 'bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 border border-teal-300/40 shadow-[0_6px_18px_rgba(20,184,166,0.3)] focus-visible:ring-teal-400'
                    : isKms
                      ? 'bg-[#1D315F] hover:bg-[#152549] text-white focus-visible:ring-[#1D315F]'
                      : 'bg-[#006A63] hover:bg-[#00534D] active:bg-[#00443F] text-white shadow-sm focus-visible:ring-teal-400'
                }`}
              >
                Coba Lagi
              </button>
            )}
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center justify-center">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 border ${
                isDark
                  ? 'bg-white/[0.06] border-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                  : isKms
                    ? 'bg-[#F4F7FB] border-[#E5E7EB]'
                    : 'bg-slate-900/[0.04] border-slate-900/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]'
              }`}
            >
              <Bell
                className={`w-6 h-6 ${isDark ? 'text-slate-300' : isKms ? 'text-[#1D315F]' : 'text-slate-500'}`}
                aria-hidden="true"
              />
            </div>
            <p className={`text-sm font-bold ${isDark ? 'text-white' : isKms ? 'text-[#1D315F]' : 'text-slate-800'}`}>
              Belum ada notifikasi
            </p>
            <p
              className={`text-xs mt-1 leading-relaxed max-w-[260px] ${
                isDark ? 'text-slate-300/80' : 'text-[#4B5563]'
              }`}
            >
              {isKms
                ? 'Pemberitahuan pengajuan, review SME, dan publikasi pengetahuan akan tampil di sini.'
                : 'Pemberitahuan kursus, persetujuan modul, dan sertifikat akan tampil di sini.'}
            </p>
          </div>
        ) : (
          <ul className={`divide-y ${isDark ? 'divide-white/[0.08]' : isKms ? 'divide-[#E5E7EB]' : 'divide-slate-900/[0.06]'}`}>
            {notifications.map((item) => {
              const isUnread = !item.read_at;
              return (
                <li
                  key={item.id}
                  className={`px-4 py-3.5 transition-colors ${
                    isDark
                      ? isUnread
                        ? 'bg-teal-400/[0.08] hover:bg-teal-400/[0.14]'
                        : 'bg-transparent hover:bg-white/[0.05]'
                      : isKms
                        ? isUnread
                          ? 'bg-[#F0F9FF]/70 hover:bg-[#F0F9FF]'
                          : 'bg-white hover:bg-[#F8FAFC]'
                        : isUnread
                          ? 'bg-teal-500/[0.07] hover:bg-teal-500/[0.12]'
                          : 'bg-transparent hover:bg-slate-900/[0.03]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 p-2 rounded-xl border shrink-0 ${
                        isDark
                          ? 'bg-white/[0.07] border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                          : isKms
                            ? 'bg-[#F8FAFC] border-[#E5E7EB]'
                            : 'bg-white/80 border-slate-900/[0.08] shadow-xs'
                      }`}
                    >
                      {getTypeIcon(item.type, isDark, isKms)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectNotification(item)}
                          className={`text-left flex-1 min-w-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 group cursor-pointer ${
                            isKms ? 'focus-visible:ring-[#1D315F]' : 'focus-visible:ring-teal-400'
                          }`}
                        >
                          <span
                            className={`block text-xs leading-snug break-words group-hover:underline ${
                              isDark
                                ? isUnread
                                  ? 'font-bold text-white'
                                  : 'font-semibold text-slate-200'
                                : isUnread
                                  ? 'font-bold text-[#1D315F]'
                                  : 'font-semibold text-slate-800'
                            }`}
                          >
                            {item.title}
                          </span>
                          <span
                            className={`block text-xs mt-1 leading-relaxed break-words line-clamp-3 font-normal ${
                              isDark ? 'text-slate-300/90' : 'text-[#4B5563]'
                            }`}
                          >
                            {item.body}
                          </span>
                        </button>

                        <div className="flex items-center gap-1 shrink-0 -mt-1">
                          {isUnread && (
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                isDark
                                  ? 'bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.85)]'
                                  : isKms
                                    ? 'bg-[#0369A1]'
                                    : 'bg-[#006A63]'
                              }`}
                              title="Belum dibaca"
                            >
                              <span className="sr-only">Belum dibaca</span>
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => onDeleteNotification(item.id)}
                            className={`min-h-11 min-w-11 lg:min-h-8 lg:min-w-8 inline-flex items-center justify-center disabled:opacity-40 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer ${
                              isDark
                                ? 'text-slate-400 hover:text-rose-300 hover:bg-rose-400/15 active:bg-rose-400/25'
                                : 'text-slate-500 hover:text-red-700 hover:bg-red-500/10 active:bg-red-500/20'
                            }`}
                            title="Hapus notifikasi ini"
                            aria-label={`Hapus notifikasi ${item.title || ''}`.trim()}
                          >
                            {deletingId === item.id ? (
                              <Loader2
                                className={`w-3.5 h-3.5 animate-spin motion-reduce:animate-none ${
                                  isDark ? 'text-rose-300' : 'text-red-700'
                                }`}
                                aria-hidden="true"
                              />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            isDark ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {formatRelativeTime(item.created_at)}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          {isUnread && (
                            <button
                              type="button"
                              onClick={() => onMarkAsRead(item.id)}
                              className={`min-h-11 lg:min-h-7 px-2.5 py-1 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 transition-all focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${
                                isDark
                                  ? 'text-teal-300 hover:text-teal-200 hover:bg-teal-400/15 active:bg-teal-400/25 focus-visible:ring-teal-400'
                                  : isKms
                                    ? 'text-[#0369A1] hover:text-[#1D315F] hover:bg-[#F0F9FF] active:bg-[#E0F2FE] focus-visible:ring-[#1D315F]'
                                    : 'text-[#006A63] hover:text-[#00534D] hover:bg-teal-500/10 active:bg-teal-500/20 focus-visible:ring-teal-400'
                              }`}
                              title="Tandai sudah dibaca"
                            >
                              <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>Tandai dibaca</span>
                            </button>
                          )}
                          {(item.data?.url || item.data?.route) && (
                            <button
                              type="button"
                              onClick={() => onSelectNotification(item)}
                              className={`min-h-11 lg:min-h-7 px-2.5 py-1 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 transition-all focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${
                                isDark
                                  ? 'text-slate-200 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] focus-visible:ring-teal-400'
                                  : isKms
                                    ? 'text-[#1D315F] hover:text-[#0369A1] hover:bg-[#F4F7FB] active:bg-[#E2E8F0] focus-visible:ring-[#1D315F]'
                                    : 'text-[#1D315F] hover:text-[#006A63] hover:bg-slate-900/[0.06] active:bg-slate-900/[0.12] focus-visible:ring-teal-400'
                              }`}
                            >
                              <span>Buka</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {hasMore && (
        <div
          className={`shrink-0 px-4 py-2.5 border-t text-center ${
            isDark
              ? 'bg-white/[0.03] border-white/[0.1]'
              : isKms
                ? 'bg-[#F8FAFC] border-[#E5E7EB]'
                : 'bg-white/40 border-slate-900/[0.08]'
          }`}
        >
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className={`min-h-11 lg:min-h-9 w-full rounded-xl text-xs font-bold disabled:opacity-50 transition-all focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${
              isDark
                ? 'bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-teal-300 hover:text-teal-200 focus-visible:ring-teal-400'
                : isKms
                  ? 'text-[#1D315F] hover:text-[#0369A1] hover:bg-[#F0F9FF] active:bg-[#E0F2FE] focus-visible:ring-[#1D315F]'
                  : 'text-[#006A63] hover:text-[#00534D] hover:bg-teal-500/10 active:bg-teal-500/20 focus-visible:ring-teal-400'
            }`}
          >
            {loadingMore ? 'Memuat...' : 'Muat Lebih Banyak'}
          </button>
        </div>
      )}
    </div>
  );
});

export default NotificationDropdown;
