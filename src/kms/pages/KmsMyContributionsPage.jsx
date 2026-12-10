import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileCheck2,
  History,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import kmsApi from '../services/kmsApi';
import KmsAdminDialog from '../components/KmsAdminDialog';
import KmsStatementLetterPreviewModal from '../components/KmsStatementLetterPreviewModal';
import { formatKmsDate } from '../components/KnowledgeCard';
import { ContentTypeBadge, StatusBadge, VisibilityBadge } from '../components/StatusBadge';
import WorkflowTimeline from '../components/WorkflowTimeline';
import { KmsEmptyState, KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const STATUS_FILTERS = [
  { value: '', label: 'Semua Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Diajukan' },
  { value: 'under_review', label: 'Sedang Direview' },
  { value: 'revision_requested', label: 'Perlu Revisi' },
  { value: 'resubmitted', label: 'Diajukan Ulang' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'published', label: 'Dipublikasikan' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'archived', label: 'Diarsipkan' },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Susun Draft & Materi',
    detail: 'Siapkan dokumen PDF, tautan video YouTube publik, artikel, atau tautan resmi beserta ringkasan.',
  },
  {
    num: '02',
    title: 'Lampirkan Surat Pernyataan',
    detail: 'Unggah berkas Surat Pernyataan keabsahan materi berformat PDF sebelum mengajukan.',
  },
  {
    num: '03',
    title: 'Triage & Review SME',
    detail: 'Admin BKPSDM memeriksa kelengkapan dan dapat menugaskan Reviewer SME untuk validasi substansi.',
  },
  {
    num: '04',
    title: 'Publikasi ke Repository',
    detail: 'Materi yang disetujui tayang di katalog KMS untuk dimanfaatkan lintas perangkat daerah.',
  },
];

