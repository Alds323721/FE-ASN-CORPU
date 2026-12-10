import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FolderKanban,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import kmsApi from '../../services/kmsApi';
import KmsAdminHeader from '../../components/KmsAdminHeader';
import { formatKmsDate } from '../../components/KnowledgeCard';
import { KmsErrorState, KmsLoadingSkeleton } from '../../components/KmsStateFeedback';

const AUDIT_ACTION_OPTIONS = [
  { value: '', label: 'Semua Aksi' },
  { value: 'SUBMITTED', label: 'Pengajuan Baru (SUBMITTED)' },
  { value: 'RESUBMITTED', label: 'Pengajuan Ulang (RESUBMITTED)' },
  { value: 'ASSIGNED_REVIEWER', label: 'Penunjukan SME (ASSIGNED_REVIEWER)' },
  { value: 'REVIEW_STARTED', label: 'Review Dimulai (REVIEW_STARTED)' },
  { value: 'REVIEW_COMPLETED', label: 'Review Selesai (REVIEW_COMPLETED)' },
  { value: 'REVISION_REQUESTED', label: 'Permintaan Revisi (REVISION_REQUESTED)' },
  { value: 'APPROVED', label: 'Disetujui (APPROVED)' },
  { value: 'REJECTED', label: 'Ditolak (REJECTED)' },
  { value: 'PUBLISHED', label: 'Dipublikasikan (PUBLISHED)' },
  { value: 'ARCHIVED', label: 'Diarsipkan (ARCHIVED)' },
  { value: 'RESTORED', label: 'Dipulihkan (RESTORED)' },
  { value: 'REVIEWER_APPOINTED', label: 'Pengangkatan SME (REVIEWER_APPOINTED)' },
  { value: 'GUIDELINE_UPDATED', label: 'Panduan Diubah (GUIDELINE_UPDATED)' },
  { value: 'SETTINGS_UPDATED', label: 'Standar Teknis Diubah (SETTINGS_UPDATED)' },
];

const ACTION_TONE_MAP = {
  PUBLISHED: 'bg-[#ECFDF5] text-[#065F46] border-emerald-200',
  APPROVED: 'bg-[#ECFDF5] text-[#065F46] border-emerald-200',
  RESTORED: 'bg-[#ECFDF5] text-[#065F46] border-emerald-200',
  REVISION_REQUESTED: 'bg-[#FEF3C7] text-[#92400E] border-amber-300',
  REJECTED: 'bg-[#FEF2F2] text-[#991B1B] border-red-200',
  ARCHIVED: 'bg-slate-100 text-slate-800 border-slate-300',
  ASSIGNED_REVIEWER: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
  REVIEWER_APPOINTED: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
  GUIDELINE_UPDATED: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
  SETTINGS_UPDATED: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
};

const formatRoleLabel = (role) => {
  const map = {
    admin_bkpsdm: 'Admin BKPSDM',
    admin_komunitas: 'Admin Komunitas',
    reviewer: 'Reviewer SME',
    peserta: 'ASN Peserta',
    root: 'Admin System',
  };
  return map[role] || role || 'Sistem';
};

