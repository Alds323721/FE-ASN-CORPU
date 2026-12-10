import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  Globe,
  RefreshCw,
  RotateCcw,
  Search,
  UserCheck,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import kmsApi from '../../services/kmsApi';
import KmsAdminHeader from '../../components/KmsAdminHeader';
import KmsAdminDialog from '../../components/KmsAdminDialog';
import KnowledgeContentPreview from '../../components/KnowledgeContentPreview';
import KmsStatementLetterPreviewModal, { formatStatementFileSize } from '../../components/KmsStatementLetterPreviewModal';
import WorkflowTimeline from '../../components/WorkflowTimeline';
import { formatKmsDate } from '../../components/KnowledgeCard';
import { ContentTypeBadge, StatusBadge, VisibilityBadge } from '../../components/StatusBadge';
import { KmsEmptyState, KmsErrorState, KmsLoadingSkeleton } from '../../components/KmsStateFeedback';

const STATUS_OPTIONS = [
  { value: '', label: 'Semua Status' },
  { value: 'submitted', label: 'Diajukan' },
  { value: 'resubmitted', label: 'Diajukan Ulang' },
  { value: 'under_review', label: 'Sedang Direview' },
  { value: 'revision_requested', label: 'Perlu Revisi' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'published', label: 'Dipublikasikan' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'archived', label: 'Diarsipkan' },
];

const VALID_STATUS_SET = new Set(STATUS_OPTIONS.map((o) => o.value).filter(Boolean));

const RUBRIC_LABELS = {
  originalitas: 'Originalitas',
  validitas: 'Validitas',
  relevansi: 'Relevansi',
  struktur: 'Struktur',
};

const RECOMMENDATION_META = {
  approve: { label: 'Direkomendasikan Setuju', classes: 'bg-[#ECFDF5] text-[#065F46] border-emerald-200' },
  revise: { label: 'Direkomendasikan Revisi', classes: 'bg-[#FEF3C7] text-[#92400E] border-amber-300' },
  reject: { label: 'Direkomendasikan Tolak', classes: 'bg-[#FEF2F2] text-[#991B1B] border-red-200' },
};

const getInitialStatusFromUrl = () => {
  if (typeof window === 'undefined') return '';
  try {
    const param = new URLSearchParams(window.location.search).get('status') || '';
    return VALID_STATUS_SET.has(param) ? param : '';
  } catch {
    return '';
  }
};

