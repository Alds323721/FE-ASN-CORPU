import React, { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Globe,
  RotateCcw,
  Search,
  UserPlus,
  XCircle,
} from 'lucide-react';
import kmsApi from '../../services/kmsApi';
import KmsAdminNav from '../../components/KmsAdminNav';
import KnowledgeContentPreview from '../../components/KnowledgeContentPreview';
import WorkflowTimeline from '../../components/WorkflowTimeline';
import { formatKmsDate } from '../../components/KnowledgeCard';
import { ContentTypeBadge, StatusBadge, VisibilityBadge } from '../../components/StatusBadge';
import { KmsEmptyState, KmsErrorState, KmsLoadingSkeleton } from '../../components/KmsStateFeedback';

export default function KmsAdminSubmissionsPage({ submissionId = null, onNavigate }) {
  const [submissions, setSubmissions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Detail state
  const [detail, setDetail] = useState(null);
  const [reviewers, setReviewers] = useState([]);
  const [selectedReviewerId, setSelectedReviewerId] = useState('');
  const [actionNote, setActionNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionFeedback, setActionFeedback] = useState({ type: '', message: '' });

  const loadList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (searchQuery.trim()) params.q = searchQuery.trim();
      const res = await kmsApi.getAdminSubmissions(params);
      setSubmissions(res?.data?.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat daftar pengajuan KMS.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  const loadDetail = useCallback(async () => {
    if (!submissionId) return;
    setLoading(true);
    setError('');
    try {
      const res = await kmsApi.getAdminSubmissionDetail(submissionId);
      setDetail(res?.data?.data || null);
      const activeList = res?.data?.active_reviewers || [];
      setReviewers(activeList);
      if (activeList.length > 0) {
        setSelectedReviewerId((prev) => prev || activeList[0].pengguna_id);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat detail pengajuan.');
    } finally {
      setLoading(false);
    }
  }, [submissionId]);

  useEffect(() => {
    if (submissionId) {
      loadDetail();
    } else {
      loadList();
    }
  }, [submissionId, loadDetail, loadList]);

  const runAction = async (fn, successMsg) => {
    setBusy(true);
    setActionFeedback({ type: '', message: '' });
    try {
      await fn();
      setActionFeedback({ type: 'success', message: successMsg });
      setActionNote('');
      await loadDetail();
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Aksi gagal diproses.',
      });
    } finally {
      setBusy(false);
    }
  };

  if (submissionId) {
    const knowledge = detail?.knowledge;
    const status = knowledge?.status;

    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <KmsAdminNav currentPath="/kms/admin/submissions" onNavigate={onNavigate} />

        <button
          type="button"
          onClick={() => onNavigate('/kms/admin/submissions')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#1D315F] min-h-[36px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Kembali ke Daftar Pengajuan</span>
        </button>

        {loading && <KmsLoadingSkeleton message="Memuat detail pengajuan..." count={3} />}
        {!loading && error && <KmsErrorState message={error} onRetry={loadDetail} />}

        {!loading && !error && detail && knowledge && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-6 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={status} />
                  <ContentTypeBadge contentType={knowledge.content_type} />
                  <VisibilityBadge visibility={knowledge.visibility} />
                  <span className="kms-mono text-xs text-[#4B5563]">
                    {knowledge.document_code} | Siklus #{detail.submission_cycle} (v{detail.revision_number})
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold text-[#1D315F]">{knowledge.title}</h1>
                <p className="text-sm text-[#4B5563] leading-relaxed">{knowledge.summary}</p>
                <p className="text-xs font-semibold text-[#111827]">
                  Kontributor: {knowledge.contributor?.nama_lengkap} ({knowledge.contributor?.unit_kerja || '-'})
                </p>
              </div>

              <KnowledgeContentPreview knowledge={knowledge} />

              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                <WorkflowTimeline
                  submissions={[detail]}
                  revisions={knowledge.revisions || []}
                  activityLogs={knowledge.activity_logs || []}
                />
              </div>
            </div>

            <aside className="lg:col-span-5 rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-6 space-y-5 sticky top-24">
              <h2 className="text-lg font-bold text-[#1D315F]">Panel Keputusan Admin BKPSDM</h2>

              {actionFeedback.message && (
                <div
                  role={actionFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`rounded-lg border p-3 text-xs ${
                    actionFeedback.type === 'error'
                      ? 'border-red-200 bg-red-50 text-red-900'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  }`}
                >
                  {actionFeedback.message}
                </div>
              )}

              {/* Penunjukan Reviewer SME */}
              {['submitted', 'resubmitted'].includes(status) && (
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-3">
                  <label htmlFor="kms-assign-sme" className="block text-xs font-bold text-[#1D315F]">
                    Tugaskan Reviewer / Subject Matter Expert
                  </label>
                  <select
                    id="kms-assign-sme"
                    value={selectedReviewerId}
                    onChange={(e) => setSelectedReviewerId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] text-sm text-[#111827]"
                  >
                    {reviewers.length === 0 && <option value="">Belum ada Reviewer SME aktif</option>}
                    {reviewers.map((r) => (
                      <option key={r.pengguna_id} value={r.pengguna_id}>
                        {r.pengguna?.nama_lengkap} ({r.expertise_area || 'Umum'})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={busy || !selectedReviewerId}
                    onClick={() =>
                      runAction(
                        () => kmsApi.assignReviewer(detail.submission_id, {
                          reviewer_id: selectedReviewerId,
                          admin_notes: actionNote || null,
                        }),
                        'Reviewer SME berhasil ditugaskan.'
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#5661F6] text-white text-sm font-semibold disabled:opacity-60"
                  >
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    <span>Tugaskan Reviewer SME</span>
                  </button>
                </div>
              )}

              {/* Catatan Revisi / Alasan Penolakan */}
              {['submitted', 'under_review', 'resubmitted'].includes(status) && (
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-3">
                  <label htmlFor="kms-admin-note" className="block text-xs font-bold text-[#1D315F]">
                    Catatan Keputusan / Revisi / Alasan Penolakan (wajib min 10 karakter untuk Revisi/Tolak)
                  </label>
                  <textarea
                    id="kms-admin-note"
                    rows={3}
                    value={actionNote}
                    onChange={(e) => setActionNote(e.target.value)}
                    placeholder="Tuliskan catatan pemeriksaan atau alasan..."
                    className="w-full p-3 rounded-lg border border-[#E5E7EB] text-sm text-[#111827]"
                  />

                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          () => kmsApi.approveSubmission(detail.submission_id, {
                            admin_notes: actionNote || null,
                            publish_now: false,
                          }),
                          'Pengajuan berhasil disetujui.'
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F]"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Setujui Pengajuan (Approve)</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          () => kmsApi.approveSubmission(detail.submission_id, {
                            admin_notes: actionNote || null,
                            publish_now: true,
                          }),
                          'Pengajuan disetujui dan dipublikasikan ke Repository KMS.'
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549]"
                    >
                      <Globe className="w-4 h-4" aria-hidden="true" />
                      <span>Setujui dan Publikasikan Langsung</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          () => kmsApi.requestRevision(detail.submission_id, actionNote),
                          'Permintaan revisi dikirim ke kontributor.'
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-amber-400 bg-[#FEF3C7] text-[#92400E] text-sm font-semibold"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Minta Revisi</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          () => kmsApi.rejectSubmission(detail.submission_id, actionNote),
                          'Pengajuan ditolak.'
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-red-300 bg-red-50 text-red-900 text-sm font-semibold"
                    >
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Tolak Pengajuan</span>
                    </button>
                  </div>
                </div>
              )}

              {status === 'approved' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () => kmsApi.publishKnowledge(knowledge.knowledge_id),
                      'Pengetahuan berhasil dipublikasikan ke Repository KMS.'
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold"
                >
                  <Globe className="w-4 h-4" aria-hidden="true" />
                  <span>Publikasikan ke Repository KMS</span>
                </button>
              )}

              {status === 'published' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () => kmsApi.archiveKnowledge(knowledge.knowledge_id, actionNote),
                      'Pengetahuan diarsipkan dari katalog aktif.'
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-[#1D315F] text-sm font-semibold"
                >
                  <Archive className="w-4 h-4" aria-hidden="true" />
                  <span>Arsipkan Pengetahuan</span>
                </button>
              )}

              {status === 'archived' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () => kmsApi.restoreKnowledge(knowledge.knowledge_id),
                      'Pengetahuan dipulihkan ke Repository KMS.'
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Pulihkan Publikasi</span>
                </button>
              )}
            </aside>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">Antrean Pengajuan dan Repository KMS</h1>
        <p className="text-sm text-[#4B5563] mt-1">
          Periksa pengajuan masuk, tugaskan Reviewer SME, putuskan persetujuan, dan kelola publikasi konten.
        </p>
      </div>

      <KmsAdminNav currentPath="/kms/admin/submissions" onNavigate={onNavigate} />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <label htmlFor="kms-admin-sub-search" className="sr-only">Cari pengajuan</label>
          <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id="kms-admin-sub-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau kode dokumen..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-lg border border-[#E5E7EB] text-sm"
          />
        </div>
        <div>
          <label htmlFor="kms-admin-sub-status" className="sr-only">Filter status</label>
          <select
            id="kms-admin-sub-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-56 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] text-sm font-semibold text-[#1D315F]"
          >
            <option value="">Semua Status</option>
            <option value="submitted">Submitted</option>
            <option value="resubmitted">Resubmitted</option>
            <option value="under_review">Under Review</option>
            <option value="revision_requested">Revision Requested</option>
            <option value="approved">Approved</option>
            <option value="published">Published</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {loading && <KmsLoadingSkeleton message="Memuat antrean pengajuan..." count={3} />}
      {!loading && error && <KmsErrorState message={error} onRetry={loadList} />}
      {!loading && !error && submissions.length === 0 && (
        <KmsEmptyState title="Belum ada pengajuan" description="Pengajuan pengetahuan dari ASN kontributor akan muncul di sini." />
      )}

      {!loading && !error && submissions.length > 0 && (
        <div className="space-y-3">
          {submissions.map((sub) => {
            const k = sub.knowledge;
            return (
              <article
                key={sub.submission_id}
                className="rounded-xl border border-[#E5E7EB] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={k?.status || sub.status} />
                    {k?.content_type && <ContentTypeBadge contentType={k.content_type} />}
                    <span className="kms-mono text-xs text-[#4B5563]">
                      Siklus #{sub.submission_cycle} | {k?.document_code}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[#1D315F]">{k?.title}</h2>
                  <p className="text-xs text-[#4B5563]">
                    Pengaju: {sub.submitter?.nama_lengkap} ({sub.submitter?.unit_kerja || '-'}) | {formatKmsDate(sub.created_at)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/kms/admin/submissions/${sub.submission_id}`)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-xs font-semibold hover:bg-[#152549] shrink-0"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>Periksa & Kelola</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
