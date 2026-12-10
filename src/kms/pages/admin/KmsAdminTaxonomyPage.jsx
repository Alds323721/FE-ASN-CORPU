import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react';
import kmsApi from '../../services/kmsApi';
import KmsAdminHeader from '../../components/KmsAdminHeader';
import KmsAdminDialog from '../../components/KmsAdminDialog';
import { KmsEmptyState, KmsErrorState, KmsLoadingSkeleton } from '../../components/KmsStateFeedback';

const TAXONOMY_TABS = [
  { key: 'categories', label: 'Kategori Pengetahuan', Icon: FolderKanban },
  { key: 'reviewers', label: 'Roster Reviewer SME', Icon: Users },
];

export default function KmsAdminTaxonomyPage({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [candidateSearch, setCandidateSearch] = useState('');
  const [debouncedCandidateSearch, setDebouncedCandidateSearch] = useState('');
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  const [catSearch, setCatSearch] = useState('');
  const [catStatusFilter, setCatStatusFilter] = useState('all');
  const [revSearch, setRevSearch] = useState('');
  const [revStatusFilter, setRevStatusFilter] = useState('all');

  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [newReviewer, setNewReviewer] = useState({ pengguna_id: '', expertise_area: '' });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [submittingCategory, setSubmittingCategory] = useState(false);
  const [submittingReviewer, setSubmittingReviewer] = useState(false);
  const [busyRowKey, setBusyRowKey] = useState('');

  // Modal states
  const [editCatModal, setEditCatModal] = useState({
    open: false,
    categoryId: null,
    name: '',
    description: '',
    saving: false,
    error: '',
  });
  const [deleteCatModal, setDeleteCatModal] = useState({
    open: false,
    category: null,
    deleting: false,
  });
  const [editRevModal, setEditRevModal] = useState({
    open: false,
    reviewerId: null,
    reviewerName: '',
    expertise_area: '',
    saving: false,
    error: '',
  });

  const taxonomyReqIdRef = useRef(0);
  const candReqIdRef = useRef(0);
  const tabRefs = useRef([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCandidateSearch(candidateSearch.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [candidateSearch]);

  const loadTaxonomy = useCallback(async (isInitial = false) => {
    const reqId = ++taxonomyReqIdRef.current;
    if (isInitial) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    setError('');
    try {
      const [catRes, revRes] = await Promise.all([
        kmsApi.getAdminCategories(),
        kmsApi.getAdminReviewers(),
      ]);
      if (reqId !== taxonomyReqIdRef.current) return;
      setCategories(catRes?.data?.data || []);
      setReviewers(revRes?.data?.data || []);
    } catch (err) {
      if (reqId !== taxonomyReqIdRef.current) return;
      setError(err?.response?.data?.message || 'Gagal memuat kategori dan daftar reviewer.');
    } finally {
      if (reqId === taxonomyReqIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  const loadCandidates = useCallback(async (queryText) => {
    const reqId = ++candReqIdRef.current;
    setLoadingCandidates(true);
    try {
      const candRes = await kmsApi.getReviewerCandidates(queryText);
      if (reqId !== candReqIdRef.current) return;
      const candList = candRes?.data?.data || [];
      setCandidates(candList);
      setNewReviewer((prev) => {
        if (prev.pengguna_id && candList.some((c) => c.pengguna_id === prev.pengguna_id)) {
          return prev;
        }
        return { ...prev, pengguna_id: candList[0]?.pengguna_id || '' };
      });
    } catch {
      if (reqId !== candReqIdRef.current) return;
      setCandidates([]);
      setNewReviewer((prev) => ({ ...prev, pengguna_id: '' }));
    } finally {
      if (reqId === candReqIdRef.current) {
        setLoadingCandidates(false);
      }
    }
  }, []);

  useEffect(() => {
    loadTaxonomy(true);
  }, [loadTaxonomy]);

  useEffect(() => {
    loadCandidates(debouncedCandidateSearch);
  }, [debouncedCandidateSearch, loadCandidates]);

  const handleRefreshAll = async () => {
    await Promise.all([loadTaxonomy(false), loadCandidates(debouncedCandidateSearch)]);
  };

  const handleTabKeyDown = (e, idx) => {
    const count = TAXONOMY_TABS.length;
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    else return;

    e.preventDefault();
    setActiveTab(TAXONOMY_TABS[nextIdx].key);
    tabRefs.current[nextIdx]?.focus();
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    const trimmedName = newCategory.name.trim();
    if (trimmedName.length < 3) {
      setFeedback({ type: 'error', message: 'Nama kategori minimal 3 karakter.' });
      return;
    }
    setSubmittingCategory(true);
    setFeedback({ type: '', message: '' });
    try {
      await kmsApi.createCategory({
        name: trimmedName,
        description: newCategory.description.trim() || null,
      });
      setNewCategory({ name: '', description: '' });
      setFeedback({ type: 'success', message: `Kategori "${trimmedName}" berhasil ditambahkan.` });
      await loadTaxonomy(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Gagal menambah kategori.',
      });
    } finally {
      setSubmittingCategory(false);
    }
  };

  const handleSaveCategoryEdit = async (e) => {
    e.preventDefault();
    const trimmedName = editCatModal.name.trim();
    if (trimmedName.length < 3) {
      setEditCatModal((p) => ({ ...p, error: 'Nama kategori minimal 3 karakter.' }));
      return;
    }
    setEditCatModal((p) => ({ ...p, saving: true, error: '' }));
    try {
      await kmsApi.updateCategory(editCatModal.categoryId, {
        name: trimmedName,
        description: editCatModal.description.trim() || null,
      });
      setEditCatModal({ open: false, categoryId: null, name: '', description: '', saving: false, error: '' });
      setFeedback({ type: 'success', message: `Kategori "${trimmedName}" berhasil diperbarui.` });
      await loadTaxonomy(false);
    } catch (err) {
      setEditCatModal((p) => ({
        ...p,
        saving: false,
        error: err?.response?.data?.message || 'Gagal memperbarui kategori.',
      }));
    }
  };

  const handleToggleCategory = async (cat) => {
    const key = `cat-${cat.category_id}`;
    setBusyRowKey(key);
    setFeedback({ type: '', message: '' });
    try {
      await kmsApi.updateCategory(cat.category_id, { is_active: !cat.is_active });
      setFeedback({
        type: 'success',
        message: `Kategori "${cat.name}" ${cat.is_active ? 'dinonaktifkan' : 'diaktifkan'}.`,
      });
      await loadTaxonomy(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Gagal memperbarui kategori.',
      });
    } finally {
      setBusyRowKey('');
    }
  };

  const handleConfirmDeleteCategory = async () => {
    const cat = deleteCatModal.category;
    if (!cat) return;
    setDeleteCatModal((p) => ({ ...p, deleting: true }));
    setFeedback({ type: '', message: '' });
    try {
      await kmsApi.deleteCategory(cat.category_id);
      setDeleteCatModal({ open: false, category: null, deleting: false });
      setFeedback({ type: 'success', message: `Kategori "${cat.name}" berhasil dihapus.` });
      await loadTaxonomy(false);
    } catch (err) {
      setDeleteCatModal({ open: false, category: null, deleting: false });
      setFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Kategori masih digunakan oleh aset pengetahuan.',
      });
    }
  };

  const handleAddReviewer = async (e) => {
    e.preventDefault();
    if (!newReviewer.pengguna_id) {
      setFeedback({ type: 'error', message: 'Pilih ASN kandidat terlebih dahulu.' });
      return;
    }
    setSubmittingReviewer(true);
    setFeedback({ type: '', message: '' });
    try {
      await kmsApi.addReviewer({
        pengguna_id: newReviewer.pengguna_id,
        expertise_area: newReviewer.expertise_area.trim() || null,
      });
      setNewReviewer({ pengguna_id: '', expertise_area: '' });
      setFeedback({ type: 'success', message: 'Reviewer SME berhasil ditambahkan.' });
      await Promise.all([loadTaxonomy(false), loadCandidates(debouncedCandidateSearch)]);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Gagal menambahkan reviewer.',
      });
    } finally {
      setSubmittingReviewer(false);
    }
  };

  const handleSaveReviewerEdit = async (e) => {
    e.preventDefault();
    setEditRevModal((p) => ({ ...p, saving: true, error: '' }));
    try {
      await kmsApi.updateReviewer(editRevModal.reviewerId, {
        expertise_area: editRevModal.expertise_area.trim() || null,
      });
      setEditRevModal({ open: false, reviewerId: null, reviewerName: '', expertise_area: '', saving: false, error: '' });
      setFeedback({ type: 'success', message: 'Bidang keahlian Reviewer SME berhasil diperbarui.' });
      await loadTaxonomy(false);
    } catch (err) {
      setEditRevModal((p) => ({
        ...p,
        saving: false,
        error: err?.response?.data?.message || 'Gagal memperbarui bidang keahlian reviewer.',
      }));
    }
  };

  const handleToggleReviewer = async (rev) => {
    const key = `rev-${rev.kms_reviewer_id}`;
    setBusyRowKey(key);
    setFeedback({ type: '', message: '' });
    try {
      await kmsApi.updateReviewer(rev.kms_reviewer_id, { is_active: !rev.is_active });
      setFeedback({
        type: 'success',
        message: `Reviewer "${rev.pengguna?.nama_lengkap || 'SME'}" ${rev.is_active ? 'dinonaktifkan' : 'diaktifkan'}.`,
      });
      await loadTaxonomy(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Gagal mengubah status reviewer.',
      });
    } finally {
      setBusyRowKey('');
    }
  };

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    return categories.filter((cat) => {
      if (catStatusFilter === 'active' && !cat.is_active) return false;
      if (catStatusFilter === 'inactive' && cat.is_active) return false;
      if (q) {
        const matchName = (cat.name || '').toLowerCase().includes(q);
        const matchDesc = (cat.description || '').toLowerCase().includes(q);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [categories, catSearch, catStatusFilter]);

  const filteredReviewers = useMemo(() => {
    const q = revSearch.trim().toLowerCase();
    return reviewers.filter((rev) => {
      if (revStatusFilter === 'active' && !rev.is_active) return false;
      if (revStatusFilter === 'inactive' && rev.is_active) return false;
      if (q) {
        const matchName = (rev.pengguna?.nama_lengkap || '').toLowerCase().includes(q);
        const matchNip = (rev.pengguna?.nip || '').toLowerCase().includes(q);
        const matchExp = (rev.expertise_area || '').toLowerCase().includes(q);
        const matchUnit = (rev.pengguna?.unit_kerja || '').toLowerCase().includes(q);
        if (!matchName && !matchNip && !matchExp && !matchUnit) return false;
      }
      return true;
    });
  }, [reviewers, revSearch, revStatusFilter]);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.pengguna_id === newReviewer.pengguna_id) || null,
    [candidates, newReviewer.pengguna_id]
  );

  const activeCategoriesCount = useMemo(() => categories.filter((c) => c.is_active).length, [categories]);
  const activeReviewersCount = useMemo(() => reviewers.filter((r) => r.is_active).length, [reviewers]);

  return (
    <div className="bg-[#F8FAFC] min-h-full pb-12">
      <KmsAdminHeader
        title="Kategori dan Roster Reviewer SME"
        description="Kelola taksonomi kategori pengetahuan serta daftar ASN / ahli yang berwenang memvalidasi substansi materi."
        currentPath="/kms/admin/categories"
        onNavigate={onNavigate}
        actions={
          <button
            type="button"
            disabled={refreshing || loading}
            onClick={handleRefreshAll}
            className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'motion-safe:animate-spin' : ''}`} aria-hidden="true" />
            <span>{refreshing ? 'Menyegarkan...' : 'Segarkan Data'}</span>
          </button>
        }
      />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
        {/* Accessible Tablist Switcher */}
        <div className="border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Kelola taksonomi dan reviewer SME"
            className="kms-tablist -mb-px gap-2"
          >
            {TAXONOMY_TABS.map((tab, idx) => {
              const Icon = tab.Icon;
              const isSelected = activeTab === tab.key;
              const totalCount = tab.key === 'categories' ? categories.length : reviewers.length;
              const activeCount = tab.key === 'categories' ? activeCategoriesCount : activeReviewersCount;
              return (
                <button
                  key={tab.key}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`kms-taxonomy-tab-${tab.key}`}
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveTab(tab.key)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`kms-tab inline-flex items-center gap-2 min-h-[46px] px-4 text-sm font-bold whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'text-[#1D315F]'
                      : 'text-[#4B5563] hover:text-[#1D315F]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#0369A1]' : 'text-[#4B5563]'}`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                      isSelected
                        ? 'bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]'
                        : 'bg-[#F1F5F9] text-[#4B5563]'
                    }`}
                  >
                    {totalCount} ({activeCount} aktif)
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {feedback.message && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold flex items-center justify-between gap-3 ${
              feedback.type === 'error'
                ? 'border-red-200 bg-[#FEF2F2] text-[#991B1B]'
                : 'border-emerald-200 bg-[#ECFDF5] text-[#065F46]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {feedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback({ type: '', message: '' })}
              aria-label="Tutup pesan status"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {loading && <KmsLoadingSkeleton message="Memuat data master kategori dan reviewer..." count={3} />}
        {!loading && error && <KmsErrorState message={error} onRetry={() => loadTaxonomy(true)} />}

        {/* Tabpanel: Categories */}
        {!loading && !error && activeTab === 'categories' && (
          <div
            role="tabpanel"
            aria-labelledby="kms-taxonomy-tab-categories"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start kms-reveal"
          >
            <form
              onSubmit={handleCreateCategory}
              aria-labelledby="kms-add-category-heading"
              className="lg:col-span-4 rounded-2xl border border-[#E5E7EB] border-t-2 border-t-[#1D315F] bg-white p-5 space-y-4 lg:sticky lg:top-24"
            >
              <div>
                <h2 id="kms-add-category-heading" className="text-base font-extrabold text-[#1D315F]">
                  Tambah Kategori Baru
                </h2>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Kategori aktif akan langsung tersedia pada formulir kontribusi dan katalog publik.
                </p>
              </div>

              <div>
                <label htmlFor="kms-cat-name" className="block text-xs font-bold text-[#1D315F] mb-1">
                  Nama Kategori <span aria-hidden="true">*</span>
                </label>
                <p id="kms-cat-name-hint" className="text-[11px] text-[#4B5563] mb-1">
                  Minimal 3 karakter, maksimal 120 karakter.
                </p>
                <input
                  id="kms-cat-name"
                  name="category_name"
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  aria-describedby="kms-cat-name-hint"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Contoh: Pelayanan Publik Digital"
                  className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827]"
                />
              </div>

              <div>
                <label htmlFor="kms-cat-desc" className="block text-xs font-bold text-[#1D315F] mb-1">
                  Deskripsi
                </label>
                <textarea
                  id="kms-cat-desc"
                  name="category_description"
                  rows={3}
                  maxLength={1000}
                  value={newCategory.description}
                  onChange={(e) => setNewCategory((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Jelaskan cakupan topik pengetahuan untuk kategori ini..."
                  className="kms-field-control w-full p-3 rounded-lg border bg-white text-sm text-[#111827]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingCategory}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] disabled:opacity-60 transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{submittingCategory ? 'Menyimpan...' : 'Simpan Kategori'}</span>
              </button>
            </form>

            <div className="lg:col-span-8 space-y-4">
              <div role="search" aria-label="Filter daftar kategori">
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <label htmlFor="kms-cat-list-search" className="sr-only">Cari kategori</label>
                    <Search className="w-4 h-4 text-[#4B5563] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      id="kms-cat-list-search"
                      type="search"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={catSearch}
                      onChange={(e) => setCatSearch(e.target.value)}
                      placeholder="Cari nama atau deskripsi kategori..."
                      className="kms-field-control w-full min-h-[44px] pl-9 pr-3 rounded-lg border bg-white text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-1.5" role="group" aria-label="Filter status kategori">
                    {[
                      { value: 'all', label: 'Semua' },
                      { value: 'active', label: 'Aktif' },
                      { value: 'inactive', label: 'Nonaktif' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={catStatusFilter === opt.value}
                        onClick={() => setCatStatusFilter(opt.value)}
                        className={`min-h-[44px] px-3 rounded-lg border text-xs font-semibold transition-colors ${
                          catStatusFilter === opt.value
                            ? 'bg-[#1D315F] text-white border-[#1D315F]'
                            : 'bg-[#F8FAFC] text-[#1D315F] border-[#E5E7EB] hover:border-[#0369A1]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredCategories.length === 0 ? (
                <KmsEmptyState
                  title={categories.length === 0 ? 'Belum ada kategori pengetahuan' : 'Kategori tidak ditemukan'}
                  description={
                    categories.length === 0
                      ? 'Tambahkan kategori pertama melalui formulir di samping untuk mulai mengelompokkan materi KMS.'
                      : 'Tidak ada kategori yang sesuai dengan kata kunci atau filter status saat ini.'
                  }
                  actionLabel={categories.length > 0 ? 'Reset Filter Kategori' : undefined}
                  onAction={
                    categories.length > 0
                      ? () => {
                          setCatSearch('');
                          setCatStatusFilter('all');
                        }
                      : undefined
                  }
                />
              ) : (
                <div className="space-y-3">
                  {filteredCategories.map((cat) => {
                    const rowKey = `cat-${cat.category_id}`;
                    const isBusy = busyRowKey === rowKey;
                    const usageCount = Number(cat.knowledge_count) || 0;
                    return (
                      <article
                        key={cat.category_id}
                        className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#CBD5E1] transition-colors"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm sm:text-base font-bold text-[#1D315F]">{cat.name}</h3>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                                cat.is_active
                                  ? 'bg-[#ECFDF5] text-[#065F46] border-emerald-200'
                                  : 'bg-slate-100 text-slate-700 border-slate-300'
                              }`}
                            >
                              {cat.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                            <span className="kms-mono text-xs font-semibold text-[#4B5563] tabular-nums">
                              {usageCount} pengetahuan
                            </span>
                          </div>
                          <p className="text-xs text-[#4B5563] leading-relaxed">
                            {cat.description || 'Belum ada deskripsi kategori.'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              setEditCatModal({
                                open: true,
                                categoryId: cat.category_id,
                                name: cat.name || '',
                                description: cat.description || '',
                                saving: false,
                                error: '',
                              })
                            }
                            aria-label={`Ubah kategori ${cat.name}`}
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1D315F] hover:border-[#0369A1] hover:text-[#0369A1] disabled:opacity-60 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Ubah</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleCategory(cat)}
                            className="min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#1D315F] hover:border-[#1D315F] disabled:opacity-60 transition-colors"
                          >
                            {isBusy ? 'Memproses...' : cat.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy || usageCount > 0}
                            onClick={() => setDeleteCatModal({ open: true, category: cat, deleting: false })}
                            aria-label={
                              usageCount > 0
                                ? `Kategori ${cat.name} tidak dapat dihapus karena masih memiliki ${usageCount} pengetahuan`
                                : `Hapus kategori ${cat.name}`
                            }
                            title={
                              usageCount > 0
                                ? 'Kategori masih digunakan oleh aset pengetahuan. Nonaktifkan alih-alih menghapus.'
                                : `Hapus kategori ${cat.name}`
                            }
                            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-red-200 bg-white text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-40 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tabpanel: Reviewer SME */}
        {!loading && !error && activeTab === 'reviewers' && (
          <div
            role="tabpanel"
            aria-labelledby="kms-taxonomy-tab-reviewers"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start kms-reveal"
          >
            <form
              onSubmit={handleAddReviewer}
              aria-labelledby="kms-add-reviewer-heading"
              className="lg:col-span-4 rounded-2xl border border-[#E5E7EB] border-t-2 border-t-[#006A63] bg-white p-5 space-y-4 lg:sticky lg:top-24"
            >
              <div>
                <h2 id="kms-add-reviewer-heading" className="text-base font-extrabold text-[#1D315F]">
                  Angkat Reviewer SME
                </h2>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Cari pegawai ASN aktif untuk diberikan kewenangan menilai substansi materi KMS.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="kms-cand-search" className="block text-xs font-bold text-[#1D315F]">
                    Cari Nama / NIP / Unit Kerja ASN
                  </label>
                  {loadingCandidates && (
                    <span role="status" className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0369A1]">
                      <span className="kms-spinner-sm" aria-hidden="true" />
                      <span>Mencari...</span>
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#4B5563] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="kms-cand-search"
                    type="search"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={candidateSearch}
                    onChange={(e) => setCandidateSearch(e.target.value)}
                    placeholder="Ketik nama, NIP, atau OPD..."
                    className="kms-field-control w-full min-h-[44px] pl-9 pr-3 rounded-lg border bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="kms-cand-select" className="block text-xs font-bold text-[#1D315F]">
                    Pilih ASN <span aria-hidden="true">*</span>
                  </label>
                  <span className="text-[11px] font-semibold text-[#4B5563] tabular-nums">
                    {candidates.length} kandidat
                  </span>
                </div>
                <select
                  id="kms-cand-select"
                  name="reviewer_pengguna_id"
                  required
                  value={newReviewer.pengguna_id}
                  onChange={(e) => setNewReviewer((p) => ({ ...p, pengguna_id: e.target.value }))}
                  className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827]"
                >
                  {candidates.length === 0 && <option value="">Tidak ada kandidat tersedia</option>}
                  {candidates.map((c) => (
                    <option key={c.pengguna_id} value={c.pengguna_id}>
                      {c.nama_lengkap} ({c.nip})
                    </option>
                  ))}
                </select>

                {selectedCandidate && (
                  <div className="mt-2 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs space-y-0.5">
                    <p className="font-bold text-[#1D315F]">{selectedCandidate.nama_lengkap}</p>
                    <p className="kms-mono text-[#4B5563]">NIP: {selectedCandidate.nip}</p>
                    <p className="text-[#4B5563]">
                      {selectedCandidate.jabatan || 'ASN'} | {selectedCandidate.unit_kerja || '-'}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="kms-cand-exp" className="block text-xs font-bold text-[#1D315F] mb-1">
                  Bidang Keahlian
                </label>
                <input
                  id="kms-cand-exp"
                  name="expertise_area"
                  type="text"
                  maxLength={200}
                  value={newReviewer.expertise_area}
                  onChange={(e) => setNewReviewer((p) => ({ ...p, expertise_area: e.target.value }))}
                  placeholder="Contoh: Manajemen Kepegawaian, SPBE"
                  className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReviewer || !newReviewer.pengguna_id}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] disabled:opacity-60 transition-colors"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>{submittingReviewer ? 'Menetapkan...' : 'Tetapkan Reviewer'}</span>
              </button>
            </form>

            <div className="lg:col-span-8 space-y-4">
              <div role="search" aria-label="Filter daftar reviewer SME">
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <label htmlFor="kms-rev-list-search" className="sr-only">Cari reviewer SME</label>
                    <Search className="w-4 h-4 text-[#4B5563] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      id="kms-rev-list-search"
                      type="search"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={revSearch}
                      onChange={(e) => setRevSearch(e.target.value)}
                      placeholder="Cari nama, NIP, bidang keahlian, atau unit kerja..."
                      className="kms-field-control w-full min-h-[44px] pl-9 pr-3 rounded-lg border bg-white text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-1.5" role="group" aria-label="Filter status reviewer">
                    {[
                      { value: 'all', label: 'Semua' },
                      { value: 'active', label: 'Aktif' },
                      { value: 'inactive', label: 'Nonaktif' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={revStatusFilter === opt.value}
                        onClick={() => setRevStatusFilter(opt.value)}
                        className={`min-h-[44px] px-3 rounded-lg border text-xs font-semibold transition-colors ${
                          revStatusFilter === opt.value
                            ? 'bg-[#1D315F] text-white border-[#1D315F]'
                            : 'bg-[#F8FAFC] text-[#1D315F] border-[#E5E7EB] hover:border-[#0369A1]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredReviewers.length === 0 ? (
                <KmsEmptyState
                  title={reviewers.length === 0 ? 'Belum ada Reviewer SME terdaftar' : 'Reviewer SME tidak ditemukan'}
                  description={
                    reviewers.length === 0
                      ? 'Gunakan formulir Angkat Reviewer SME di samping untuk menunjuk pegawai ASN sebagai validator substansi.'
                      : 'Tidak ada reviewer yang cocok dengan kata kunci atau filter status saat ini.'
                  }
                  actionLabel={reviewers.length > 0 ? 'Reset Filter Reviewer' : undefined}
                  onAction={
                    reviewers.length > 0
                      ? () => {
                          setRevSearch('');
                          setRevStatusFilter('all');
                        }
                      : undefined
                  }
                />
              ) : (
                <div className="space-y-3">
                  {filteredReviewers.map((rev) => {
                    const rowKey = `rev-${rev.kms_reviewer_id}`;
                    const isBusy = busyRowKey === rowKey;
                    return (
                      <article
                        key={rev.kms_reviewer_id}
                        className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#CBD5E1] transition-colors"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm sm:text-base font-bold text-[#1D315F]">
                              {rev.pengguna?.nama_lengkap || '-'}
                            </h3>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                                rev.is_active
                                  ? 'bg-[#ECFDF5] text-[#065F46] border-emerald-200'
                                  : 'bg-slate-100 text-slate-700 border-slate-300'
                              }`}
                            >
                              {rev.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </div>
                          <p className="text-xs text-[#4B5563]">
                            <span className="kms-mono">NIP: {rev.pengguna?.nip || '-'}</span> | Bidang:{' '}
                            <strong className="text-[#1D315F]">{rev.expertise_area || 'Umum'}</strong>
                          </p>
                          <p className="text-xs text-[#4B5563]">
                            {rev.pengguna?.jabatan ? `${rev.pengguna.jabatan} | ` : ''}
                            {rev.pengguna?.unit_kerja || '-'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              setEditRevModal({
                                open: true,
                                reviewerId: rev.kms_reviewer_id,
                                reviewerName: rev.pengguna?.nama_lengkap || 'Reviewer SME',
                                expertise_area: rev.expertise_area || '',
                                saving: false,
                                error: '',
                              })
                            }
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1D315F] hover:border-[#0369A1] hover:text-[#0369A1] disabled:opacity-60 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Ubah Bidang</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleReviewer(rev)}
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#1D315F] hover:border-[#1D315F] disabled:opacity-60 transition-colors"
                          >
                            {rev.is_active ? (
                              <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{isBusy ? 'Memproses...' : rev.is_active ? 'Nonaktifkan' : 'Aktifkan'}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Edit Category Dialog */}
      <KmsAdminDialog
        open={editCatModal.open}
        onClose={() => setEditCatModal((p) => ({ ...p, open: false }))}
        title="Ubah Kategori Pengetahuan"
        description="Perbarui nama atau deskripsi kategori tanpa memengaruhi aset pengetahuan yang sudah terhubung."
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditCatModal((p) => ({ ...p, open: false }))}
              className="min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F]"
            >
              Batal
            </button>
            <button
              type="submit"
              form="kms-edit-cat-form"
              disabled={editCatModal.saving}
              className="min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] disabled:opacity-60"
            >
              {editCatModal.saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </>
        }
      >
        <form id="kms-edit-cat-form" onSubmit={handleSaveCategoryEdit} className="space-y-4">
          {editCatModal.error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-[#FEF2F2] p-3 text-xs font-semibold text-[#991B1B]">
              {editCatModal.error}
            </div>
          )}
          <div>
            <label htmlFor="kms-edit-cat-name" className="block text-xs font-bold text-[#1D315F] mb-1">
              Nama Kategori <span aria-hidden="true">*</span>
            </label>
            <input
              id="kms-edit-cat-name"
              type="text"
              autoFocus
              required
              minLength={3}
              maxLength={120}
              value={editCatModal.name}
              onChange={(e) => setEditCatModal((p) => ({ ...p, name: e.target.value, error: '' }))}
              className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm"
            />
          </div>
          <div>
            <label htmlFor="kms-edit-cat-desc" className="block text-xs font-bold text-[#1D315F] mb-1">
              Deskripsi
            </label>
            <textarea
              id="kms-edit-cat-desc"
              rows={3}
              maxLength={1000}
              value={editCatModal.description}
              onChange={(e) => setEditCatModal((p) => ({ ...p, description: e.target.value }))}
              className="kms-field-control w-full p-3 rounded-lg border bg-white text-sm"
            />
          </div>
        </form>
      </KmsAdminDialog>

      {/* Confirm Delete Category Dialog */}
      <KmsAdminDialog
        open={deleteCatModal.open}
        onClose={() => setDeleteCatModal({ open: false, category: null, deleting: false })}
        title="Hapus Kategori Pengetahuan"
        description="Tindakan ini akan menghapus kategori yang belum memiliki materi terhubung."
        footer={
          <>
            <button
              type="button"
              autoFocus
              onClick={() => setDeleteCatModal({ open: false, category: null, deleting: false })}
              className="min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F]"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={deleteCatModal.deleting}
              onClick={handleConfirmDeleteCategory}
              className="min-h-[44px] px-4 rounded-lg bg-[#B91C1C] text-white text-sm font-semibold hover:bg-red-800 disabled:opacity-60"
            >
              {deleteCatModal.deleting ? 'Menghapus...' : 'Ya, Hapus Kategori'}
            </button>
          </>
        }
      >
        <p className="text-sm text-[#111827] leading-relaxed">
          Apakah Anda yakin ingin menghapus kategori{' '}
          <strong className="text-[#1D315F]">{deleteCatModal.category?.name}</strong>?
        </p>
      </KmsAdminDialog>

      {/* Edit Reviewer Expertise Dialog */}
      <KmsAdminDialog
        open={editRevModal.open}
        onClose={() => setEditRevModal((p) => ({ ...p, open: false }))}
        title="Ubah Bidang Keahlian Reviewer SME"
        description={`Perbarui bidang keahlian untuk ${editRevModal.reviewerName}.`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditRevModal((p) => ({ ...p, open: false }))}
              className="min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F]"
            >
              Batal
            </button>
            <button
              type="submit"
              form="kms-edit-rev-form"
              disabled={editRevModal.saving}
              className="min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] disabled:opacity-60"
            >
              {editRevModal.saving ? 'Menyimpan...' : 'Simpan Keahlian'}
            </button>
          </>
        }
      >
        <form id="kms-edit-rev-form" onSubmit={handleSaveReviewerEdit} className="space-y-4">
          {editRevModal.error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-[#FEF2F2] p-3 text-xs font-semibold text-[#991B1B]">
              {editRevModal.error}
            </div>
          )}
          <div>
            <label htmlFor="kms-edit-rev-exp" className="block text-xs font-bold text-[#1D315F] mb-1">
              Bidang Keahlian
            </label>
            <input
              id="kms-edit-rev-exp"
              type="text"
              autoFocus
              maxLength={200}
              value={editRevModal.expertise_area}
              onChange={(e) => setEditRevModal((p) => ({ ...p, expertise_area: e.target.value, error: '' }))}
              placeholder="Contoh: Tata Kelola SPBE, Keamanan Informasi"
              className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm"
            />
          </div>
        </form>
      </KmsAdminDialog>
    </div>
  );
}
