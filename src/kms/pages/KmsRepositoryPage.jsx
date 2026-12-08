import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, Search, X } from 'lucide-react';
import kmsApi from '../services/kmsApi';
import KnowledgeCard from '../components/KnowledgeCard';
import { KmsEmptyState, KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const readFiltersFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get('q') || '',
    category: params.get('category') || '',
    content_type: params.get('content_type') || '',
    year: params.get('year') || '',
    unit_kerja: params.get('unit_kerja') || '',
    tag: params.get('tag') || '',
    sort: params.get('sort') === 'popular' ? 'popular' : 'latest',
    page: Math.max(1, parseInt(params.get('page') || '1', 10) || 1),
  };
};

export default function KmsRepositoryPage({ onNavigate }) {
  const [filters, setFilters] = useState(readFiltersFromUrl);
  const [searchInput, setSearchInput] = useState(() => readFiltersFromUrl().q);
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
    available_years: [],
    available_unit_kerjas: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    kmsApi.getCategories()
      .then((res) => setCategories(res?.data?.data || []))
      .catch(() => {});
  }, []);

  const syncUrl = (nextFilters) => {
    const params = new URLSearchParams();
    if (nextFilters.q) params.set('q', nextFilters.q);
    if (nextFilters.category) params.set('category', nextFilters.category);
    if (nextFilters.content_type) params.set('content_type', nextFilters.content_type);
    if (nextFilters.year) params.set('year', nextFilters.year);
    if (nextFilters.unit_kerja) params.set('unit_kerja', nextFilters.unit_kerja);
    if (nextFilters.tag) params.set('tag', nextFilters.tag);
    if (nextFilters.sort && nextFilters.sort !== 'latest') params.set('sort', nextFilters.sort);
    if (nextFilters.page > 1) params.set('page', String(nextFilters.page));
    const qs = params.toString();
    const target = qs ? `/kms/repository?${qs}` : '/kms/repository';
    window.history.replaceState({ route: 'kms' }, '', target);
  };

  const fetchCatalog = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const cleanParams = { page: activeFilters.page, per_page: 12, sort: activeFilters.sort };
      if (activeFilters.q) cleanParams.q = activeFilters.q;
      if (activeFilters.category) cleanParams.category = activeFilters.category;
      if (activeFilters.content_type) cleanParams.content_type = activeFilters.content_type;
      if (activeFilters.year) cleanParams.year = activeFilters.year;
      if (activeFilters.unit_kerja) cleanParams.unit_kerja = activeFilters.unit_kerja;
      if (activeFilters.tag) cleanParams.tag = activeFilters.tag;

      const res = await kmsApi.getRepository(cleanParams);
      setItems(res?.data?.data || []);
      setMeta((prev) => ({
        ...prev,
        ...(res?.data?.meta || {}),
      }));
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat katalog repository pengetahuan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncUrl(filters);
    fetchCatalog(filters);
  }, [filters, fetchCatalog]);

  const updateFilter = (patch) => {
    setFilters((prev) => ({
      ...prev,
      ...patch,
      page: patch.page ?? 1,
    }));
  };

  const resetAllFilters = () => {
    setSearchInput('');
    setFilters({
      q: '',
      category: '',
      content_type: '',
      year: '',
      unit_kerja: '',
      tag: '',
      sort: 'latest',
      page: 1,
    });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter({ q: searchInput.trim() });
  };

  const renderFilterControls = () => (
    <div className="space-y-5">
      <div>
        <label htmlFor="kms-filter-category" className="block text-xs font-bold uppercase tracking-wider text-[#1D315F] mb-2">
          Kategori
        </label>
        <select
          id="kms-filter-category"
          value={filters.category}
          onChange={(e) => updateFilter({ category: e.target.value })}
          className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827]"
        >
          <option value="">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat.category_id} value={cat.slug}>
              {cat.name} ({cat.published_count ?? 0})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="kms-filter-type" className="block text-xs font-bold uppercase tracking-wider text-[#1D315F] mb-2">
          Jenis Konten
        </label>
        <select
          id="kms-filter-type"
          value={filters.content_type}
          onChange={(e) => updateFilter({ content_type: e.target.value })}
          className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827]"
        >
          <option value="">Semua Jenis</option>
          <option value="pdf">Dokumen PDF</option>
          <option value="video">Video Pembelajaran</option>
          <option value="article">Artikel / Teks</option>
          <option value="external_link">Tautan Eksternal</option>
        </select>
      </div>

      <div>
        <label htmlFor="kms-filter-year" className="block text-xs font-bold uppercase tracking-wider text-[#1D315F] mb-2">
          Tahun Publikasi
        </label>
        <select
          id="kms-filter-year"
          value={filters.year}
          onChange={(e) => updateFilter({ year: e.target.value })}
          className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827]"
        >
          <option value="">Semua Tahun</option>
          {(meta.available_years || []).map((yr) => (
            <option key={yr} value={String(yr)}>
              {yr}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="kms-filter-opd" className="block text-xs font-bold uppercase tracking-wider text-[#1D315F] mb-2">
          Instansi / Unit Kerja
        </label>
        <select
          id="kms-filter-opd"
          value={filters.unit_kerja}
          onChange={(e) => updateFilter({ unit_kerja: e.target.value })}
          className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827]"
        >
          <option value="">Semua Unit Kerja</option>
          {(meta.available_unit_kerjas || []).map((opd) => (
            <option key={opd} value={opd}>
              {opd}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={resetAllFilters}
        className="w-full min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#4B5563] hover:text-[#1D315F] hover:border-[#1D315F] transition-colors"
      >
        Reset Semua Filter
      </button>
    </div>
  );

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="border-b border-[#E5E7EB] pb-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">Repository Pengetahuan</h1>
            <p className="text-sm text-[#4B5563] mt-1">
              Telusuri seluruh pengetahuan yang telah tervalidasi dan dipublikasikan.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="kms-repo-sort" className="text-xs font-semibold text-[#4B5563]">
              Urutkan
            </label>
            <select
              id="kms-repo-sort"
              value={filters.sort}
              onChange={(e) => updateFilter({ sort: e.target.value })}
              className="min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F]"
            >
              <option value="latest">Terbaru</option>
              <option value="popular">Terpopuler</option>
            </select>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <label htmlFor="kms-repo-search" className="sr-only">
              Cari pengetahuan di repository
            </label>
            <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              id="kms-repo-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari berdasarkan judul, ringkasan, kode dokumen, atau instansi..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] transition-colors"
            >
              Cari
            </button>
            <button
              type="button"
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-[#F4F7FB] text-sm font-semibold text-[#1D315F]"
            >
              <Filter className="w-4 h-4" aria-hidden="true" />
              <span>Filter</span>
            </button>
          </div>
        </form>

        {filters.tag && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F4F7FB] border border-[#E5E7EB] text-xs font-semibold text-[#1D315F]">
            <span>Tag aktif: #{filters.tag}</span>
            <button
              type="button"
              onClick={() => updateFilter({ tag: '' })}
              aria-label="Hapus filter tag"
              className="text-[#4B5563] hover:text-red-700"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {mobileFilterOpen && (
        <div className="lg:hidden rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-4">
          {renderFilterControls()}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-5 sticky top-24">
          <h2 className="text-sm font-bold text-[#1D315F] mb-4">Filter Katalog</h2>
          {renderFilterControls()}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {!loading && !error && (
            <p className="text-sm text-[#4B5563]">
              Menampilkan <span className="font-bold text-[#1D315F]">{items.length}</span> dari{' '}
              <span className="font-bold text-[#1D315F]">{meta.total ?? 0}</span> pengetahuan
            </p>
          )}

          {loading && <KmsLoadingSkeleton message="Mencari pengetahuan di repository..." count={6} />}

          {!loading && error && (
            <KmsErrorState message={error} onRetry={() => fetchCatalog(filters)} />
          )}

          {!loading && !error && items.length === 0 && (
            <KmsEmptyState
              title="Pengetahuan tidak ditemukan"
              description="Coba ubah kata kunci pencarian atau reset filter untuk melihat seluruh katalog aktif."
              actionLabel="Reset Filter"
              onAction={resetAllFilters}
            />
          )}

          {!loading && !error && items.length > 0 && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {items.map((item) => (
                  <KnowledgeCard key={item.knowledge_id} item={item} onNavigate={onNavigate} />
                ))}
              </div>

              {meta.last_page > 1 && (
                <nav aria-label="Navigasi halaman repository" className="flex items-center justify-between pt-4 border-t border-[#E5E7EB]">
                  <button
                    type="button"
                    disabled={meta.current_page <= 1}
                    onClick={() => updateFilter({ page: meta.current_page - 1 })}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] text-sm font-semibold text-[#1D315F] disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </button>
                  <span className="text-sm text-[#4B5563]">
                    Halaman <strong className="text-[#1D315F]">{meta.current_page}</strong> dari {meta.last_page}
                  </span>
                  <button
                    type="button"
                    disabled={meta.current_page >= meta.last_page}
                    onClick={() => updateFilter({ page: meta.current_page + 1 })}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] text-sm font-semibold text-[#1D315F] disabled:opacity-50"
                  >
                    <span>Berikutnya</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
