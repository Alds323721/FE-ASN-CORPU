import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Filter,
  LayoutGrid,
  Link2,
  List,
  PlayCircle,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import kmsApi from '../services/kmsApi';
import KnowledgeCard, { formatKmsDate } from '../components/KnowledgeCard';
import { ContentTypeBadge, VisibilityBadge } from '../components/StatusBadge';
import { KmsEmptyState, KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const CONTENT_TYPES = [
  { value: '', label: 'Semua Jenis', shortLabel: 'Semua', Icon: null },
  { value: 'pdf', label: 'Dokumen PDF', shortLabel: 'PDF', Icon: FileText },
  { value: 'video', label: 'Video Pembelajaran', shortLabel: 'Video', Icon: PlayCircle },
  { value: 'article', label: 'Artikel / Teks', shortLabel: 'Artikel', Icon: BookOpen },
  { value: 'external_link', label: 'Tautan Eksternal', shortLabel: 'Tautan', Icon: Link2 },
];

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

function buildPageNumbers(current, last) {
  if (last <= 5) {
    return Array.from({ length: last }, (_, i) => i + 1);
  }
  const pages = new Set([1, last, current, current - 1, current + 1]);
  return Array.from(pages)
    .filter((p) => p >= 1 && p <= last)
    .sort((a, b) => a - b);
}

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
  const [viewMode, setViewMode] = useState('grid');

  const viewToggleRefs = useRef([]);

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

  const handleClearSearch = () => {
    setSearchInput('');
    if (filters.q) {
      updateFilter({ q: '' });
    }
  };

  const activeFilterChips = useMemo(() => {
    const chips = [];
    if (filters.q) {
      chips.push({
        key: 'q',
        label: `Kata kunci: "${filters.q}"`,
        onRemove: () => {
          setSearchInput('');
          updateFilter({ q: '' });
        },
      });
    }
    if (filters.category) {
      const catObj = categories.find((c) => c.slug === filters.category);
      chips.push({
        key: 'category',
        label: `Kategori: ${catObj ? catObj.name : filters.category}`,
        onRemove: () => updateFilter({ category: '' }),
      });
    }
    if (filters.content_type) {
      const typeObj = CONTENT_TYPES.find((t) => t.value === filters.content_type);
      chips.push({
        key: 'content_type',
        label: `Jenis: ${typeObj ? typeObj.label : filters.content_type}`,
        onRemove: () => updateFilter({ content_type: '' }),
      });
    }
    if (filters.year) {
      chips.push({
        key: 'year',
        label: `Tahun: ${filters.year}`,
        onRemove: () => updateFilter({ year: '' }),
      });
    }
    if (filters.unit_kerja) {
      chips.push({
        key: 'unit_kerja',
        label: `Unit Kerja: ${filters.unit_kerja}`,
        onRemove: () => updateFilter({ unit_kerja: '' }),
      });
    }
    if (filters.tag) {
      chips.push({
        key: 'tag',
        label: `Tag: #${filters.tag}`,
        onRemove: () => updateFilter({ tag: '' }),
      });
    }
    return chips;
  }, [filters, categories]);

  const handleViewToolbarKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextIdx = idx === 0 ? 1 : 0;
      viewToggleRefs.current[nextIdx]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      viewToggleRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      viewToggleRefs.current[1]?.focus();
    }
  };

  const renderFilterControls = (idPrefix = 'desktop') => (
    <div className="space-y-6">
      {/* Interactive Category Facet List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-[#1D315F]">Kategori Pengetahuan</h3>
          {filters.category && (
            <button
              type="button"
              onClick={() => updateFilter({ category: '' })}
              className="text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        <div className="space-y-1" role="group" aria-label="Filter kategori">
          <button
            type="button"
            aria-pressed={filters.category === ''}
            onClick={() => updateFilter({ category: '' })}
            className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-sm flex items-center justify-between gap-2 transition-colors ${
              filters.category === ''
                ? 'bg-[#F0F9FF] text-[#1D315F] font-bold border border-[#BAE6FD]'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1D315F] border border-transparent'
            }`}
          >
            <span>Semua Kategori</span>
          </button>

          {categories.map((cat) => {
            const isSelected = filters.category === cat.slug;
            return (
              <button
                key={cat.category_id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFilter({ category: isSelected ? '' : cat.slug })}
                className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-sm flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? 'bg-[#F0F9FF] text-[#1D315F] font-bold border border-[#BAE6FD]'
                    : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1D315F] border border-transparent'
                }`}
              >
                <span className="truncate">{cat.name}</span>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-semibold tabular-nums shrink-0 ${
                    isSelected ? 'bg-[#0284C7] text-white' : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  {cat.published_count ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Publication Year Filter */}
      <div className="pt-5 border-t border-[#E5E7EB] space-y-2.5">
        <label
          htmlFor={`kms-filter-year-${idPrefix}`}
          className="block text-xs font-bold text-[#1D315F]"
        >
          Tahun Publikasi
        </label>
        {(meta.available_years || []).length > 0 && (meta.available_years || []).length <= 6 ? (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter tahun publikasi">
            <button
              type="button"
              aria-pressed={filters.year === ''}
              onClick={() => updateFilter({ year: '' })}
              className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold transition-colors ${
                filters.year === ''
                  ? 'border-[#1D315F] bg-[#1D315F] text-white'
                  : 'border-[#E5E7EB] bg-white text-[#475569] hover:border-[#0284C7] hover:text-[#1D315F]'
              }`}
            >
              Semua
            </button>
            {(meta.available_years || []).map((yr) => {
              const yrStr = String(yr);
              const isSelected = filters.year === yrStr;
              return (
                <button
                  key={yrStr}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFilter({ year: isSelected ? '' : yrStr })}
                  className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                    isSelected
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#475569] hover:border-[#0284C7] hover:text-[#1D315F]'
                  }`}
                >
                  {yrStr}
                </button>
              );
            })}
          </div>
        ) : (
          <select
            id={`kms-filter-year-${idPrefix}`}
            value={filters.year}
            onChange={(e) => updateFilter({ year: e.target.value })}
            className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:border-[#0284C7]"
          >
            <option value="">Semua Tahun</option>
            {(meta.available_years || []).map((yr) => (
              <option key={yr} value={String(yr)}>
                {yr}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Instansi / Unit Kerja */}
      <div className="pt-5 border-t border-[#E5E7EB] space-y-2.5">
        <label
          htmlFor={`kms-filter-opd-${idPrefix}`}
          className="block text-xs font-bold text-[#1D315F]"
        >
          Instansi / Unit Kerja
        </label>
        <select
          id={`kms-filter-opd-${idPrefix}`}
          value={filters.unit_kerja}
          onChange={(e) => updateFilter({ unit_kerja: e.target.value })}
          className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:border-[#0284C7]"
        >
          <option value="">Semua Unit Kerja</option>
          {(meta.available_unit_kerjas || []).map((opd) => (
            <option key={opd} value={opd}>
              {opd}
            </option>
          ))}
        </select>
      </div>

      {activeFilterChips.length > 0 && (
        <div className="pt-4 border-t border-[#E5E7EB]">
          <button
            type="button"
            onClick={resetAllFilters}
            className="w-full min-h-[44px] px-4 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-sm font-semibold text-[#1D315F] hover:border-[#1D315F] hover:bg-white transition-colors"
          >
            Reset Semua Filter ({activeFilterChips.length})
          </button>
        </div>
      )}
    </div>
  );

  const pageNumbers = buildPageNumbers(meta.current_page || 1, meta.last_page || 1);

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)]">
      {/* Institutional Repository Header & Search Bar */}
      <section className="bg-[#0F2043] text-white border-b border-[#1D315F]/20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Repository Pengetahuan
              </h1>
              <p className="text-sm text-[#CBD5E1] max-w-2xl">
                Telusuri seluruh SOP, kajian teknis, artikel, dan materi pembelajaran ASN Kabupaten Buleleng yang telah tervalidasi.
              </p>
            </div>
            {!loading && !error && (
              <p className="text-xs font-semibold text-[#BAE6FD] tabular-nums shrink-0">
                Total arsip terpublikasi: <span className="text-white text-sm font-extrabold">{meta.total ?? 0}</span>
              </p>
            )}
          </div>

          {/* Search Form */}
          <form
            onSubmit={handleSearchSubmit}
            className="rounded-xl bg-white p-1.5 shadow-lg shadow-black/20 flex flex-col sm:flex-row items-stretch gap-1.5"
          >
            <div className="flex-1 relative flex items-center">
              <label htmlFor="kms-repo-search" className="sr-only">
                Cari pengetahuan di repository
              </label>
              <Search
                className="w-4 h-4 text-[#475569] absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="kms-repo-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari berdasarkan judul, ringkasan, kode dokumen, atau instansi..."
                className="w-full min-h-[44px] pl-10 pr-9 rounded-lg bg-transparent text-sm text-[#111827] placeholder:text-[#64748B] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-2 inline-flex items-center justify-center w-7 h-7 rounded-md text-[#64748B] hover:text-[#111827] hover:bg-[#F1F5F9]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex gap-1.5">
              <button
                type="submit"
                className="flex-1 sm:flex-none min-h-[44px] px-6 rounded-lg bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1] transition-colors"
              >
                Cari
              </button>
              <button
                type="button"
                aria-expanded={mobileFilterOpen}
                onClick={() => setMobileFilterOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-sm font-semibold text-[#1D315F]"
              >
                <Filter className="w-4 h-4" aria-hidden="true" />
                <span>
                  Filter{activeFilterChips.length > 0 ? ` (${activeFilterChips.length})` : ''}
                </span>
              </button>
            </div>
          </form>

          {/* Quick Format Filter Strip */}
          <div
            className="flex flex-wrap items-center gap-2 pt-0.5"
            role="group"
            aria-label="Filter cepat jenis materi"
          >
            {CONTENT_TYPES.map((type) => {
              const Icon = type.Icon;
              const isSelected = filters.content_type === type.value;
              return (
                <button
                  key={type.value || 'all'}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFilter({ content_type: type.value })}
                  className={`kms-hero-action inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg border text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#38BDF8] bg-[#0284C7] text-white'
                      : 'border-white/20 bg-white/10 text-[#E2E8F0] hover:bg-[#0284C7] hover:border-[#0284C7] hover:text-white'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  <span>{type.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Repository Workspace */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Mobile Collapsible Filter Drawer */}
        {mobileFilterOpen && (
          <div className="lg:hidden rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E5E7EB]">
              <h2 className="text-sm font-bold text-[#1D315F] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                <span>Filter Katalog</span>
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Tutup panel filter"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#475569] hover:bg-[#F1F5F9]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {renderFilterControls('mobile')}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Faceted Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 rounded-xl border border-[#E5E7EB] border-t-2 border-t-[#1D315F] bg-white p-5 sticky top-20">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E5E7EB]">
              <h2 className="text-sm font-extrabold text-[#1D315F] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                <span>Filter Katalog</span>
              </h2>
              {activeFilterChips.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD] tabular-nums">
                  {activeFilterChips.length} aktif
                </span>
              )}
            </div>
            {renderFilterControls('desktop')}
          </aside>

          {/* Right Catalog Column */}
          <div className="lg:col-span-9 space-y-5">
            {/* Results Control Toolbar */}
            <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#4B5563] tabular-nums" aria-live="polite">
                {loading ? (
                  'Memperbarui daftar pengetahuan...'
                ) : (
                  <>
                    Menampilkan <span className="font-bold text-[#1D315F]">{items.length}</span> dari{' '}
                    <span className="font-bold text-[#1D315F]">{meta.total ?? 0}</span> pengetahuan
                  </>
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="kms-repo-sort" className="text-xs font-semibold text-[#475569]">
                    Urutkan
                  </label>
                  <select
                    id="kms-repo-sort"
                    value={filters.sort}
                    onChange={(e) => updateFilter({ sort: e.target.value })}
                    className="min-h-[40px] px-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-sm font-semibold text-[#1D315F] focus:border-[#0284C7]"
                  >
                    <option value="latest">Terbaru</option>
                    <option value="popular">Terpopuler</option>
                  </select>
                </div>

                {/* Accessible View Mode Toolbar */}
                <div
                  role="toolbar"
                  aria-label="Mode tampilan katalog"
                  className="inline-flex items-center gap-1 p-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC]"
                >
                  <div role="group" aria-label="Pilih tata letak" className="inline-flex items-center gap-1">
                    <button
                      ref={(el) => {
                        viewToggleRefs.current[0] = el;
                      }}
                      type="button"
                      aria-label="Tampilan kartu"
                      title="Tampilan kartu"
                      aria-pressed={viewMode === 'grid'}
                      tabIndex={viewMode === 'grid' ? 0 : -1}
                      onClick={() => setViewMode('grid')}
                      onKeyDown={(e) => handleViewToolbarKeyDown(e, 0)}
                      className="kms-toolbar-toggle inline-flex items-center justify-center rounded-md transition-colors"
                    >
                      <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      ref={(el) => {
                        viewToggleRefs.current[1] = el;
                      }}
                      type="button"
                      aria-label="Tampilan daftar ringkas"
                      title="Tampilan daftar ringkas"
                      aria-pressed={viewMode === 'list'}
                      tabIndex={viewMode === 'list' ? 0 : -1}
                      onClick={() => setViewMode('list')}
                      onKeyDown={(e) => handleViewToolbarKeyDown(e, 1)}
                      className="kms-toolbar-toggle inline-flex items-center justify-center rounded-md transition-colors"
                    >
                      <List className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Filter Chips Bar */}
            {activeFilterChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2" aria-label="Filter aktif">
                {activeFilterChips.map((chip) => (
                  <span
                    key={chip.key}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-semibold text-[#1D315F]"
                  >
                    <span>{chip.label}</span>
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Hapus filter ${chip.label}`}
                      className="inline-flex items-center justify-center w-5 h-5 rounded hover:bg-[#BAE6FD]/60 text-[#1D315F]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-[#0284C7] hover:underline px-2 py-1"
                >
                  Hapus semua
                </button>
              </div>
            )}

            {/* Catalog States */}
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
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {items.map((item) => (
                      <div key={item.knowledge_id} className="kms-card-interactive">
                        <KnowledgeCard item={item} onNavigate={onNavigate} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#E5E7EB] bg-white divide-y divide-[#E5E7EB] overflow-hidden">
                    {items.map((item) => {
                      const detailPath = `/kms/knowledge/${encodeURIComponent(item.slug)}`;
                      return (
                        <article key={item.knowledge_id}>
                          <a
                            href={detailPath}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(detailPath);
                            }}
                            className="group block px-5 py-4 hover:bg-[#F8FAFC] transition-colors"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                              <div className="space-y-1.5 min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <ContentTypeBadge contentType={item.content_type} />
                                  <VisibilityBadge visibility={item.visibility} />
                                  {item.category?.name && (
                                    <span className="text-xs font-semibold text-[#0284C7]">
                                      {item.category.name}
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-base font-bold text-[#1D315F] group-hover:text-[#0284C7] transition-colors leading-snug">
                                  {item.title}
                                </h3>
                                {item.summary && (
                                  <p className="text-sm text-[#4B5563] line-clamp-2 leading-relaxed">
                                    {item.summary}
                                  </p>
                                )}
                              </div>

                              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 text-xs text-[#475569] shrink-0 sm:pl-4">
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                                  {formatKmsDate(item.published_at || item.created_at)}
                                </span>
                                <div className="inline-flex items-center gap-3 tabular-nums">
                                  <span className="inline-flex items-center gap-1" title="Jumlah dilihat">
                                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                    {item.views_count ?? 0}
                                  </span>
                                  {item.content_type === 'pdf' && (
                                    <span className="inline-flex items-center gap-1" title="Jumlah diunduh">
                                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                      {item.downloads_count ?? 0}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
                              <span className="font-semibold text-[#334155]">
                                {item.contributor?.nama_lengkap || 'ASN Kontributor'}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                                {item.contributor_unit_kerja || item.contributor?.unit_kerja || 'Pemkab Buleleng'}
                              </span>
                            </div>
                          </a>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Pagination */}
                {meta.last_page > 1 && (
                  <nav
                    aria-label="Navigasi halaman repository"
                    className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5E7EB]"
                  >
                    <button
                      type="button"
                      disabled={meta.current_page <= 1}
                      onClick={() => updateFilter({ page: meta.current_page - 1 })}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#0284C7] disabled:opacity-50 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Sebelumnya</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {pageNumbers.map((pageNum, idx) => {
                        const prevNum = pageNumbers[idx - 1];
                        const showEllipsis = prevNum && pageNum - prevNum > 1;
                        const isCurrent = pageNum === meta.current_page;

                        return (
                          <React.Fragment key={pageNum}>
                            {showEllipsis && (
                              <span className="px-2 text-xs text-[#64748B]" aria-hidden="true">
                                ...
                              </span>
                            )}
                            <button
                              type="button"
                              aria-current={isCurrent ? 'page' : undefined}
                              onClick={() => updateFilter({ page: pageNum })}
                              className={`min-w-[40px] min-h-[40px] px-2.5 rounded-lg text-sm font-semibold tabular-nums transition-colors ${
                                isCurrent
                                  ? 'bg-[#1D315F] text-white'
                                  : 'border border-[#E5E7EB] bg-white text-[#1D315F] hover:border-[#0284C7]'
                              }`}
                            >
                              {pageNum}
                            </button>
                          </React.Fragment>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={meta.current_page >= meta.last_page}
                      onClick={() => updateFilter({ page: meta.current_page + 1 })}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#0284C7] disabled:opacity-50 transition-colors"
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
    </div>
  );
}
