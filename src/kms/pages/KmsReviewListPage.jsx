import React, { useCallback, useEffect, useState } from 'react';
import { ClipboardCheck, ShieldAlert } from 'lucide-react';
import kmsApi from '../services/kmsApi';
import { formatKmsDate } from '../components/KnowledgeCard';
import { ContentTypeBadge, StatusBadge } from '../components/StatusBadge';
import { KmsEmptyState, KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

export default function KmsReviewListPage({ auth, onNavigate }) {
  const [assignments, setAssignments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await kmsApi.getReviewerAssignments(params);
      setAssignments(res?.data?.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat daftar penugasan review.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    if (auth.isReviewer) {
      loadAssignments();
    } else {
      setLoading(false);
    }
  }, [auth.isReviewer, loadAssignments]);

  if (!auth.loadingCapabilities && !auth.isReviewer) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-lg mx-auto rounded-2xl border border-amber-200 bg-[#FEF3C7] p-8 text-center space-y-3">
          <ShieldAlert className="w-8 h-8 text-[#92400E] mx-auto" aria-hidden="true" />
          <h1 className="text-lg font-bold text-[#92400E]">Akses Khusus Reviewer SME</h1>
          <p className="text-sm text-[#92400E]">
            Akun Anda belum terdaftar sebagai Reviewer / Subject Matter Expert aktif oleh Admin BKPSDM.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/kms')}
            className="min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold"
          >
            Kembali ke Beranda KMS
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">Penugasan Review SME</h1>
          <p className="text-sm text-[#4B5563] mt-1">
            Periksa validitas substansi pengetahuan dan berikan catatan evaluasi atau rekomendasi kepada Admin BKPSDM.
          </p>
        </div>
        <div>
          <label htmlFor="kms-review-filter" className="sr-only">Filter status penugasan</label>
          <select
            id="kms-review-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F]"
          >
            <option value="">Semua Status Penugasan</option>
            <option value="assigned">Menunggu Diperiksa</option>
            <option value="in_progress">Sedang Diperiksa</option>
            <option value="completed">Selesai Dievaluasi</option>
          </select>
        </div>
      </div>

      {loading && <KmsLoadingSkeleton message="Memuat penugasan review..." count={3} />}
      {!loading && error && <KmsErrorState message={error} onRetry={loadAssignments} />}
      {!loading && !error && assignments.length === 0 && (
        <KmsEmptyState
          title="Belum ada penugasan review"
          description="Saat Admin BKPSDM menunjuk Anda untuk memvalidasi pengajuan, daftar tugas akan tampil di halaman ini."
        />
      )}

      {!loading && !error && assignments.length > 0 && (
        <div className="space-y-4">
          {assignments.map((rev) => {
            const k = rev.knowledge;
            return (
              <article
                key={rev.review_id}
                className="rounded-xl border border-[#E5E7EB] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {k?.status && <StatusBadge status={k.status} />}
                    {k?.content_type && <ContentTypeBadge contentType={k.content_type} />}
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4F7FB] border border-[#E5E7EB] text-[#1D315F]">
                      Tugas: {rev.status}
                    </span>
                    {rev.recommendation && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-[#4338CA] border border-indigo-200">
                        Rekomendasi: {rev.recommendation}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-[#1D315F]">{k?.title || 'Pengetahuan'}</h2>
                  <p className="text-xs text-[#4B5563]">
                    Kontributor: {k?.contributor?.nama_lengkap || '-'} ({k?.contributor?.unit_kerja || '-'}) | Ditugaskan {formatKmsDate(rev.assigned_at)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/kms/review/${rev.review_id}`)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] shrink-0"
                >
                  <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{rev.status === 'completed' ? 'Lihat Hasil Evaluasi' : 'Periksa Materi'}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