export default function KmsAdminDashboardPage({ auth, onNavigate }) {
  const [dashboard, setDashboard] = useState(null);
  const [dashLoading, setDashLoading] = useState(true);
  const [dashError, setDashError] = useState('');

  const [logs, setLogs] = useState([]);
  const [logsMeta, setLogsMeta] = useState({ current_page: 1, last_page: 1, total: 0, from: 0, to: 0 });
  const [logsLoading, setLogsLoading] = useState(true);
  const [logsError, setLogsError] = useState('');

  const [actionFilter, setActionFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [logPage, setLogPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const dashReqIdRef = useRef(0);
  const logsReqIdRef = useRef(0);

  const dateRangeInvalid = Boolean(dateFrom && dateTo && dateFrom > dateTo);

  const loadDashboard = useCallback(async () => {
    const reqId = ++dashReqIdRef.current;
    setDashLoading(true);
    setDashError('');
    try {
      const dashRes = await kmsApi.getAdminDashboard();
      if (reqId !== dashReqIdRef.current) return;
      setDashboard(dashRes?.data?.data || null);
    } catch (err) {
      if (reqId !== dashReqIdRef.current) return;
      setDashError(err?.response?.data?.message || 'Gagal memuat dashboard Admin BKPSDM KMS.');
    } finally {
      if (reqId === dashReqIdRef.current) {
        setDashLoading(false);
      }
    }
  }, []);

  const loadLogs = useCallback(async () => {
    if (dateRangeInvalid) return;
    const reqId = ++logsReqIdRef.current;
    setLogsLoading(true);
    setLogsError('');
    try {
      const params = { per_page: 15, page: logPage };
      if (actionFilter) params.action = actionFilter;
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;

      const logsRes = await kmsApi.getAdminActivityLogs(params);
      if (reqId !== logsReqIdRef.current) return;
      const items = logsRes?.data?.data || [];
      const meta = logsRes?.data?.meta || {
        current_page: logPage,
        last_page: 1,
        total: items.length,
        from: items.length > 0 ? 1 : 0,
        to: items.length,
      };
      setLogs(items);
      setLogsMeta(meta);
    } catch (err) {
      if (reqId !== logsReqIdRef.current) return;
      setLogsError(err?.response?.data?.message || 'Gagal memuat log aktivitas KMS.');
    } finally {
      if (reqId === logsReqIdRef.current) {
        setLogsLoading(false);
      }
    }
  }, [actionFilter, dateFrom, dateTo, logPage, dateRangeInvalid]);

  useEffect(() => {
    if (auth.isAdminBkpsdm) {
      loadDashboard();
    } else {
      setDashLoading(false);
    }
  }, [auth.isAdminBkpsdm, loadDashboard]);

  useEffect(() => {
    if (auth.isAdminBkpsdm) {
      loadLogs();
    } else {
      setLogsLoading(false);
    }
  }, [auth.isAdminBkpsdm, loadLogs]);

  const handleRefreshAll = async () => {
    setRefreshing(true);
    await Promise.all([loadDashboard(), loadLogs()]);
    setRefreshing(false);
  };

  const handleResetLogFilters = () => {
    setActionFilter('');
    setDateFrom('');
    setDateTo('');
    setLogPage(1);
  };

  const summary = useMemo(() => dashboard?.summary || {}, [dashboard]);
  const hasActiveLogFilter = Boolean(actionFilter || dateFrom || dateTo);

  const pipelineItems = useMemo(() => {
    const total = Math.max(1, Number(summary.total_all) || 0);
    return [
      {
        key: 'pending',
        label: 'Menunggu Pemeriksaan Admin',
        count: Number(summary.pending_triage) || 0,
        statusParam: 'submitted',
        barColor: 'bg-[#0369A1]',
        pct: Math.round(((Number(summary.pending_triage) || 0) / total) * 100),
      },
      {
        key: 'under_review',
        label: 'Sedang Direview SME',
        count: Number(summary.under_review) || 0,
        statusParam: 'under_review',
        barColor: 'bg-[#1D315F]',
        pct: Math.round(((Number(summary.under_review) || 0) / total) * 100),
      },
      {
        key: 'revision_requested',
        label: 'Menunggu Revisi Kontributor',
        count: Number(summary.revision_requested) || 0,
        statusParam: 'revision_requested',
        barColor: 'bg-[#B45309]',
        pct: Math.round(((Number(summary.revision_requested) || 0) / total) * 100),
      },
      {
        key: 'approved',
        label: 'Disetujui (Siap Publikasi)',
        count: Number(summary.approved_waiting_publish) || 0,
        statusParam: 'approved',
        barColor: 'bg-[#006A63]',
        pct: Math.round(((Number(summary.approved_waiting_publish) || 0) / total) * 100),
      },
      {
        key: 'published',
        label: 'Terpublikasi di Repository',
        count: Number(summary.published) || 0,
        statusParam: 'published',
        barColor: 'bg-[#047857]',
        pct: Math.round(((Number(summary.published) || 0) / total) * 100),
      },
      {
        key: 'archived',
        label: 'Diarsipkan',
        count: Number(summary.archived) || 0,
        statusParam: 'archived',
        barColor: 'bg-[#475569]',
        pct: Math.round(((Number(summary.archived) || 0) / total) * 100),
      },
      {
        key: 'rejected',
        label: 'Ditolak',
        count: Number(summary.rejected) || 0,
        statusParam: 'rejected',
        barColor: 'bg-[#B91C1C]',
        pct: Math.round(((Number(summary.rejected) || 0) / total) * 100),
      },
    ];
  }, [summary]);

  if (!auth.loadingCapabilities && !auth.isAdminBkpsdm) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-lg mx-auto rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
          <ShieldAlert className="w-8 h-8 text-red-700 mx-auto" aria-hidden="true" />
          <h1 className="text-lg font-bold text-red-900">Akses Terbatas Admin BKPSDM</h1>
          <p className="text-sm text-red-800">Halaman pengelolaan KMS hanya dapat diakses oleh peran Admin BKPSDM.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-full pb-12">
      <KmsAdminHeader
        title="Pengelolaan KMS BKPSDM"
        description="Pantau antrean pengajuan, distribusi status publikasi, reviewer SME, dan audit trail aktivitas secara langsung."
        currentPath="/kms/admin"
        onNavigate={onNavigate}
        actions={
          <>
            <button
              type="button"
              disabled={refreshing || dashLoading}
              onClick={handleRefreshAll}
              className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'motion-safe:animate-spin' : ''}`} aria-hidden="true" />
              <span>{refreshing ? 'Menyegarkan...' : 'Segarkan Data'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/kms/admin/submissions')}
              className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-xs sm:text-sm font-semibold hover:bg-[#00554F] transition-colors"
            >
              <span>Kelola Antrean Pengajuan</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        }
      />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-7">
        {dashLoading && <KmsLoadingSkeleton message="Memuat statistik dan ringkasan KMS..." count={3} />}
        {!dashLoading && dashError && <KmsErrorState message={dashError} onRetry={loadDashboard} />}

        {!dashLoading && !dashError && dashboard && (
          <div className="space-y-7">
            {/* Actionable KPI Strip */}
            <section aria-label="Ringkasan metrik operasional KMS" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 kms-reveal">
              <button
                type="button"
                onClick={() => onNavigate('/kms/admin/submissions?status=submitted')}
                className={`kms-card-interactive group text-left rounded-xl border bg-white p-5 space-y-3 hover:border-[#0369A1] hover:shadow-md transition-all ${
                  (summary.pending_triage ?? 0) > 0
                    ? 'border-[#BAE6FD] border-t-2 border-t-[#0369A1]'
                    : 'border-[#E5E7EB]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-lg bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] inline-flex items-center justify-center">
                    <Clock className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#4B5563] group-hover:text-[#0369A1] transition-colors" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-[#1D315F] tabular-nums leading-none">
                    {summary.pending_triage ?? 0}
                  </p>
                  <p className="text-xs font-bold text-[#1D315F] mt-2">Menunggu Pemeriksaan Admin</p>
                  <p className="text-xs text-[#4B5563] mt-0.5">
                    {(summary.pending_triage ?? 0) > 0
                      ? 'Perlu triage dan penunjukan SME'
                      : 'Tidak ada antrean pemeriksaan saat ini'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/kms/admin/submissions?status=under_review')}
                className="kms-card-interactive group text-left rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3 hover:border-[#1D315F] hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-lg bg-[#F4F7FB] border border-[#E5E7EB] text-[#1D315F] inline-flex items-center justify-center">
                    <Users className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#4B5563] group-hover:text-[#1D315F] transition-colors" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-[#1D315F] tabular-nums leading-none">
                    {summary.under_review ?? 0}
                  </p>
                  <p className="text-xs font-bold text-[#1D315F] mt-2">Sedang Direview SME</p>
                  <p className="text-xs text-[#4B5563] mt-0.5 tabular-nums">
                    {summary.active_reviewers ?? 0} reviewer SME aktif tersedia
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/kms/admin/submissions?status=published')}
                className="kms-card-interactive group text-left rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3 hover:border-[#006A63] hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#006A63] inline-flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#4B5563] group-hover:text-[#006A63] transition-colors" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-[#1D315F] tabular-nums leading-none">
                    {summary.published ?? 0}
                  </p>
                  <p className="text-xs font-bold text-[#1D315F] mt-2">Terpublikasi</p>
                  <p className="text-xs text-[#4B5563] mt-0.5 tabular-nums">
                    {summary.approved_waiting_publish ?? 0} disetujui siap terbit
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/kms/repository?sort=popular')}
                className="kms-card-interactive group text-left rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3 hover:border-[#1D315F] hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-lg bg-[#FEF3C7] border border-amber-200 text-[#92400E] inline-flex items-center justify-center">
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#4B5563] group-hover:text-[#1D315F] transition-colors" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-[#1D315F] tabular-nums leading-none">
                    {summary.total_views ?? 0}
                  </p>
                  <p className="text-xs font-bold text-[#1D315F] mt-2">Total Dilihat</p>
                  <p className="text-xs text-[#4B5563] mt-0.5 tabular-nums">
                    {summary.total_downloads ?? 0} total unduhan berkas
                  </p>
                </div>
              </button>
            </section>

            {/* Asymmetric 2:1 Mid-Section: Top Knowledge Table + Status Pipeline Ledger */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start kms-reveal kms-reveal-delay-1">
              <section
                aria-labelledby="kms-top-knowledge-heading"
                className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden"
              >
                <div className="px-5 sm:px-6 py-4 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 id="kms-top-knowledge-heading" className="text-base sm:text-lg font-extrabold text-[#1D315F]">
                      Pengetahuan Paling Banyak Diakses
                    </h2>
                    <p className="text-xs text-[#4B5563] mt-0.5">
                      Lima materi terpublikasi dengan kunjungan tertinggi di Repository KMS.
                    </p>
                  </div>
                  <a
                    href="/kms/repository?sort=popular"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/kms/repository?sort=popular');
                    }}
                    className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-lg text-xs font-semibold text-[#0369A1] hover:bg-[#F0F9FF] transition-colors"
                  >
                    <span>Buka Repository</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                {(dashboard.top_knowledge || []).length === 0 ? (
                  <div className="p-6 sm:p-8 text-center space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-[#F4F7FB] border border-[#E5E7EB] text-[#1D315F] inline-flex items-center justify-center mx-auto">
                      <BookOpen className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-bold text-[#1D315F]">Belum ada konten terpublikasi</p>
                    <p className="text-xs text-[#4B5563] max-w-md mx-auto leading-relaxed">
                      Daftar peringkat kunjungan akan muncul setelah pengajuan disetujui dan dipublikasikan ke katalog aktif.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('/kms/admin/submissions')}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#1D315F] hover:border-[#1D315F] transition-colors"
                    >
                      <span>Periksa Antrean Pengajuan</span>
                    </button>
                  </div>
                ) : (
                  <div
                    tabIndex={0}
                    role="region"
                    aria-labelledby="kms-top-knowledge-heading"
                    className="kms-responsive-table-wrap p-4 sm:p-0"
                  >
                    <table className="kms-responsive-table text-left text-sm">
                      <caption className="sr-only">Daftar lima pengetahuan terpublikasi paling banyak diakses</caption>
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                          <th scope="col" className="py-3 pl-6 pr-4">Judul</th>
                          <th scope="col" className="py-3 px-3">Kategori</th>
                          <th scope="col" className="py-3 px-3">Kontributor</th>
                          <th scope="col" className="py-3 px-3 text-right">Dilihat</th>
                          <th scope="col" className="py-3 pl-3 pr-6 text-right">Diunduh</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]">
                        {dashboard.top_knowledge.map((item, idx) => {
                          const detailPath = item.slug ? `/kms/knowledge/${encodeURIComponent(item.slug)}` : null;
                          return (
                            <tr key={item.knowledge_id} className="hover:bg-[#F8FAFC] transition-colors">
                              <th scope="row" className="py-3.5 sm:pl-6 sm:pr-4 font-semibold text-[#1D315F]">
                                <div className="flex items-start gap-2.5">
                                  <span className="kms-mono text-xs font-bold text-[#4B5563] pt-0.5 tabular-nums shrink-0">
                                    {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  {detailPath ? (
                                    <a
                                      href={detailPath}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        onNavigate(detailPath);
                                      }}
                                      className="text-[#1D315F] hover:text-[#0369A1] hover:underline leading-snug"
                                    >
                                      {item.title}
                                    </a>
                                  ) : (
                                    <span className="leading-snug">{item.title}</span>
                                  )}
                                </div>
                              </th>
                              <td data-label="Kategori" className="py-3.5 sm:px-3 text-xs text-[#4B5563]">
                                {item.category?.name || '-'}
                              </td>
                              <td data-label="Kontributor" className="py-3.5 sm:px-3 text-xs text-[#4B5563]">
                                {item.contributor?.nama_lengkap || '-'}
                              </td>
                              <td data-label="Dilihat" className="py-3.5 sm:px-3 sm:text-right text-xs font-semibold text-[#1D315F] tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <Eye className="w-3.5 h-3.5 text-[#4B5563]" aria-hidden="true" />
                                  {item.views_count ?? 0}
                                </span>
                              </td>
                              <td data-label="Diunduh" className="py-3.5 sm:pl-3 sm:pr-6 sm:text-right text-xs font-semibold text-[#1D315F] tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <Download className="w-3.5 h-3.5 text-[#4B5563]" aria-hidden="true" />
                                  {item.downloads_count ?? 0}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Pipeline Status Distribution Ledger */}
              <aside
                aria-labelledby="kms-pipeline-heading"
                className="lg:col-span-5 rounded-2xl border border-[#E5E7EB] border-t-2 border-t-[#1D315F] bg-white p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 id="kms-pipeline-heading" className="text-base sm:text-lg font-extrabold text-[#1D315F]">
                      Distribusi Alur Status
                    </h2>
                    <p className="text-xs text-[#4B5563] mt-0.5">
                      Total {summary.total_all ?? 0} aset pengetahuan tercatat. Klik status untuk membuka antrean terkait.
                    </p>
                  </div>
                </div>

                <ul className="space-y-2.5">
                  {pipelineItems.map((row) => (
                    <li key={row.key}>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/kms/admin/submissions?status=${encodeURIComponent(row.statusParam)}`)}
                        className="w-full text-left rounded-xl border border-transparent hover:border-[#E5E7EB] hover:bg-[#F8FAFC] px-3 py-2 transition-colors group"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#1D315F] group-hover:text-[#0369A1] transition-colors">
                            {row.label}
                          </span>
                          <span className="kms-mono font-bold text-[#1D315F] tabular-nums">
                            {row.count}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full rounded-full bg-[#E5E7EB] overflow-hidden" aria-hidden="true">
                          <div
                            className={`h-full rounded-full ${row.barColor} transition-all duration-300`}
                            style={{ width: `${row.count > 0 ? Math.max(6, row.pct) : 0}%` }}
                          />
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-[#E5E7EB] grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('/kms/admin/categories')}
                    className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-left hover:border-[#1D315F] transition-colors"
                  >
                    <p className="text-[11px] font-bold text-[#4B5563] flex items-center gap-1.5">
                      <FolderKanban className="w-3.5 h-3.5 text-[#1D315F]" aria-hidden="true" />
                      <span>Kategori Aktif</span>
                    </p>
                    <p className="text-xl font-extrabold text-[#1D315F] mt-1 tabular-nums">
                      {summary.active_categories ?? 0}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/kms/admin/categories')}
                    className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-left hover:border-[#1D315F] transition-colors"
                  >
                    <p className="text-[11px] font-bold text-[#4B5563] flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#006A63]" aria-hidden="true" />
                      <span>Reviewer SME Aktif</span>
                    </p>
                    <p className="text-xl font-extrabold text-[#1D315F] mt-1 tabular-nums">
                      {summary.active_reviewers ?? 0}
                    </p>
                  </button>
                </div>
              </aside>
            </div>

            {/* Interactive Audit Trail Section */}
            <section
              aria-labelledby="kms-audit-trail-heading"
              className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden kms-reveal kms-reveal-delay-2"
            >
              <div className="px-5 sm:px-6 py-4 border-b border-[#E5E7EB] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-lg bg-[#F4F7FB] border border-[#E5E7EB] text-[#1D315F] inline-flex items-center justify-center shrink-0">
                      <Activity className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 id="kms-audit-trail-heading" className="text-base sm:text-lg font-extrabold text-[#1D315F]">
                        Audit Trail Aktivitas KMS
                      </h2>
                      <p className="text-xs text-[#4B5563]">
                        Menampilkan {logsMeta.total ?? logs.length} catatan aktivitas tercatat di sistem KMS.
                      </p>
                    </div>
                  </div>

                  {logsLoading && (
                    <span role="status" className="inline-flex items-center gap-2 text-xs font-semibold text-[#0369A1]">
                      <span className="kms-spinner-sm" aria-hidden="true" />
                      <span>Memuat log...</span>
                    </span>
                  )}
                </div>

                <div role="search" aria-label="Filter log aktivitas KMS">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                    <div className="lg:col-span-5">
                      <label htmlFor="kms-log-filter" className="block text-xs font-bold text-[#1D315F] mb-1">
                        Jenis Aksi
                      </label>
                      <select
                        id="kms-log-filter"
                        value={actionFilter}
                        onChange={(e) => {
                          setActionFilter(e.target.value);
                          setLogPage(1);
                        }}
                        className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-xs sm:text-sm font-semibold text-[#1D315F]"
                      >
                        {AUDIT_ACTION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="lg:col-span-3">
                      <label htmlFor="kms-log-date-from" className="block text-xs font-bold text-[#1D315F] mb-1">
                        Dari Tanggal
                      </label>
                      <input
                        id="kms-log-date-from"
                        type="date"
                        value={dateFrom}
                        max={dateTo || undefined}
                        onChange={(e) => {
                          setDateFrom(e.target.value);
                          setLogPage(1);
                        }}
                        aria-invalid={dateRangeInvalid ? 'true' : 'false'}
                        className={`kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-xs sm:text-sm text-[#111827] ${
                          dateRangeInvalid ? 'kms-user-invalid' : ''
                        }`}
                      />
                    </div>

                    <div className="lg:col-span-3">
                      <label htmlFor="kms-log-date-to" className="block text-xs font-bold text-[#1D315F] mb-1">
                        Sampai Tanggal
                      </label>
                      <input
                        id="kms-log-date-to"
                        type="date"
                        value={dateTo}
                        min={dateFrom || undefined}
                        onChange={(e) => {
                          setDateTo(e.target.value);
                          setLogPage(1);
                        }}
                        aria-invalid={dateRangeInvalid ? 'true' : 'false'}
                        className={`kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-xs sm:text-sm text-[#111827] ${
                          dateRangeInvalid ? 'kms-user-invalid' : ''
                        }`}
                      />
                    </div>

                    <div className="lg:col-span-1 flex items-center">
                      <button
                        type="button"
                        disabled={!hasActiveLogFilter}
                        onClick={handleResetLogFilters}
                        aria-label="Reset filter audit trail"
                        title="Reset filter audit trail"
                        className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-[#1D315F] hover:border-[#1D315F] inline-flex items-center justify-center gap-1.5 text-xs font-semibold disabled:opacity-50"
                      >
                        <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="lg:hidden">Reset</span>
                      </button>
                    </div>
                  </div>

                  {dateRangeInvalid && (
                    <p role="alert" className="mt-2 text-xs font-semibold text-[#991B1B]">
                      Tanggal mulai tidak boleh lebih akhir daripada tanggal selesai.
                    </p>
                  )}
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                {logsError && <KmsErrorState title="Gagal memuat log aktivitas" message={logsError} onRetry={loadLogs} />}

                {!logsError && !logsLoading && logs.length === 0 && (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center space-y-2.5">
                    <p className="text-sm font-bold text-[#1D315F]">
                      {hasActiveLogFilter
                        ? 'Tidak ada aktivitas yang cocok dengan filter ini'
                        : 'Belum ada catatan aktivitas KMS'}
                    </p>
                    <p className="text-xs text-[#4B5563] max-w-md mx-auto">
                      {hasActiveLogFilter
                        ? 'Ubah jenis aksi atau rentang tanggal untuk melihat catatan aktivitas lainnya.'
                        : 'Setiap pengajuan, penunjukan SME, persetujuan, publikasi, dan perubahan panduan akan terekam otomatis di sini.'}
                    </p>
                    {hasActiveLogFilter && (
                      <button
                        type="button"
                        onClick={handleResetLogFilters}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-xs font-semibold hover:bg-[#152549]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reset Filter Audit</span>
                      </button>
                    )}
                  </div>
                )}

                {!logsError && logs.length > 0 && (
                  <>
                    <ol className="space-y-2.5">
                      {logs.map((log) => {
                        const tone =
                          ACTION_TONE_MAP[log.action] || 'bg-[#F4F7FB] text-[#1D315F] border-[#E5E7EB]';
                        return (
                          <li
                            key={log.log_id}
                            className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3.5 text-xs flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:border-[#CBD5E1] transition-colors"
                          >
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`kms-mono inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-bold ${tone}`}>
                                  {log.action}
                                </span>
                                {log.from_status && log.to_status && (
                                  <span className="kms-mono text-[11px] font-semibold text-[#4B5563]">
                                    {log.from_status} &rarr; {log.to_status}
                                  </span>
                                )}
                              </div>
                              <p className="text-sm font-medium text-[#111827] leading-snug">
                                {log.description}
                              </p>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4B5563]">
                                <span>
                                  Pelaku: <strong className="text-[#1D315F]">{log.actor?.nama_lengkap || 'Sistem'}</strong> ({formatRoleLabel(log.actor_role)})
                                </span>
                                {log.knowledge?.title && (
                                  <span>
                                    Materi:{' '}
                                    {log.knowledge.slug ? (
                                      <a
                                        href={`/kms/knowledge/${encodeURIComponent(log.knowledge.slug)}`}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          onNavigate(`/kms/knowledge/${encodeURIComponent(log.knowledge.slug)}`);
                                        }}
                                        className="font-semibold text-[#0369A1] hover:underline"
                                      >
                                        {log.knowledge.title}
                                      </a>
                                    ) : (
                                      <strong className="text-[#1D315F]">{log.knowledge.title}</strong>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                            <time className="text-xs font-medium text-[#4B5563] shrink-0 sm:text-right">
                              {formatKmsDate(log.created_at)}
                            </time>
                          </li>
                        );
                      })}
                    </ol>

                    {logsMeta.last_page > 1 && (
                      <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 text-xs text-[#4B5563]">
                        <p className="tabular-nums">
                          Menampilkan {logsMeta.from ?? 0} sampai {logsMeta.to ?? logs.length} dari {logsMeta.total ?? logs.length} catatan (Halaman {logsMeta.current_page} dari {logsMeta.last_page})
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={logsLoading || logsMeta.current_page <= 1}
                            onClick={() => setLogPage((p) => Math.max(1, p - 1))}
                            className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] bg-white font-semibold text-[#1D315F] hover:border-[#1D315F] disabled:opacity-50"
                          >
                            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                            <span>Sebelumnya</span>
                          </button>
                          <button
                            type="button"
                            disabled={logsLoading || logsMeta.current_page >= logsMeta.last_page}
                            onClick={() => setLogPage((p) => Math.min(logsMeta.last_page, p + 1))}
                            className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] bg-white font-semibold text-[#1D315F] hover:border-[#1D315F] disabled:opacity-50"
                          >
                            <span>Berikutnya</span>
                            <ChevronRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