function ContributionStepTrack({ status }) {
  const steps = ['Draft', 'Diajukan', 'Review SME', 'Terpublikasi'];
  const indexMap = {
    draft: 0,
    submitted: 1,
    resubmitted: 1,
    under_review: 2,
    revision_requested: 2,
    approved: 2,
    rejected: 2,
    published: 3,
    archived: 3,
  };
  const currentIdx = indexMap[status] ?? 0;
  const isAttention = status === 'revision_requested' || status === 'rejected';

  return (
    <ol aria-label="Progres status kontribusi" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
      {steps.map((label, idx) => {
        const done = idx < currentIdx || (status === 'published' && idx === 3);
        const active = idx === currentIdx && status !== 'published';
        return (
          <li key={label} className="inline-flex items-center gap-1.5">
            <span
              className={`w-4 h-4 rounded-full text-[10px] font-bold inline-flex items-center justify-center tabular-nums ${
                done
                  ? 'bg-[#006A63] text-white'
                  : active
                    ? isAttention
                      ? 'bg-[#FEF3C7] text-[#92400E] border border-amber-400'
                      : 'bg-[#0369A1] text-white'
                    : 'bg-[#E5E7EB] text-[#4B5563]'
              }`}
              aria-hidden="true"
            >
              {done ? '✓' : idx + 1}
            </span>
            <span className={done || active ? 'font-semibold text-[#1D315F]' : 'text-[#4B5563]'}>
              {label}
            </span>
            {idx < steps.length - 1 && (
              <span className="text-[#CBD5E1] select-none" aria-hidden="true">/</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function KmsMyContributionsPage({ onNavigate }) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, from: 0, to: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [actionFeedback, setActionFeedback] = useState({ type: '', message: '' });
  const [busyKnowledgeId, setBusyKnowledgeId] = useState('');

  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, deleting: false });
  const [historyModal, setHistoryModal] = useState({
    open: false,
    loading: false,
    error: '',
    item: null,
    data: null,
  });
  const [statementPreview, setStatementPreview] = useState({
    open: false,
    attachment: null,
    knowledgeTitle: '',
  });

  const listReqIdRef = useRef(0);
  const historyReqIdRef = useRef(0);
  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadList = useCallback(async (isInitial = false) => {
    const reqId = ++listReqIdRef.current;
    if (isInitial) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    setError('');
    try {
      const params = { page, per_page: 12 };
      if (statusFilter) params.status = statusFilter;
      if (debouncedSearch) params.q = debouncedSearch;

      const res = await kmsApi.getMyContributions(params);
      if (reqId !== listReqIdRef.current) return;
      const loadedItems = res?.data?.data || [];
      const loadedMeta = res?.data?.meta || {
        current_page: page,
        last_page: 1,
        total: loadedItems.length,
        from: loadedItems.length > 0 ? 1 : 0,
        to: loadedItems.length,
      };
      setItems(loadedItems);
      setMeta(loadedMeta);
    } catch (err) {
      if (reqId !== listReqIdRef.current) return;
      setError(err?.response?.data?.message || 'Gagal memuat riwayat kontribusi Anda.');
    } finally {
      if (reqId === listReqIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [statusFilter, debouncedSearch, page]);

  useEffect(() => {
    const isFirst = !hasLoadedOnceRef.current;
    hasLoadedOnceRef.current = true;
    loadList(isFirst);
  }, [loadList]);

  const handleConfirmDeleteDraft = async () => {
    const target = deleteDialog.item;
    if (!target) return;
    setDeleteDialog((prev) => ({ ...prev, deleting: true }));
    setActionFeedback({ type: '', message: '' });
    try {
      await kmsApi.deleteDraft(target.knowledge_id);
      setDeleteDialog({ open: false, item: null, deleting: false });
      setItems((prev) => prev.filter((x) => x.knowledge_id !== target.knowledge_id));
      setMeta((prev) => ({
        ...prev,
        total: Math.max(0, (Number(prev.total) || 1) - 1),
      }));
      setActionFeedback({
        type: 'success',
        message: `Pengetahuan "${target.title}" berhasil dihapus.`,
      });
    } catch (err) {
      setDeleteDialog({ open: false, item: null, deleting: false });
      setActionFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Gagal menghapus pengetahuan.',
      });
    }
  };

  const handleReopenRejected = async (item) => {
    setBusyKnowledgeId(item.knowledge_id);
    setActionFeedback({ type: '', message: '' });
    try {
      await kmsApi.reopenRejected(item.knowledge_id);
      onNavigate(`/kms/contributions/${item.knowledge_id}/edit`);
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Gagal membuka ulang pengajuan.',
      });
    } finally {
      setBusyKnowledgeId('');
    }
  };

  const openHistory = async (item) => {
    const reqId = ++historyReqIdRef.current;
    setHistoryModal({ open: true, loading: true, error: '', item, data: null });
    try {
      const res = await kmsApi.getContributionHistory(item.knowledge_id);
      if (reqId !== historyReqIdRef.current) return;
      setHistoryModal({
        open: true,
        loading: false,
        error: '',
        item,
        data: res?.data?.data || null,
      });
    } catch (err) {
      if (reqId !== historyReqIdRef.current) return;
      setHistoryModal((prev) => ({
        ...prev,
        loading: false,
        error: err?.response?.data?.message || 'Gagal memuat riwayat versi dan evaluasi.',
      }));
    }
  };

  const closeHistory = () => {
    historyReqIdRef.current += 1;
    setHistoryModal((prev) => ({ ...prev, open: false }));
  };

  const handleResetFilters = () => {
    setStatusFilter('');
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
  };

  const hasActiveFilter = Boolean(statusFilter || searchInput.trim());

  const revisionItems = useMemo(
    () => items.filter((item) => item.status === 'revision_requested'),
    [items]
  );

  return (
    <div className="bg-[#F8FAFC] min-h-full pb-12">
      {/* Institutional Workspace Masthead */}
      <div
        className="border-b border-[#1D315F]/20 text-white kms-reveal"
        style={{
          background: 'linear-gradient(115deg, #0F2043 0%, #1D315F 70%, #1B3B6F 100%)',
        }}
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-2xl sm:text-[1.75rem] font-extrabold text-white tracking-tight leading-tight">
              Kontribusi Saya
            </h1>
            <p className="text-sm text-[#E2E8F0] leading-relaxed max-w-2xl">
              Kelola draft, pantau status pemeriksaan Admin BKPSDM dan Reviewer SME, perbaiki revisi, serta telusuri riwayat pengajuan Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/kms/guidelines')}
              className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Panduan Konten</span>
            </button>

            <button
              type="button"
              disabled={refreshing || loading}
              onClick={() => loadList(false)}
              className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-lg border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors disabled:opacity-60"
              aria-label="Segarkan daftar kontribusi"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'motion-safe:animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Segarkan</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/kms/contribute')}
              className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] transition-colors"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Buat Pengetahuan Baru</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
        {/* Action Feedback Banner (isolated from list load error) */}
        {actionFeedback.message && (
          <div
            role={actionFeedback.type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold flex items-center justify-between gap-3 ${
              actionFeedback.type === 'error'
                ? 'border-red-200 bg-[#FEF2F2] text-[#991B1B]'
                : 'border-emerald-200 bg-[#ECFDF5] text-[#065F46]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {actionFeedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{actionFeedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionFeedback({ type: '', message: '' })}
              aria-label="Tutup pesan status"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Actionable Revision Alert Banner when revisions exist */}
        {!loading && !error && statusFilter === '' && revisionItems.length > 0 && (
          <div
            role="status"
            className="rounded-2xl border border-amber-300 bg-[#FEF3C7]/75 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              <AlertTriangle className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#92400E]">
                  {revisionItems.length} kontribusi memerlukan perbaikan revisi
                </p>
                <p className="text-xs text-[#92400E]/90 mt-0.5">
                  Periksa catatan dari Admin BKPSDM atau Reviewer SME lalu kirim ulang perbaikan Anda.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('revision_requested');
                setPage(1);
              }}
              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg bg-[#92400E] text-white text-xs font-semibold hover:bg-[#78350F] transition-colors shrink-0"
            >
              Filter Perlu Revisi
            </button>
          </div>
        )}

        {/* Interactive Filter & Search Workbench */}
        <section
          aria-label="Pencarian dan penyaringan kontribusi"
          className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 space-y-4 kms-reveal"
        >
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter cepat status kontribusi">
            {STATUS_FILTERS.map((opt) => {
              const isSelected = statusFilter === opt.value;
              return (
                <button
                  key={opt.value || 'all'}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setStatusFilter(opt.value);
                    setPage(1);
                  }}
                  className={`min-h-[40px] px-3.5 rounded-lg border text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#1D315F] text-white border-[#1D315F]'
                      : 'bg-[#F8FAFC] text-[#1D315F] border-[#E5E7EB] hover:border-[#0369A1] hover:bg-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div role="search">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setDebouncedSearch(searchInput.trim());
                setPage(1);
              }}
              className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
            >
              <div className="flex-1">
                <label htmlFor="kms-my-search" className="block text-xs font-bold text-[#1D315F] mb-1">
                  Cari Judul atau Kode Dokumen
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="kms-my-search"
                    type="search"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Cari judul atau kode dokumen KMS..."
                    className="kms-field-control w-full min-h-[44px] pl-10 pr-9 rounded-lg border bg-white text-sm text-[#111827]"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput('');
                        setDebouncedSearch('');
                        setPage(1);
                      }}
                      aria-label="Hapus kata kunci pencarian"
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-md text-[#4B5563] hover:text-[#111827] hover:bg-[#F1F5F9]"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="sm:w-56">
                <label htmlFor="kms-my-status" className="block text-xs font-bold text-[#1D315F] mb-1">
                  Status Pengajuan
                </label>
                <select
                  id="kms-my-status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm font-semibold text-[#1D315F]"
                >
                  {STATUS_FILTERS.map((opt) => (
                    <option key={opt.value || 'all-opt'} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#1D315F] hover:border-[#1D315F] transition-colors shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Filter</span>
                </button>
              )}
            </form>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9] text-xs text-[#4B5563]">
            <p className="tabular-nums">
              Menampilkan <strong className="text-[#1D315F]">{meta.total ?? items.length}</strong> kontribusi
              {hasActiveFilter ? ' sesuai filter aktif' : ''}
            </p>
            {refreshing && (
              <span role="status" className="inline-flex items-center gap-1.5 font-semibold text-[#0369A1]">
                <span className="kms-spinner-sm" aria-hidden="true" />
                <span>Memperbarui daftar...</span>
              </span>
            )}
          </div>
        </section>

        {loading && <KmsLoadingSkeleton message="Memuat daftar kontribusi Anda..." count={3} />}
        {!loading && error && <KmsErrorState message={error} onRetry={() => loadList(true)} />}

        {!loading && !error && items.length === 0 && (
          <div className="space-y-6 kms-reveal kms-reveal-delay-1">
            <KmsEmptyState
              title={
                hasActiveFilter
                  ? 'Tidak ada kontribusi yang cocok dengan filter ini'
                  : 'Belum ada kontribusi pengetahuan'
              }
              description={
                hasActiveFilter
                  ? 'Coba ubah kata kunci pencarian atau pilih status lain untuk melihat daftar kontribusi Anda.'
                  : 'Mulai bagikan praktik baik, SOP, materi video, atau artikel teknis untuk memperkaya pengetahuan ASN Kabupaten Buleleng.'
              }
              actionLabel={hasActiveFilter ? 'Reset Filter' : 'Buat Kontribusi'}
              onAction={hasActiveFilter ? handleResetFilters : () => onNavigate('/kms/contribute')}
            />

            {!hasActiveFilter && (
              <section
                aria-labelledby="kms-contrib-workflow-heading"
                className="rounded-2xl border border-[#E5E7EB] border-t-2 border-t-[#1D315F] bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 id="kms-contrib-workflow-heading" className="text-base font-extrabold text-[#1D315F]">
                      Alur Singkat Pengajuan Pengetahuan KMS
                    </h2>
                    <p className="text-xs text-[#4B5563] mt-0.5">
                      Empat tahapan standar dari penyusunan draft hingga publikasi di Repository ASN CORPU.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/kms/guidelines')}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#0369A1] hover:border-[#0369A1] transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Baca Panduan Lengkap</span>
                  </button>
                </div>

                <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {WORKFLOW_STEPS.map((step) => (
                    <li
                      key={step.num}
                      className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-1.5"
                    >
                      <span className="kms-mono text-xs font-extrabold text-[#0369A1] tabular-nums">
                        {step.num}
                      </span>
                      <h3 className="text-sm font-bold text-[#1D315F]">{step.title}</h3>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{step.detail}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="space-y-4 kms-reveal kms-reveal-delay-1">
            {items.map((item) => {
              const latestSub = (item.submissions || [])[0];
              const statementLetter = item.statement_letter || null;
              const isBusy = busyKnowledgeId === item.knowledge_id;
              const showLetterStatus = ['draft', 'revision_requested', 'submitted', 'resubmitted'].includes(item.status);
              const cardBorderClass =
                item.status === 'revision_requested'
                  ? 'border-amber-300'
                  : item.status === 'rejected'
                    ? 'border-red-200'
                    : 'border-[#E5E7EB]';

              return (
                <article
                  key={item.knowledge_id}
                  className={`kms-card-interactive rounded-2xl border ${cardBorderClass} bg-white overflow-hidden hover:border-[#CBD5E1] hover:shadow-sm transition-all`}
                >
                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={item.status} />
                        <ContentTypeBadge contentType={item.content_type} />
                        <VisibilityBadge visibility={item.visibility} />
                        {showLetterStatus && (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                              statementLetter
                                ? 'bg-[#ECFDF5] text-[#065F46] border-emerald-200'
                                : 'bg-[#FEF3C7] text-[#92400E] border-amber-300'
                            }`}
                          >
                            <FileCheck2 className="w-3 h-3" aria-hidden="true" />
                            <span>{statementLetter ? 'Surat Pernyataan Terlampir' : 'Belum Ada Surat'}</span>
                          </span>
                        )}
                      </div>
                      <span className="kms-mono text-xs font-medium text-[#64748B]">
                        {item.document_code} · v{item.current_version}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-[#1D315F] leading-snug">{item.title}</h2>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4B5563]">
                      <span>
                        Kategori: <strong className="text-[#1D315F]">{item.category?.name || '-'}</strong>
                      </span>
                      <span>Diperbarui {formatKmsDate(item.updated_at)}</span>
                      {item.status === 'published' && (
                        <>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#1D315F] tabular-nums">
                            <Eye className="w-3.5 h-3.5 text-[#4B5563]" aria-hidden="true" />
                            <span>{item.views_count ?? 0} dilihat</span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#1D315F] tabular-nums">
                            <Download className="w-3.5 h-3.5 text-[#4B5563]" aria-hidden="true" />
                            <span>{item.downloads_count ?? 0} unduhan</span>
                          </span>
                        </>
                      )}
                    </div>

                    <ContributionStepTrack status={item.status} />

                    {item.status === 'revision_requested' && latestSub?.admin_notes && (
                      <div className="text-xs text-[#92400E] bg-[#FEF3C7] rounded-xl px-3.5 py-2.5 border border-amber-200 leading-relaxed">
                        <strong>Catatan Revisi:</strong> {latestSub.admin_notes}
                      </div>
                    )}

                    {item.status === 'rejected' && item.rejection_reason && (
                      <div className="text-xs text-[#991B1B] bg-[#FEF2F2] rounded-xl px-3.5 py-2.5 border border-red-200 leading-relaxed">
                        <strong>Alasan Penolakan:</strong> {item.rejection_reason}
                      </div>
                    )}
                  </div>

                  <div className="px-5 sm:px-6 py-3 bg-[#F8FAFC] border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openHistory(item)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-semibold text-[#475569] hover:bg-white hover:text-[#1D315F] transition-colors"
                      >
                        <History className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Riwayat</span>
                      </button>

                      {statementLetter && (
                        <button
                          type="button"
                          onClick={() =>
                            setStatementPreview({
                              open: true,
                              attachment: statementLetter,
                              knowledgeTitle: item.title,
                            })
                          }
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-semibold text-[#475569] hover:bg-white hover:text-[#1D315F] transition-colors"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pratinjau Surat</span>
                        </button>
                      )}

                      {item.status === 'rejected' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleReopenRejected(item)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-semibold text-[#1D315F] hover:bg-white disabled:opacity-60 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isBusy ? 'Membuka...' : 'Buka Ulang sebagai Draft'}</span>
                        </button>
                      )}

                      <span className="hidden sm:inline-block h-4 w-px bg-[#E2E8F0] mx-1" aria-hidden="true" />

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setDeleteDialog({ open: true, item, deleting: false })}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-60 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 ml-auto">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/kms/contributions/${item.knowledge_id}/edit`)}
                        className={
                          item.status === 'published'
                            ? 'inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[#CBD5E1] bg-white text-[#1D315F] text-xs font-semibold hover:border-[#1D315F] transition-colors'
                            : 'inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-[#006A63] text-white text-xs font-semibold hover:bg-[#00554F] transition-colors'
                        }
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {item.status === 'revision_requested'
                            ? 'Perbaiki Revisi'
                            : item.status === 'draft'
                              ? 'Edit Draft'
                              : 'Edit'}
                        </span>
                      </button>

                      {item.status === 'published' && (
                        <button
                          type="button"
                          onClick={() => onNavigate(`/kms/knowledge/${encodeURIComponent(item.slug)}`)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-[#1D315F] text-white text-xs font-semibold hover:bg-[#152549] transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Lihat di Repository</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {meta.last_page > 1 && (
              <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4B5563]">
                <p className="tabular-nums">
                  Menampilkan {meta.from ?? 0} sampai {meta.to ?? items.length} dari {meta.total ?? items.length} kontribusi (Halaman {meta.current_page} dari {meta.last_page})
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={refreshing || meta.current_page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] bg-white font-semibold text-[#1D315F] hover:border-[#1D315F] disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    disabled={refreshing || meta.current_page >= meta.last_page}
                    onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                    className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] bg-white font-semibold text-[#1D315F] hover:border-[#1D315F] disabled:opacity-50"
                  >
                    <span>Berikutnya</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Native Confirm Delete Knowledge Dialog */}
      <KmsAdminDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, deleting: false })}
        title={deleteDialog.item?.status === 'draft' ? 'Hapus Draft Pengetahuan' : 'Hapus Pengetahuan'}
        description={
          deleteDialog.item?.status === 'draft'
            ? 'Draft beserta lampiran PDF dan Surat Pernyataan yang terkait akan dihapus secara permanen.'
            : 'Pengetahuan ini beserta lampiran PDF dan Surat Pernyataan terkait akan dihapus dari daftar pengajuan dan katalog KMS.'
        }
        footer={
          <>
            <button
              type="button"
              autoFocus
              onClick={() => setDeleteDialog({ open: false, item: null, deleting: false })}
              className="min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F]"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={deleteDialog.deleting}
              onClick={handleConfirmDeleteDraft}
              className="min-h-[44px] px-4 rounded-lg bg-[#B91C1C] text-white text-sm font-semibold hover:bg-red-800 disabled:opacity-60"
            >
              {deleteDialog.deleting
                ? 'Menghapus...'
                : deleteDialog.item?.status === 'draft'
                  ? 'Ya, Hapus Draft'
                  : 'Ya, Hapus Pengetahuan'}
            </button>
          </>
        }
      >
        <p className="text-sm text-[#111827] leading-relaxed">
          Apakah Anda yakin ingin menghapus draft{' '}
          <strong className="text-[#1D315F]">{deleteDialog.item?.title}</strong>?
        </p>
      </KmsAdminDialog>

      {/* Native History Dialog */}
      <KmsAdminDialog
        open={historyModal.open}
        onClose={closeHistory}
        size="lg"
        title={`Riwayat Pengajuan: ${historyModal.item?.title || ''}`}
        description="Catatan siklus pengajuan, evaluasi Reviewer SME, snapshot versi, dan jejak audit."
        closeButtonLabel="Tutup riwayat"
      >
        {historyModal.loading ? (
          <KmsLoadingSkeleton message="Memuat riwayat versi dan evaluasi..." count={2} />
        ) : historyModal.error ? (
          <KmsErrorState
            title="Gagal memuat riwayat pengajuan"
            message={historyModal.error}
            onRetry={() => historyModal.item && openHistory(historyModal.item)}
          />
        ) : (
          <WorkflowTimeline
            submissions={historyModal.data?.submissions || []}
            revisions={historyModal.data?.revisions || []}
            activityLogs={historyModal.data?.activity_logs || []}
          />
        )}
      </KmsAdminDialog>

      <KmsStatementLetterPreviewModal
        open={statementPreview.open}
        onClose={() => setStatementPreview((prev) => ({ ...prev, open: false }))}
        attachment={statementPreview.attachment}
        knowledgeTitle={statementPreview.knowledgeTitle}
      />
    </div>
  );
}