function WorkflowProgressStepper({ status }) {
  const stages = [
    { key: 'submitted', label: 'Pengajuan Masuk' },
    { key: 'under_review', label: 'Review SME' },
    { key: 'approved', label: 'Persetujuan Admin' },
    { key: 'published', label: 'Terpublikasi' },
  ];

  const stageIndexMap = {
    draft: 0,
    submitted: 0,
    resubmitted: 0,
    under_review: 1,
    revision_requested: 1,
    approved: 2,
    rejected: 2,
    published: 3,
    archived: 3,
  };

  const activeIdx = stageIndexMap[status] ?? 0;
  const isBlocked = status === 'rejected' || status === 'revision_requested' || status === 'archived';

  return (
    <nav aria-label="Tahapan alur persetujuan pengajuan" className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3.5">
      <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stages.map((stage, idx) => {
          const isCompleted = idx < activeIdx || (status === 'published' && idx === 3);
          const isCurrent = idx === activeIdx && status !== 'published';
          return (
            <li key={stage.key} className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-7 h-7 rounded-full text-xs font-extrabold inline-flex items-center justify-center shrink-0 border tabular-nums ${
                  isCompleted
                    ? 'bg-[#006A63] border-[#006A63] text-white'
                    : isCurrent
                      ? isBlocked
                        ? 'bg-[#FEF3C7] border-amber-400 text-[#92400E]'
                        : 'bg-[#0369A1] border-[#0369A1] text-white'
                      : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#4B5563]'
                }`}
              >
                {isCompleted ? '✓' : idx + 1}
              </span>
              <span
                className={`text-xs font-semibold truncate ${
                  isCompleted || isCurrent ? 'text-[#1D315F]' : 'text-[#4B5563]'
                }`}
              >
                {stage.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function KmsAdminSubmissionsPage({ submissionId = null, onNavigate }) {
  const [submissions, setSubmissions] = useState([]);
  const [listMeta, setListMeta] = useState({ current_page: 1, last_page: 1, total: 0, from: 0, to: 0 });
  const [categories, setCategories] = useState([]);

  const [statusFilter, setStatusFilter] = useState(getInitialStatusFromUrl);
  const [contentTypeFilter, setContentTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [listRefreshing, setListRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Detail state
  const [detail, setDetail] = useState(null);
  const [reviewers, setReviewers] = useState([]);
  const [selectedReviewerId, setSelectedReviewerId] = useState('');
  const [actionNote, setActionNote] = useState('');
  const [archiveReason, setArchiveReason] = useState('');
  const [noteError, setNoteError] = useState('');
  const [busy, setBusy] = useState(false);
  const [downloadingLetter, setDownloadingLetter] = useState(false);
  const [actionFeedback, setActionFeedback] = useState({ type: '', message: '' });
  const [confirmDialog, setConfirmDialog] = useState({ open: false, type: '' });
  const [statementPreview, setStatementPreview] = useState({
    open: false,
    attachment: null,
    knowledgeTitle: '',
    contributorName: '',
  });

  const listReqIdRef = useRef(0);
  const detailReqIdRef = useRef(0);
  const noteInputRef = useRef(null);

  useEffect(() => {
    if (submissionId) return undefined;
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery, submissionId]);

  useEffect(() => {
    if (submissionId) return;
    let active = true;
    const fetchCategories = async () => {
      try {
        if (typeof kmsApi.getAdminCategories !== 'function') return;
        const res = await kmsApi.getAdminCategories();
        if (active) {
          setCategories(res?.data?.data || []);
        }
      } catch {
        // Non-blocking optional filter metadata
      }
    };
    fetchCategories();
    return () => {
      active = false;
    };
  }, [submissionId]);

  const openStatementPreview = (attachment, knowledgeTitle = '', contributorName = '') => {
    if (!attachment) return;
    setStatementPreview({
      open: true,
      attachment,
      knowledgeTitle,
      contributorName,
    });
  };

  const closeStatementPreview = () => {
    setStatementPreview((prev) => ({ ...prev, open: false }));
  };

  const loadList = useCallback(async (isInitial = false) => {
    const reqId = ++listReqIdRef.current;
    if (isInitial) {
      setLoading(true);
    } else {
      setListRefreshing(true);
    }
    setError('');
    try {
      const params = { page, per_page: 12 };
      if (statusFilter) params.status = statusFilter;
      if (contentTypeFilter) params.content_type = contentTypeFilter;
      if (categoryFilter) params.category_id = categoryFilter;
      if (debouncedSearch) params.q = debouncedSearch;

      const res = await kmsApi.getAdminSubmissions(params);
      if (reqId !== listReqIdRef.current) return;
      const items = res?.data?.data || [];
      const meta = res?.data?.meta || {
        current_page: page,
        last_page: 1,
        total: items.length,
        from: items.length > 0 ? 1 : 0,
        to: items.length,
      };
      setSubmissions(items);
      setListMeta(meta);
    } catch (err) {
      if (reqId !== listReqIdRef.current) return;
      setError(err?.response?.data?.message || 'Gagal memuat daftar pengajuan KMS.');
    } finally {
      if (reqId === listReqIdRef.current) {
        setLoading(false);
        setListRefreshing(false);
      }
    }
  }, [statusFilter, contentTypeFilter, categoryFilter, debouncedSearch, page]);

  const loadDetail = useCallback(async ({ resetForm = true } = {}) => {
    if (!submissionId) return;
    const reqId = ++detailReqIdRef.current;
    if (resetForm) {
      setLoading(true);
      setDetail(null);
      setSelectedReviewerId('');
      setActionNote('');
      setArchiveReason('');
      setNoteError('');
      setActionFeedback({ type: '', message: '' });
      setConfirmDialog({ open: false, type: '' });
      setStatementPreview({ open: false, attachment: null, knowledgeTitle: '', contributorName: '' });
    }
    setError('');
    try {
      const res = await kmsApi.getAdminSubmissionDetail(submissionId);
      if (reqId !== detailReqIdRef.current) return;
      setDetail(res?.data?.data || null);
      const activeList = res?.data?.active_reviewers || [];
      setReviewers(activeList);
      setSelectedReviewerId((prev) => {
        if (prev && activeList.some((r) => r.pengguna_id === prev)) {
          return prev;
        }
        return activeList[0]?.pengguna_id || '';
      });
    } catch (err) {
      if (reqId !== detailReqIdRef.current) return;
      setError(err?.response?.data?.message || 'Gagal memuat detail pengajuan.');
    } finally {
      if (reqId === detailReqIdRef.current) {
        setLoading(false);
      }
    }
  }, [submissionId]);

  const hasLoadedListOnceRef = useRef(false);

  useEffect(() => {
    if (submissionId) {
      hasLoadedListOnceRef.current = false;
      loadDetail();
    } else {
      const isFirst = !hasLoadedListOnceRef.current;
      hasLoadedListOnceRef.current = true;
      loadList(isFirst);
    }
  }, [submissionId, loadDetail, loadList]);

  const runAction = async (fn, successMsg) => {
    setBusy(true);
    setActionFeedback({ type: '', message: '' });
    setNoteError('');
    try {
      await fn();
      setActionFeedback({ type: 'success', message: successMsg });
      setActionNote('');
      setArchiveReason('');
      await loadDetail({ resetForm: false });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Aksi gagal diproses.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadStatement = async (statementLetter) => {
    if (!statementLetter?.attachment_id) return;
    setDownloadingLetter(true);
    setActionFeedback({ type: '', message: '' });
    try {
      await kmsApi.downloadAttachment(statementLetter.attachment_id, statementLetter.original_name);
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Gagal mengunduh berkas Surat Pernyataan.',
      });
    } finally {
      setDownloadingLetter(false);
    }
  };

  const validateRequiredNote = (actionName) => {
    const trimmed = actionNote.trim();
    if (trimmed.length < 10) {
      setNoteError(`Catatan untuk ${actionName} wajib diisi minimal 10 karakter (saat ini ${trimmed.length} karakter).`);
      noteInputRef.current?.focus();
      return false;
    }
    setNoteError('');
    return true;
  };

  const handleResetFilters = () => {
    setStatusFilter('');
    setContentTypeFilter('');
    setCategoryFilter('');
    setSearchQuery('');
    setDebouncedSearch('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(statusFilter || contentTypeFilter || categoryFilter || searchQuery.trim());

  if (submissionId) {
    const knowledge = detail?.knowledge;
    const status = knowledge?.status;
    const statementLetter = knowledge?.statement_letter || knowledge?.statement_letters?.[0] || null;
    const reviews = Array.isArray(detail?.reviews) ? detail.reviews : [];
    const trimmedNoteLen = actionNote.trim().length;

    return (
      <div className="bg-[#F8FAFC] min-h-full pb-12">
        <KmsAdminHeader
          title="Pemeriksaan Detail Pengajuan"
          description="Verifikasi kelengkapan Surat Pernyataan, tinjau substansi materi, lihat rekomendasi SME, dan tetapkan keputusan publikasi."
          currentPath="/kms/admin/submissions"
          onNavigate={onNavigate}
          actions={
            <button
              type="button"
              onClick={() => onNavigate('/kms/admin/submissions')}
              className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Daftar Pengajuan</span>
            </button>
          }
        />

        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          {loading && <KmsLoadingSkeleton message="Memuat detail pengajuan..." count={3} />}
          {!loading && error && <KmsErrorState message={error} onRetry={loadDetail} />}

          {!loading && !error && detail && knowledge && (
            <>
              <WorkflowProgressStepper status={status} />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                <div className="lg:col-span-7 space-y-6">
                  <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={status} />
                      <ContentTypeBadge contentType={knowledge.content_type} />
                      <VisibilityBadge visibility={knowledge.visibility} />
                      <span className="kms-mono text-xs font-semibold text-[#4B5563]">
                        {knowledge.document_code} | Siklus #{detail.submission_cycle} (v{detail.revision_number})
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#1D315F] leading-snug">
                      {knowledge.title}
                    </h2>
                    <p className="text-sm text-[#4B5563] leading-relaxed">{knowledge.summary}</p>
                    <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#4B5563]">
                      <span>
                        Kontributor: <strong className="text-[#111827]">{knowledge.contributor?.nama_lengkap}</strong> ({knowledge.contributor?.unit_kerja || '-'})
                      </span>
                      {knowledge.category?.name && (
                        <span>
                          Kategori: <strong className="text-[#1D315F]">{knowledge.category.name}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Surat Pernyataan Verification Section */}
                  <section
                    aria-labelledby="kms-admin-statement-heading"
                    className={`rounded-2xl border p-5 space-y-4 ${
                      statementLetter
                        ? 'border-emerald-200 bg-white'
                        : 'border-amber-300 bg-[#FEF3C7]/55'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {statementLetter ? (
                            <FileCheck2 className="w-5 h-5 text-[#006A63] shrink-0" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="w-5 h-5 text-[#92400E] shrink-0" aria-hidden="true" />
                          )}
                          <h2 id="kms-admin-statement-heading" className="text-base font-bold text-[#1D315F]">
                            Surat Pernyataan Keabsahan Materi
                          </h2>
                        </div>
                        <p className="text-xs text-[#4B5563]">
                          Dokumen administratif pertanggungjawaban materi yang diunggah oleh Admin Komunitas.
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold shrink-0 ${
                          statementLetter
                            ? 'bg-[#ECFDF5] text-[#065F46] border border-emerald-200'
                            : 'bg-[#FEF3C7] text-[#92400E] border border-amber-300'
                        }`}
                      >
                        {statementLetter ? 'Terlampir' : 'Belum Ada Surat'}
                      </span>
                    </div>

                    {statementLetter ? (
                      <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-sm font-bold text-[#1D315F] truncate">
                            {statementLetter.original_name}
                          </p>
                          <p className="text-xs text-[#4B5563]">
                            {formatStatementFileSize(statementLetter.file_size_bytes)} | v{statementLetter.revision_number} | Diunggah {formatKmsDate(statementLetter.created_at)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              openStatementPreview(
                                statementLetter,
                                knowledge.title,
                                knowledge.contributor?.nama_lengkap || ''
                              )
                            }
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-xs font-semibold hover:bg-[#152549] transition-colors"
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                            <span>Pratinjau Surat Pernyataan</span>
                          </button>

                          <a
                            href={kmsApi.getAttachmentPreviewUrl(statementLetter.attachment_id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1D315F] hover:border-[#1D315F] transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tab Baru</span>
                          </a>

                          <button
                            type="button"
                            disabled={downloadingLetter}
                            onClick={() => handleDownloadStatement(statementLetter)}
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#006A63] hover:border-[#006A63] disabled:opacity-60 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{downloadingLetter ? 'Mengunduh...' : 'Unduh'}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#92400E] leading-relaxed">
                        Pengajuan ini belum memiliki berkas Surat Pernyataan. Anda dapat meminta revisi agar Admin Komunitas melampirkan Surat Pernyataan terlebih dahulu.
                      </p>
                    )}
                  </section>

                  {/* SME Review Results Summary (if assigned/completed) */}
                  {reviews.length > 0 && (
                    <section
                      aria-labelledby="kms-admin-sme-reviews-heading"
                      className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-4"
                    >
                      <div className="flex items-center gap-2">
                        <ClipboardCheck className="w-5 h-5 text-[#0369A1] shrink-0" aria-hidden="true" />
                        <h2 id="kms-admin-sme-reviews-heading" className="text-base font-bold text-[#1D315F]">
                          Hasil Penilaian Reviewer SME ({reviews.length})
                        </h2>
                      </div>
                      <div className="space-y-3">
                        {reviews.map((rev) => {
                          const recMeta = rev.recommendation ? RECOMMENDATION_META[rev.recommendation] : null;
                          const scores = rev.evaluation_scores && typeof rev.evaluation_scores === 'object'
                            ? Object.entries(rev.evaluation_scores)
                            : [];
                          return (
                            <div key={rev.review_id} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <p className="text-sm font-bold text-[#1D315F]">
                                    {rev.reviewer?.nama_lengkap || 'Reviewer SME'}
                                  </p>
                                  <p className="text-xs text-[#4B5563]">
                                    {rev.reviewer?.jabatan || rev.reviewer?.unit_kerja || 'Subject Matter Expert'}
                                  </p>
                                </div>
                                {recMeta ? (
                                  <span className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-bold ${recMeta.classes}`}>
                                    {recMeta.label}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-[#E5E7EB] bg-white text-xs font-semibold text-[#4B5563]">
                                    Status: {rev.status}
                                  </span>
                                )}
                              </div>

                              {scores.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  {scores.map(([k, val]) => (
                                    <div key={k} className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2">
                                      <p className="text-[11px] font-semibold text-[#4B5563]">
                                        {RUBRIC_LABELS[k] || k}
                                      </p>
                                      <p className="text-sm font-extrabold text-[#1D315F] tabular-nums mt-0.5">
                                        {val} / 5
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {rev.notes && (
                                <p className="text-xs text-[#111827] leading-relaxed bg-white rounded-lg border border-[#E5E7EB] p-3">
                                  {rev.notes}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  <KnowledgeContentPreview knowledge={knowledge} />

                  <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                    <WorkflowTimeline
                      submissions={knowledge.submissions?.length ? knowledge.submissions : [detail]}
                      revisions={knowledge.revisions || []}
                      activityLogs={knowledge.activity_logs || []}
                    />
                  </div>
                </div>

                {/* Sticky Admin Decision Panel */}
                <aside className="lg:col-span-5 rounded-2xl border border-[#E5E7EB] border-t-2 border-t-[#1D315F] bg-white p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#1D315F]">Panel Keputusan Admin BKPSDM</h2>
                    <p className="text-xs text-[#4B5563] mt-0.5">
                      Tugaskan SME atau tetapkan status persetujuan dan publikasi materi.
                    </p>
                  </div>

                  <div
                    className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
                      statementLetter
                        ? 'border-emerald-200 bg-[#ECFDF5] text-[#065F46]'
                        : 'border-amber-300 bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">Status Surat Pernyataan</p>
                      <p className="truncate">
                        {statementLetter ? statementLetter.original_name : 'Belum dilampirkan'}
                      </p>
                    </div>
                    {statementLetter && (
                      <button
                        type="button"
                        onClick={() =>
                          openStatementPreview(
                            statementLetter,
                            knowledge.title,
                            knowledge.contributor?.nama_lengkap || ''
                          )
                        }
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg bg-white border border-emerald-300 text-[#065F46] font-semibold hover:bg-emerald-50 shrink-0 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pratinjau</span>
                      </button>
                    )}
                  </div>

                  {actionFeedback.message && (
                    <div
                      role={actionFeedback.type === 'error' ? 'alert' : 'status'}
                      className={`rounded-xl border p-3.5 text-xs font-semibold flex items-start justify-between gap-2 ${
                        actionFeedback.type === 'error'
                          ? 'border-red-200 bg-[#FEF2F2] text-[#991B1B]'
                          : 'border-emerald-200 bg-[#ECFDF5] text-[#065F46]'
                      }`}
                    >
                      <span className="leading-relaxed">{actionFeedback.message}</span>
                      <button
                        type="button"
                        onClick={() => setActionFeedback({ type: '', message: '' })}
                        aria-label="Tutup notifikasi"
                        className="shrink-0 p-1 rounded hover:bg-black/5"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {/* Penunjukan Reviewer SME */}
                  {['submitted', 'resubmitted'].includes(status) && (
                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="kms-assign-sme" className="block text-xs font-bold text-[#1D315F]">
                          Tugaskan Reviewer / Subject Matter Expert
                        </label>
                        <span className="text-[11px] font-semibold text-[#4B5563] tabular-nums">
                          {reviewers.length} aktif
                        </span>
                      </div>
                      <select
                        id="kms-assign-sme"
                        value={selectedReviewerId}
                        onChange={(e) => setSelectedReviewerId(e.target.value)}
                        className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827]"
                      >
                        {reviewers.length === 0 && <option value="">Belum ada Reviewer SME aktif</option>}
                        {reviewers.map((r) => (
                          <option key={r.pengguna_id} value={r.pengguna_id}>
                            {r.pengguna?.nama_lengkap} ({r.expertise_area || 'Umum'})
                          </option>
                        ))}
                      </select>
                      {reviewers.length === 0 && (
                        <button
                          type="button"
                          onClick={() => onNavigate('/kms/admin/categories')}
                          className="text-xs font-semibold text-[#0369A1] hover:underline"
                        >
                          Tambahkan Reviewer SME di menu Kategori &amp; Reviewer SME
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy || !selectedReviewerId}
                        onClick={() =>
                          runAction(
                            () =>
                              kmsApi.assignReviewer(detail.submission_id, {
                                reviewer_id: selectedReviewerId,
                                admin_notes: actionNote.trim() || null,
                              }),
                            'Reviewer SME berhasil ditugaskan.'
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#0369A1] text-white text-sm font-semibold hover:bg-[#075985] disabled:opacity-60 transition-colors"
                      >
                        <UserPlus className="w-4 h-4" aria-hidden="true" />
                        <span>Tugaskan Reviewer SME</span>
                      </button>
                    </div>
                  )}

                  {/* Keputusan & Catatan */}
                  {['submitted', 'under_review', 'resubmitted'].includes(status) && (
                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3.5">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="kms-admin-note" className="block text-xs font-bold text-[#1D315F]">
                            Catatan Keputusan / Revisi / Penolakan
                          </label>
                          <span
                            className={`text-[11px] font-bold tabular-nums ${
                              trimmedNoteLen >= 10 ? 'text-[#065F46]' : 'text-[#4B5563]'
                            }`}
                          >
                            {trimmedNoteLen} / min 10
                          </span>
                        </div>
                        <p id="kms-admin-note-hint" className="text-[11px] text-[#4B5563]">
                          Opsional untuk persetujuan, wajib minimal 10 karakter untuk permintaan revisi atau penolakan.
                        </p>
                      </div>

                      <textarea
                        ref={noteInputRef}
                        id="kms-admin-note"
                        rows={3}
                        maxLength={2000}
                        value={actionNote}
                        onChange={(e) => {
                          setActionNote(e.target.value);
                          if (noteError && e.target.value.trim().length >= 10) {
                            setNoteError('');
                          }
                        }}
                        aria-invalid={noteError ? 'true' : 'false'}
                        aria-describedby={noteError ? 'kms-admin-note-hint kms-admin-note-err' : 'kms-admin-note-hint'}
                        placeholder="Tuliskan catatan pemeriksaan, bagian yang perlu direvisi, atau alasan keputusan..."
                        className={`kms-field-control w-full p-3 rounded-lg border bg-white text-sm text-[#111827] ${
                          noteError ? 'kms-user-invalid' : ''
                        }`}
                      />

                      {noteError && (
                        <p id="kms-admin-note-err" role="alert" className="text-xs font-semibold text-[#991B1B] flex items-start gap-1.5">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{noteError}</span>
                        </p>
                      )}

                      <div className="space-y-2 pt-1">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            runAction(
                              () =>
                                kmsApi.approveSubmission(detail.submission_id, {
                                  admin_notes: actionNote.trim() || null,
                                  publish_now: false,
                                }),
                              'Pengajuan berhasil disetujui.'
                            )
                          }
                          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] disabled:opacity-60 transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Setujui Pengajuan (Approve)</span>
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            runAction(
                              () =>
                                kmsApi.approveSubmission(detail.submission_id, {
                                  admin_notes: actionNote.trim() || null,
                                  publish_now: true,
                                }),
                              'Pengajuan disetujui dan dipublikasikan ke Repository KMS.'
                            )
                          }
                          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] disabled:opacity-60 transition-colors"
                        >
                          <Globe className="w-4 h-4" aria-hidden="true" />
                          <span>Setujui dan Publikasikan Langsung</span>
                        </button>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              if (!validateRequiredNote('Minta Revisi')) return;
                              runAction(
                                () => kmsApi.requestRevision(detail.submission_id, actionNote.trim()),
                                'Permintaan revisi dikirim ke kontributor.'
                              );
                            }}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-amber-400 bg-[#FEF3C7] text-[#92400E] text-xs sm:text-sm font-semibold hover:bg-amber-200/70 disabled:opacity-60 transition-colors"
                          >
                            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Minta Revisi</span>
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              if (!validateRequiredNote('Tolak Pengajuan')) return;
                              setConfirmDialog({ open: true, type: 'reject' });
                            }}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-red-300 bg-[#FEF2F2] text-[#991B1B] text-xs sm:text-sm font-semibold hover:bg-red-100 disabled:opacity-60 transition-colors"
                          >
                            <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Tolak Pengajuan</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {status === 'approved' && (
                    <div className="rounded-xl border border-emerald-200 bg-[#ECFDF5]/60 p-4 space-y-3">
                      <p className="text-xs text-[#065F46] leading-relaxed">
                        Pengajuan ini sudah berstatus <strong>Disetujui</strong> dan siap ditayangkan pada katalog Repository KMS.
                      </p>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            () => kmsApi.publishKnowledge(knowledge.knowledge_id),
                            'Pengetahuan berhasil dipublikasikan ke Repository KMS.'
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] disabled:opacity-60 transition-colors"
                      >
                        <Globe className="w-4 h-4" aria-hidden="true" />
                        <span>Publikasikan ke Repository KMS</span>
                      </button>
                    </div>
                  )}

                  {status === 'published' && (
                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3">
                      <div>
                        <label htmlFor="kms-archive-reason" className="block text-xs font-bold text-[#1D315F] mb-1">
                          Alasan Pengarsipan (Opsional)
                        </label>
                        <textarea
                          id="kms-archive-reason"
                          rows={2}
                          maxLength={1000}
                          value={archiveReason}
                          onChange={(e) => setArchiveReason(e.target.value)}
                          placeholder="Contoh: Regulasi sudah diperbarui dengan pedoman baru..."
                          className="kms-field-control w-full p-2.5 rounded-lg border bg-white text-sm text-[#111827]"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmDialog({ open: true, type: 'archive' })}
                        className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#1D315F] bg-white text-[#1D315F] text-sm font-semibold hover:bg-[#F4F7FB] disabled:opacity-60 transition-colors"
                      >
                        <Archive className="w-4 h-4" aria-hidden="true" />
                        <span>Arsipkan Pengetahuan</span>
                      </button>
                    </div>
                  )}

                  {status === 'archived' && (
                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3">
                      <p className="text-xs text-[#4B5563] leading-relaxed">
                        Pengetahuan ini sedang diarsipkan dan tersembunyi dari pencarian katalog publik.
                      </p>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            () => kmsApi.restoreKnowledge(knowledge.knowledge_id),
                            'Pengetahuan dipulihkan ke Repository KMS.'
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] disabled:opacity-60 transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>Pulihkan Publikasi</span>
                      </button>
                    </div>
                  )}
                </aside>
              </div>
            </>
          )}
        </div>

        {/* Native Confirmation Dialog for Reject / Archive */}
        <KmsAdminDialog
          open={confirmDialog.open}
          onClose={() => setConfirmDialog({ open: false, type: '' })}
          title={confirmDialog.type === 'reject' ? 'Konfirmasi Penolakan Pengajuan' : 'Konfirmasi Pengarsipan Pengetahuan'}
          description={
            confirmDialog.type === 'reject'
              ? 'Pengajuan yang ditolak akan dikembalikan kepada kontributor beserta alasan penolakan Anda.'
              : 'Materi yang diarsipkan akan disembunyikan dari katalog publik dan dapat dipulihkan kembali kapan saja.'
          }
          footer={
            <>
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmDialog({ open: false, type: '' })}
                className="min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const actionType = confirmDialog.type;
                  setConfirmDialog({ open: false, type: '' });
                  if (actionType === 'reject' && detail) {
                    await runAction(
                      () => kmsApi.rejectSubmission(detail.submission_id, actionNote.trim()),
                      'Pengajuan ditolak.'
                    );
                  } else if (actionType === 'archive' && knowledge) {
                    await runAction(
                      () => kmsApi.archiveKnowledge(knowledge.knowledge_id, archiveReason.trim()),
                      'Pengetahuan diarsipkan dari katalog aktif.'
                    );
                  }
                }}
                className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold text-white disabled:opacity-60 ${
                  confirmDialog.type === 'reject'
                    ? 'bg-[#B91C1C] hover:bg-red-800'
                    : 'bg-[#1D315F] hover:bg-[#152549]'
                }`}
              >
                {confirmDialog.type === 'reject' ? 'Ya, Tolak Pengajuan' : 'Ya, Arsipkan'}
              </button>
            </>
          }
        >
          <div className="space-y-3 text-sm text-[#111827]">
            <p className="font-semibold text-[#1D315F]">{knowledge?.title}</p>
            {confirmDialog.type === 'reject' && (
              <div className="rounded-lg border border-red-200 bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                <p className="font-bold mb-1">Alasan penolakan yang akan dikirim:</p>
                <p className="leading-relaxed">{actionNote.trim()}</p>
              </div>
            )}
            {confirmDialog.type === 'archive' && archiveReason.trim() && (
              <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs text-[#4B5563]">
                <p className="font-bold text-[#1D315F] mb-1">Alasan pengarsipan:</p>
                <p className="leading-relaxed">{archiveReason.trim()}</p>
              </div>
            )}
          </div>
        </KmsAdminDialog>

        <KmsStatementLetterPreviewModal
          open={statementPreview.open}
          onClose={closeStatementPreview}
          attachment={statementPreview.attachment}
          knowledgeTitle={statementPreview.knowledgeTitle}
          contributorName={statementPreview.contributorName}
        />
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-full pb-12">
      <KmsAdminHeader
        title="Antrean Pengajuan dan Repository KMS"
        description="Periksa pengajuan masuk, verifikasi Surat Pernyataan, tugaskan Reviewer SME, dan kelola publikasi konten."
        currentPath="/kms/admin/submissions"
        onNavigate={onNavigate}
        actions={
          <button
            type="button"
            disabled={listRefreshing || loading}
            onClick={() => loadList(false)}
            className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${listRefreshing ? 'motion-safe:animate-spin' : ''}`} aria-hidden="true" />
            <span>{listRefreshing ? 'Memuat...' : 'Segarkan Antrean'}</span>
          </button>
        }
      />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
        {/* Interactive Status Quick-Filter Rail & Search Bar */}
        <section aria-label="Pencarian dan penyaringan pengajuan" className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 space-y-4 kms-reveal">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter cepat status pengajuan">
            {STATUS_OPTIONS.map((opt) => {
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
                setDebouncedSearch(searchQuery.trim());
                setPage(1);
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
            >
              <div className="sm:col-span-2 lg:col-span-5 relative">
                <label htmlFor="kms-admin-sub-search" className="block text-xs font-bold text-[#1D315F] mb-1">
                  Cari Pengajuan
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="kms-admin-sub-search"
                    type="search"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari judul atau kode dokumen..."
                    className="kms-field-control w-full min-h-[44px] pl-10 pr-9 rounded-lg border bg-white text-sm text-[#111827]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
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

              <div className="lg:col-span-2">
                <label htmlFor="kms-admin-sub-status" className="block text-xs font-bold text-[#1D315F] mb-1">
                  Status
                </label>
                <select
                  id="kms-admin-sub-status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm font-semibold text-[#1D315F]"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value || 'all-opt'} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="kms-admin-sub-type" className="block text-xs font-bold text-[#1D315F] mb-1">
                  Format Materi
                </label>
                <select
                  id="kms-admin-sub-type"
                  value={contentTypeFilter}
                  onChange={(e) => {
                    setContentTypeFilter(e.target.value);
                    setPage(1);
                  }}
                  className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm font-semibold text-[#1D315F]"
                >
                  <option value="">Semua Format</option>
                  <option value="pdf">Dokumen PDF</option>
                  <option value="video">Video</option>
                  <option value="article">Artikel</option>
                  <option value="external_link">Tautan Eksternal</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="kms-admin-sub-category" className="block text-xs font-bold text-[#1D315F] mb-1">
                  Kategori
                </label>
                <select
                  id="kms-admin-sub-category"
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setPage(1);
                  }}
                  className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm font-semibold text-[#1D315F]"
                >
                  <option value="">Semua Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.category_id} value={cat.category_id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-1">
                <button
                  type="button"
                  disabled={!hasActiveFilters}
                  onClick={handleResetFilters}
                  aria-label="Reset semua filter pengajuan"
                  title="Reset semua filter pengajuan"
                  className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-[#1D315F] hover:border-[#1D315F] inline-flex items-center justify-center gap-1.5 text-xs font-semibold disabled:opacity-50"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="lg:hidden">Reset</span>
                </button>
              </div>
            </form>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9] text-xs text-[#4B5563]">
            <p className="tabular-nums">
              Ditemukan <strong className="text-[#1D315F]">{listMeta.total ?? submissions.length}</strong> pengajuan
              {hasActiveFilters ? ' sesuai filter aktif' : ''}
            </p>
            {listRefreshing && (
              <span role="status" className="inline-flex items-center gap-1.5 font-semibold text-[#0369A1]">
                <span className="kms-spinner-sm" aria-hidden="true" />
                <span>Menyaring data...</span>
              </span>
            )}
          </div>
        </section>

        {loading && <KmsLoadingSkeleton message="Memuat antrean pengajuan..." count={3} />}
        {!loading && error && <KmsErrorState message={error} onRetry={() => loadList(true)} />}

        {!loading && !error && submissions.length === 0 && (
          <KmsEmptyState
            title={hasActiveFilters ? 'Tidak ada pengajuan yang cocok' : 'Belum ada pengajuan'}
            description={
              hasActiveFilters
                ? 'Ubah kata kunci pencarian, status, atau kategori untuk menampilkan antrean lainnya.'
                : 'Pengajuan pengetahuan dari ASN kontributor akan muncul di sini.'
            }
            actionLabel={hasActiveFilters ? 'Reset Semua Filter' : undefined}
            onAction={hasActiveFilters ? handleResetFilters : undefined}
          />
        )}

        {!loading && !error && submissions.length > 0 && (
          <div className="space-y-4">
            <div className="space-y-3">
              {submissions.map((sub) => {
                const k = sub.knowledge;
                const letter = k?.statement_letter || null;
                const activeReviews = Array.isArray(sub.reviews) ? sub.reviews : [];
                const latestReviewerName = activeReviews[0]?.reviewer?.nama_lengkap;
                return (
                  <article
                    key={sub.submission_id}
                    className="kms-card-interactive rounded-2xl border border-[#E5E7EB] bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-[#CBD5E1] hover:shadow-sm transition-all"
                  >
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={k?.status || sub.status} />
                        {k?.content_type && <ContentTypeBadge contentType={k.content_type} />}
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                            letter
                              ? 'bg-[#ECFDF5] text-[#065F46] border border-emerald-200'
                              : 'bg-[#FEF3C7] text-[#92400E] border border-amber-300'
                          }`}
                        >
                          <FileCheck2 className="w-3 h-3" aria-hidden="true" />
                          <span>{letter ? 'Surat Pernyataan Terlampir' : 'Belum Ada Surat'}</span>
                        </span>
                        <span className="kms-mono text-xs font-semibold text-[#4B5563]">
                          Siklus #{sub.submission_cycle} | {k?.document_code}
                        </span>
                      </div>

                      <h2 className="text-base font-extrabold text-[#1D315F] leading-snug">
                        {k?.title}
                      </h2>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4B5563]">
                        <span>
                          Pengaju: <strong className="text-[#111827]">{sub.submitter?.nama_lengkap}</strong> ({sub.submitter?.unit_kerja || '-'})
                        </span>
                        {k?.category?.name && (
                          <span>Kategori: <strong className="text-[#1D315F]">{k.category.name}</strong></span>
                        )}
                        {latestReviewerName && (
                          <span className="inline-flex items-center gap-1 text-[#0369A1] font-semibold">
                            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>SME: {latestReviewerName}</span>
                          </span>
                        )}
                        <span>{formatKmsDate(sub.created_at)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {letter && (
                        <button
                          type="button"
                          onClick={() =>
                            openStatementPreview(
                              letter,
                              k?.title || '',
                              sub.submitter?.nama_lengkap || ''
                            )
                          }
                          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-[#1D315F] bg-white text-[#1D315F] text-xs font-semibold hover:bg-[#F4F7FB] transition-colors"
                        >
                          <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                          <span>Pratinjau Surat</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onNavigate(`/kms/admin/submissions/${sub.submission_id}`)}
                        className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-xs font-semibold hover:bg-[#152549] transition-colors"
                      >
                        <Eye className="w-4 h-4" aria-hidden="true" />
                        <span>Periksa &amp; Kelola</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {listMeta.last_page > 1 && (
              <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4B5563]">
                <p className="tabular-nums">
                  Menampilkan {listMeta.from ?? 0} sampai {listMeta.to ?? submissions.length} dari {listMeta.total ?? submissions.length} pengajuan (Halaman {listMeta.current_page} dari {listMeta.last_page})
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={listRefreshing || listMeta.current_page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] bg-white font-semibold text-[#1D315F] hover:border-[#1D315F] disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    disabled={listRefreshing || listMeta.current_page >= listMeta.last_page}
                    onClick={() => setPage((p) => Math.min(listMeta.last_page, p + 1))}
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

      <KmsStatementLetterPreviewModal
        open={statementPreview.open}
        onClose={closeStatementPreview}
        attachment={statementPreview.attachment}
        knowledgeTitle={statementPreview.knowledgeTitle}
        contributorName={statementPreview.contributorName}
      />
    </div>
  );
}
