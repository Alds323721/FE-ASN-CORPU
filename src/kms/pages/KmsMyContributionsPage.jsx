import React, { useCallback, useEffect, useState } from 'react';
import {
  Edit3,
  ExternalLink,
  History,
  PlusCircle,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import kmsApi from '../services/kmsApi';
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
];

export default function KmsMyContributionsPage({ onNavigate }) {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [historyModal, setHistoryModal] = useState({ open: false, loading: false, title: '', data: null });

  const loadList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (searchInput.trim()) params.q = searchInput.trim();
      const res = await kmsApi.getMyContributions(params);
      setItems(res?.data?.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat riwayat kontribusi Anda.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchInput]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    if (!historyModal.open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setHistoryModal((p) => ({ ...p, open: false }));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [historyModal.open]);

  const handleDeleteDraft = async (item) => {
    try {
      await kmsApi.deleteDraft(item.knowledge_id);
      setItems((prev) => prev.filter((x) => x.knowledge_id !== item.knowledge_id));
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal menghapus draft.');
    }
  };

  const handleReopenRejected = async (item) => {
    try {
      await kmsApi.reopenRejected(item.knowledge_id);
      onNavigate(`/kms/contributions/${item.knowledge_id}/edit`);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal membuka ulang pengajuan.');
    }
  };

  const openHistory = async (item) => {
    setHistoryModal({ open: true, loading: true, title: item.title, data: null });
    try {
      const res = await kmsApi.getContributionHistory(item.knowledge_id);
      setHistoryModal({ open: true, loading: false, title: item.title, data: res?.data?.data || null });
    } catch {
      setHistoryModal((prev) => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">Kontribusi Saya</h1>
          <p className="text-sm text-[#4B5563] mt-1">
            Kelola draft, pantau status review, perbaiki revisi, dan telusuri riwayat pengajuan Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/kms/contribute')}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] shrink-0"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>Buat Pengetahuan Baru</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <label htmlFor="kms-my-search" className="sr-only">Cari judul atau kode dokumen</label>
          <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id="kms-my-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari judul atau kode dokumen KMS..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827]"
          />
        </div>
        <div>
          <label htmlFor="kms-my-status" className="sr-only">Filter status pengajuan</label>
          <select
            id="kms-my-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-56 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F]"
          >
            {STATUS_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && <KmsLoadingSkeleton message="Memuat daftar kontribusi Anda..." count={3} />}
      {!loading && error && <KmsErrorState message={error} onRetry={loadList} />}
      {!loading && !error && items.length === 0 && (
        <KmsEmptyState
          title="Belum ada kontribusi pada status ini"
          description="Mulai bagikan praktik baik, SOP, materi video, atau artikel teknis untuk memperkaya pengetahuan ASN."
          actionLabel="Buat Kontribusi"
          onAction={() => onNavigate('/kms/contribute')}
        />
      )}

      {!loading && !error && items.length > 0 && (
        <div className="space-y-4">
          {items.map((item) => {
            const latestSub = (item.submissions || [])[0];
            return (
              <article
                key={item.knowledge_id}
                className="rounded-xl border border-[#E5E7EB] bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.status} />
                    <ContentTypeBadge contentType={item.content_type} />
                    <VisibilityBadge visibility={item.visibility} />
                    <span className="kms-mono text-xs text-[#4B5563]">
                      {item.document_code} | v{item.current_version}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-[#1D315F] leading-snug">{item.title}</h2>
                  <p className="text-xs text-[#4B5563]">
                    Kategori: {item.category?.name || '-'} | Diperbarui {formatKmsDate(item.updated_at)}
                  </p>

                  {item.status === 'revision_requested' && latestSub?.admin_notes && (
                    <p className="text-xs text-[#92400E] bg-[#FEF3C7] rounded-lg px-3 py-2 border border-amber-200">
                      <strong>Catatan Revisi:</strong> {latestSub.admin_notes}
                    </p>
                  )}

                  {item.status === 'rejected' && item.rejection_reason && (
                    <p className="text-xs text-red-900 bg-red-50 rounded-lg px-3 py-2 border border-red-200">
                      <strong>Alasan Penolakan:</strong> {item.rejection_reason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {(item.status === 'draft' || item.status === 'revision_requested') && (
                    <button
                      type="button"
                      onClick={() => onNavigate(`/kms/contributions/${item.knowledge_id}/edit`)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-xs font-semibold hover:bg-[#00554F]"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.status === 'revision_requested' ? 'Perbaiki Revisi' : 'Edit Draft'}</span>
                    </button>
                  )}

                  {item.status === 'draft' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteDraft(item)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  )}

                  {item.status === 'rejected' && (
                    <button
                      type="button"
                      onClick={() => handleReopenRejected(item)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#1D315F] text-[#1D315F] text-xs font-semibold hover:bg-[#F4F7FB]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Buka Ulang sebagai Draft</span>
                    </button>
                  )}

                  {item.status === 'published' && (
                    <button
                      type="button"
                      onClick={() => onNavigate(`/kms/knowledge/${encodeURIComponent(item.slug)}`)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-xs font-semibold hover:bg-[#152549]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Lihat di Repository</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openHistory(item)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] text-[#1D315F] text-xs font-semibold hover:bg-[#F4F7FB]"
                  >
                    <History className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Riwayat</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {historyModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kms-history-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#E5E7EB] max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 id="kms-history-title" className="text-lg font-bold text-[#1D315F] truncate">
                  Riwayat Pengajuan: {historyModal.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHistoryModal((p) => ({ ...p, open: false }))}
                aria-label="Tutup riwayat"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              {historyModal.loading ? (
                <KmsLoadingSkeleton message="Memuat riwayat versi dan evaluasi..." count={2} />
              ) : (
                <WorkflowTimeline
                  submissions={historyModal.data?.submissions || []}
                  revisions={historyModal.data?.revisions || []}
                  activityLogs={historyModal.data?.activity_logs || []}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
