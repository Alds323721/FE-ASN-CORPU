import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, Send } from 'lucide-react';
import kmsApi from '../services/kmsApi';
import KnowledgeContentPreview from '../components/KnowledgeContentPreview';
import WorkflowTimeline from '../components/WorkflowTimeline';
import { ContentTypeBadge, StatusBadge } from '../components/StatusBadge';
import { KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const RUBRIC_CRITERIA = [
  { key: 'originalitas', label: 'Originalitas dan Atribusi Sumber' },
  { key: 'validitas', label: 'Validitas dan Akurasi Informasi' },
  { key: 'relevansi', label: 'Relevansi bagi Kompetensi ASN' },
  { key: 'struktur', label: 'Kejelasan Struktur dan Keterbacaan' },
];

export default function KmsReviewDetailPage({ reviewId, onNavigate }) {
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [recommendation, setRecommendation] = useState('approve');
  const [notes, setNotes] = useState('');
  const [scores, setScores] = useState({
    originalitas: 4,
    validitas: 4,
    relevansi: 4,
    struktur: 4,
  });

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kmsApi.getReviewerAssignmentDetail(reviewId);
      const data = res?.data?.data || null;
      setReview(data);
      if (data?.recommendation) setRecommendation(data.recommendation);
      if (data?.notes) setNotes(data.notes);
      if (data?.evaluation_scores) setScores((p) => ({ ...p, ...data.evaluation_scores }));
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat detail penugasan review.');
    } finally {
      setLoading(false);
    }
  }, [reviewId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleStart = async () => {
    setActionError('');
    try {
      await kmsApi.startReview(reviewId);
      await loadDetail();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Gagal memulai pemeriksaan.');
    }
  };

  const handleSubmitEvaluation = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setActionError('');
    try {
      await kmsApi.evaluateReview(reviewId, {
        recommendation,
        evaluation_scores: scores,
        notes: notes.trim(),
      });
      await loadDetail();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Gagal mengirim evaluasi review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <KmsLoadingSkeleton message="Memuat materi untuk direview..." count={3} />
      </div>
    );
  }

  if (error || !review) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <KmsErrorState message={error || 'Penugasan review tidak ditemukan.'} onRetry={loadDetail} />
      </div>
    );
  }

  const knowledge = review.knowledge;
  const isCompleted = review.status === 'completed' || review.status === 'cancelled';

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="border-b border-[#E5E7EB] pb-5 space-y-2">
        <button
          type="button"
          onClick={() => onNavigate('/kms/review')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#1D315F] min-h-[36px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Kembali ke Daftar Review</span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {knowledge?.status && <StatusBadge status={knowledge.status} />}
          {knowledge?.content_type && <ContentTypeBadge contentType={knowledge.content_type} />}
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">
          {knowledge?.title}
        </h1>
        <p className="text-sm text-[#4B5563]">
          Kontributor: {knowledge?.contributor?.nama_lengkap} ({knowledge?.contributor?.unit_kerja || '-'})
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-5 space-y-2">
            <h2 className="text-sm font-bold text-[#1D315F]">Deskripsi Pengetahuan</h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">{knowledge?.summary}</p>
          </div>

          <KnowledgeContentPreview knowledge={knowledge} />

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <WorkflowTimeline
              submissions={review.submission ? [review.submission] : []}
              revisions={knowledge?.revisions || []}
            />
          </div>
        </div>

        <aside className="lg:col-span-5 rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-6 space-y-5 sticky top-24">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#1D315F]">Form Evaluasi SME</h2>
            {review.status === 'assigned' && (
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#1D315F] text-white text-xs font-semibold"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mulai Review</span>
              </button>
            )}
          </div>

          {actionError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
              {actionError}
            </div>
          )}

          {isCompleted ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2 text-sm text-emerald-950">
              <p className="font-bold inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Evaluasi Telah Dikirim ({review.recommendation})</span>
              </p>
              <p className="text-xs leading-relaxed">{review.notes}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmitEvaluation} className="space-y-4">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D315F]">Rubrik Penilaian (Skor 1 sampai 5)</p>
                {RUBRIC_CRITERIA.map((c) => (
                  <div key={c.key} className="flex items-center justify-between gap-3 rounded-lg bg-white border border-[#E5E7EB] px-3 py-2">
                    <label htmlFor={`score-${c.key}`} className="text-xs font-semibold text-[#111827]">
                      {c.label}
                    </label>
                    <select
                      id={`score-${c.key}`}
                      value={scores[c.key] ?? 4}
                      onChange={(e) => setScores((p) => ({ ...p, [c.key]: Number(e.target.value) }))}
                      className="min-h-[36px] px-2 rounded border border-[#E5E7EB] text-xs font-bold text-[#1D315F]"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div>
                <label htmlFor="kms-review-rec" className="block text-xs font-bold text-[#1D315F] mb-1.5">
                  Rekomendasi Evaluasi *
                </label>
                <select
                  id="kms-review-rec"
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F]"
                >
                  <option value="approve">Rekomendasikan Persetujuan (Approve)</option>
                  <option value="request_revision">Minta Revisi ke Kontributor</option>
                  <option value="reject">Rekomendasikan Penolakan (Reject)</option>
                </select>
              </div>

              <div>
                <label htmlFor="kms-review-notes" className="block text-xs font-bold text-[#1D315F] mb-1.5">
                  Catatan Evaluasi Reviewer *
                </label>
                <textarea
                  id="kms-review-notes"
                  rows={4}
                  required
                  minLength={10}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tuliskan hasil verifikasi substansi, kekuatan materi, atau bagian yang wajib diperbaiki (minimal 10 karakter)."
                  className="w-full p-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] disabled:opacity-60"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Mengirim Evaluasi...' : 'Kirim Hasil Evaluasi'}</span>
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
