import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, UserCheck, UserX } from 'lucide-react';
import kmsApi from '../../services/kmsApi';
import KmsAdminNav from '../../components/KmsAdminNav';
import { KmsErrorState, KmsLoadingSkeleton } from '../../components/KmsStateFeedback';

export default function KmsAdminTaxonomyPage({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [candidateSearch, setCandidateSearch] = useState('');

  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [newReviewer, setNewReviewer] = useState({ pengguna_id: '', expertise_area: '' });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [catRes, revRes, candRes] = await Promise.all([
        kmsApi.getAdminCategories(),
        kmsApi.getAdminReviewers(),
        kmsApi.getReviewerCandidates(candidateSearch),
      ]);
      setCategories(catRes?.data?.data || []);
      setReviewers(revRes?.data?.data || []);
      const candList = candRes?.data?.data || [];
      setCandidates(candList);
      if (candList.length > 0 && !newReviewer.pengguna_id) {
        setNewReviewer((p) => ({ ...p, pengguna_id: candList[0].pengguna_id }));
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat kategori dan daftar reviewer.');
    } finally {
      setLoading(false);
    }
  }, [candidateSearch, newReviewer.pengguna_id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setFeedback('');
    try {
      await kmsApi.createCategory(newCategory);
      setNewCategory({ name: '', description: '' });
      setFeedback('Kategori KMS berhasil ditambahkan.');
      await loadAll();
    } catch (err) {
      setFeedback(err?.response?.data?.message || 'Gagal menambah kategori.');
    }
  };

  const handleToggleCategory = async (cat) => {
    try {
      await kmsApi.updateCategory(cat.category_id, { is_active: !cat.is_active });
      await loadAll();
    } catch (err) {
      setFeedback(err?.response?.data?.message || 'Gagal memperbarui kategori.');
    }
  };

  const handleDeleteCategory = async (cat) => {
    try {
      await kmsApi.deleteCategory(cat.category_id);
      setFeedback('Kategori dihapus.');
      await loadAll();
    } catch (err) {
      setFeedback(err?.response?.data?.message || 'Kategori masih digunakan.');
    }
  };

  const handleAddReviewer = async (e) => {
    e.preventDefault();
    if (!newReviewer.pengguna_id) return;
    setFeedback('');
    try {
      await kmsApi.addReviewer(newReviewer);
      setNewReviewer({ pengguna_id: '', expertise_area: '' });
      setFeedback('Reviewer SME berhasil ditambahkan.');
      await loadAll();
    } catch (err) {
      setFeedback(err?.response?.data?.message || 'Gagal menambahkan reviewer.');
    }
  };

  const handleToggleReviewer = async (rev) => {
    try {
      await kmsApi.updateReviewer(rev.kms_reviewer_id, { is_active: !rev.is_active });
      await loadAll();
    } catch (err) {
      setFeedback(err?.response?.data?.message || 'Gagal mengubah status reviewer.');
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">Kategori dan Roster Reviewer SME</h1>
        <p className="text-sm text-[#4B5563] mt-1">
          Kelola taksonomi kategori pengetahuan serta daftar ASN / ahli yang berwenang memvalidasi materi.
        </p>
      </div>

      <KmsAdminNav currentPath="/kms/admin/categories" onNavigate={onNavigate} />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          aria-pressed={activeTab === 'categories'}
          className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold border ${
            activeTab === 'categories' ? 'bg-[#006A63] text-white border-[#006A63]' : 'bg-white text-[#1D315F] border-[#E5E7EB]'
          }`}
        >
          Kategori Pengetahuan ({categories.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reviewers')}
          aria-pressed={activeTab === 'reviewers'}
          className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold border ${
            activeTab === 'reviewers' ? 'bg-[#006A63] text-white border-[#006A63]' : 'bg-white text-[#1D315F] border-[#E5E7EB]'
          }`}
        >
          Roster Reviewer SME ({reviewers.length})
        </button>
      </div>

      {feedback && (
        <div role="status" className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] px-4 py-3 text-sm font-semibold text-[#1D315F]">
          {feedback}
        </div>
      )}

      {loading && <KmsLoadingSkeleton message="Memuat data master..." count={3} />}
      {!loading && error && <KmsErrorState message={error} onRetry={loadAll} />}

      {!loading && !error && activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleCreateCategory} className="lg:col-span-4 rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1D315F]">Tambah Kategori Baru</h2>
            <div>
              <label htmlFor="kms-cat-name" className="block text-xs font-bold text-[#1D315F] mb-1">Nama Kategori *</label>
              <input
                id="kms-cat-name"
                type="text"
                required
                minLength={3}
                value={newCategory.name}
                onChange={(e) => setNewCategory((p) => ({ ...p, name: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
              />
            </div>
            <div>
              <label htmlFor="kms-cat-desc" className="block text-xs font-bold text-[#1D315F] mb-1">Deskripsi</label>
              <textarea
                id="kms-cat-desc"
                rows={3}
                value={newCategory.description}
                onChange={(e) => setNewCategory((p) => ({ ...p, description: e.target.value }))}
                className="w-full p-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Simpan Kategori</span>
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {categories.map((cat) => (
              <div key={cat.category_id} className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-[#1D315F]">{cat.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cat.is_active ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-700'}`}>
                      {cat.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5563] mt-1">{cat.description || '-'} | {cat.knowledge_count ?? 0} pengetahuan</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    className="min-h-[40px] px-3 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#1D315F]"
                  >
                    {cat.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    aria-label={`Hapus kategori ${cat.name}`}
                    className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-red-200 text-red-700"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && !error && activeTab === 'reviewers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddReviewer} className="lg:col-span-4 rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1D315F]">Angkat Reviewer SME</h2>
            <div>
              <label htmlFor="kms-cand-search" className="block text-xs font-bold text-[#1D315F] mb-1">Cari Nama / NIP ASN</label>
              <input
                id="kms-cand-search"
                type="search"
                value={candidateSearch}
                onChange={(e) => setCandidateSearch(e.target.value)}
                placeholder="Ketik nama atau NIP..."
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
              />
            </div>
            <div>
              <label htmlFor="kms-cand-select" className="block text-xs font-bold text-[#1D315F] mb-1">Pilih ASN *</label>
              <select
                id="kms-cand-select"
                required
                value={newReviewer.pengguna_id}
                onChange={(e) => setNewReviewer((p) => ({ ...p, pengguna_id: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
              >
                {candidates.length === 0 && <option value="">Tidak ada kandidat tersedia</option>}
                {candidates.map((c) => (
                  <option key={c.pengguna_id} value={c.pengguna_id}>
                    {c.nama_lengkap} ({c.nip})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="kms-cand-exp" className="block text-xs font-bold text-[#1D315F] mb-1">Bidang Keahlian</label>
              <input
                id="kms-cand-exp"
                type="text"
                value={newReviewer.expertise_area}
                onChange={(e) => setNewReviewer((p) => ({ ...p, expertise_area: e.target.value }))}
                placeholder="Contoh: Manajemen Kepegawaian, SPBE"
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-sm font-semibold"
            >
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              <span>Tetapkan Reviewer</span>
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {reviewers.map((rev) => (
              <div key={rev.kms_reviewer_id} className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-[#1D315F]">{rev.pengguna?.nama_lengkap || '-'}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${rev.is_active ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-700'}`}>
                      {rev.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5563] mt-1">
                    NIP: {rev.pengguna?.nip} | Bidang: {rev.expertise_area || 'Umum'} | {rev.pengguna?.unit_kerja || '-'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleReviewer(rev)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#1D315F]"
                >
                  {rev.is_active ? <UserX className="w-3.5 h-3.5" aria-hidden="true" /> : <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{rev.is_active ? 'Nonaktifkan' : 'Aktifkan'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
