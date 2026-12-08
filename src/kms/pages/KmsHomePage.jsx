import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  Link2,
  PlayCircle,
  PlusCircle,
  Search,
  X,
} from 'lucide-react';
import kmsHeroBg from '../../assets/KMS-BG.webp';
import kmsApi from '../services/kmsApi';
import KnowledgeCard from '../components/KnowledgeCard';
import { KmsEmptyState, KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const CONTENT_FORMAT_OPTIONS = [
  { key: 'all', label: 'Semua', shortLabel: 'Semua Format' },
  { key: 'pdf', label: 'Dokumen PDF', shortLabel: 'PDF', Icon: FileText },
  { key: 'video', label: 'Video Pembelajaran', shortLabel: 'Video', Icon: PlayCircle },
  { key: 'article', label: 'Artikel / Teks', shortLabel: 'Artikel', Icon: BookOpen },
  { key: 'external_link', label: 'Tautan Eksternal', shortLabel: 'Tautan', Icon: Link2 },
];

const GUIDE_META = {
  general: {
    Icon: Compass,
    heading: 'Ringkasan Pedoman Umum',
    cta: 'Baca Panduan Umum',
    points: [
      'Gunakan akun LMS ASN CORPU aktif untuk menyusun draft dan mengajukan konten.',
      'Setiap pengajuan melalui pemeriksaan administratif Admin BKPSDM dan review substansi.',
      'Pilih visibilitas Publik atau Internal ASN sesuai sensitivitas dokumen.',
    ],
  },
  content_quality: {
    Icon: FileCheck2,
    heading: 'Ringkasan Kriteria Mutu',
    cta: 'Lihat Kriteria Kualitas',
    points: [
      'Pastikan materi orisinal, akurat, serta menyertakan rujukan regulasi atau instansi sumber.',
      'Susun judul deskriptif, ringkasan padat, dan struktur pembahasan yang mudah diikuti.',
      'Fokus pada praktik baik, SOP, atau kajian yang dapat diterapkan lintas perangkat daerah.',
    ],
  },
  video_guide: {
    Icon: PlayCircle,
    heading: 'Ringkasan Ketentuan Video',
    cta: 'Lihat Panduan Video',
    points: [
      'Gunakan tautan YouTube aktif yang dapat diakses (bukan berstatus private).',
      'Pastikan audio narasi terdengar jelas dan tampilan slide terbaca tajam.',
      'Ikuti standar rasio layar, resolusi minimal, dan durasi yang berlaku di KMS.',
    ],
  },
  pdf_guide: {
    Icon: FileText,
    heading: 'Ringkasan Ketentuan Dokumen PDF',
    cta: 'Lihat Panduan PDF',
    points: [
      'Unggah berkas PDF standar (.pdf) sesuai batas ukuran maksimal dari Admin BKPSDM.',
      'Gunakan tata letak rapi dengan ukuran huruf nyaman dibaca dan tabel beresolusi baik.',
      'Sertakan halaman sumber atau rujukan regulasi pada bagian akhir dokumen.',
    ],
  },
};

const CONTRIBUTION_CHECKLIST = [
  {
    title: 'Judul & Ringkasan Jelas',
    detail: 'Cantumkan judul spesifik, kategori relevan, serta ringkasan manfaat materi bagi ASN.',
  },
  {
    title: 'Materi Utama Siap Unggah',
    detail: 'Siapkan berkas PDF terverifikasi, tautan YouTube publik, naskah artikel, atau tautan resmi.',
  },
  {
    title: 'Sumber & Instansi Tercatat',
    detail: 'Lengkapi rujukan regulasi atau perangkat daerah penerbit agar proses validasi lebih cepat.',
  },
];

function AnimatedCounter({ value, duration = 700 }) {
  const target = Number(value) || 0;
  const isTestOrReduced =
    import.meta.env.MODE === 'test' ||
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const [display, setDisplay] = useState(isTestOrReduced ? target : 0);

  useEffect(() => {
    if (isTestOrReduced || target <= 0) {
      setDisplay(target);
      return undefined;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration, isTestOrReduced]);

  return <>{display}</>;
}

export default function KmsHomePage({ auth, onNavigate, onOpenLogin }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFormat, setSearchFormat] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedFormatTab, setSelectedFormatTab] = useState('all');
  const [activeGuideKey, setActiveGuideKey] = useState('general');
  const [showReadinessChecklist, setShowReadinessChecklist] = useState(false);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const formatTabRefs = useRef([]);
  const guideTabRefs = useRef([]);

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kmsApi.getHome();
      const loaded = res?.data?.data || null;
      setData(loaded);
      if (loaded?.guidelines_preview?.length > 0) {
        setActiveGuideKey((prev) =>
          loaded.guidelines_preview.some((g) => g.section_key === prev)
            ? prev
            : loaded.guidelines_preview[0].section_key
        );
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat beranda Knowledge Management System.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const q = searchTerm.trim();
    if (q) params.set('q', q);
    if (searchFormat) params.set('content_type', searchFormat);
    const qs = params.toString();
    onNavigate(qs ? `/kms/repository?${qs}` : '/kms/repository');
  };

  const handleContributeClick = () => {
    if (auth.authenticated) {
      onNavigate('/kms/contribute');
    } else {
      onOpenLogin('/kms/contribute');
    }
  };

  const categories = useMemo(() => data?.categories || [], [data]);
  const latestItems = useMemo(() => data?.latest || [], [data]);
  const popularItems = useMemo(() => data?.popular || [], [data]);
  const guideSections = useMemo(() => data?.guidelines_preview || [], [data]);

  const filteredLatest = useMemo(() => {
    return latestItems.filter((item) => {
      if (selectedFormatTab !== 'all' && item.content_type !== selectedFormatTab) {
        return false;
      }
      if (selectedCategory) {
        const itemCatSlug = item.category?.slug;
        const itemCatName = item.category?.name;
        const matchedCat = categories.find((c) => c.slug === selectedCategory);
        const matchesSlug = itemCatSlug && itemCatSlug === selectedCategory;
        const matchesName = matchedCat && itemCatName && itemCatName === matchedCat.name;
        if (!matchesSlug && !matchesName) {
          return false;
        }
      }
      return true;
    });
  }, [latestItems, selectedFormatTab, selectedCategory, categories]);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedCategory) || null,
    [categories, selectedCategory]
  );

  const activeGuideSection = useMemo(
    () => guideSections.find((g) => g.section_key === activeGuideKey) || guideSections[0] || null,
    [guideSections, activeGuideKey]
  );

  const handleFormatTabKeyDown = (e, idx) => {
    const count = CONTENT_FORMAT_OPTIONS.length;
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    else return;

    e.preventDefault();
    const nextOption = CONTENT_FORMAT_OPTIONS[nextIdx];
    setSelectedFormatTab(nextOption.key);
    const targetEl = formatTabRefs.current[nextIdx];
    targetEl?.focus();
    targetEl?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };

  const handleGuideTabKeyDown = (e, idx) => {
    const count = guideSections.length;
    if (count === 0) return;
    let nextIdx = idx;
    if (e.key === 'ArrowDown') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    else return;

    e.preventDefault();
    const nextSec = guideSections[nextIdx];
    setActiveGuideKey(nextSec.section_key);
    guideTabRefs.current[nextIdx]?.focus();
  };

  const buildFilteredRepoUrl = () => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedFormatTab !== 'all') params.set('content_type', selectedFormatTab);
    const qs = params.toString();
    return qs ? `/kms/repository?${qs}` : '/kms/repository';
  };

  const hasActiveLocalFilter = Boolean(selectedCategory) || selectedFormatTab !== 'all';

  return (
    <div className="bg-[#F8FAFC]">
      {/* Hero Masthead & Meja Akses Cepat */}
      <section className="relative overflow-hidden border-b border-[#1D315F]/20 bg-[#0F2043] text-white">
        <img
          src={kmsHeroBg}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(112deg, rgba(12, 26, 58, 0.95) 0%, rgba(21, 43, 86, 0.89) 56%, rgba(16, 34, 72, 0.82) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Masthead, Unified Search Workbench & Primary Actions */}
            <div className="lg:col-span-7 space-y-6 kms-reveal">
              <div className="space-y-3.5">
                <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-white leading-[1.15] tracking-tight">
                  Pusat Pengetahuan Terintegrasi ASN Kabupaten Buleleng
                </h1>

                <p className="text-base sm:text-[1.05rem] text-[#E2E8F0] leading-relaxed max-w-2xl">
                  Repository resmi Buleleng ASN CORPU untuk mendokumentasikan, memvalidasi, dan
                  membagikan SOP, kajian teknis, artikel, serta materi pembelajaran lintas perangkat daerah.
                </p>
              </div>

              {/* Integrated Search Workbench */}
              <form
                onSubmit={handleSearchSubmit}
                className="rounded-xl bg-white p-1.5 shadow-xl shadow-black/20 flex flex-col sm:flex-row items-stretch gap-1.5"
              >
                <div className="flex-1 relative flex items-center">
                  <label htmlFor="kms-home-search" className="sr-only">
                    Cari judul atau kata kunci pengetahuan
                  </label>
                  <Search
                    className="w-4 h-4 text-[#475569] absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="kms-home-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari judul, topik, kode dokumen, atau instansi..."
                    className="w-full min-h-[44px] pl-10 pr-9 rounded-lg bg-transparent text-sm text-[#111827] placeholder:text-[#64748B] focus:outline-none"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      aria-label="Hapus kata kunci pencarian"
                      className="absolute right-2 inline-flex items-center justify-center w-7 h-7 rounded-md text-[#64748B] hover:text-[#111827] hover:bg-[#F1F5F9]"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="sm:border-l sm:border-[#E5E7EB] sm:pl-1.5 flex items-center">
                  <label htmlFor="kms-home-format" className="sr-only">
                    Filter format materi
                  </label>
                  <select
                    id="kms-home-format"
                    value={searchFormat}
                    onChange={(e) => setSearchFormat(e.target.value)}
                    className="w-full sm:w-auto min-h-[44px] px-3 rounded-lg bg-[#F8FAFC] sm:bg-transparent text-sm font-medium text-[#1D315F] focus:bg-[#F8FAFC]"
                  >
                    <option value="">Semua Format</option>
                    <option value="pdf">Dokumen PDF</option>
                    <option value="video">Video</option>
                    <option value="article">Artikel</option>
                    <option value="external_link">Tautan</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1] transition-colors shrink-0"
                >
                  Cari Pengetahuan
                </button>
              </form>

              {/* Unified Hero Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/kms/repository')}
                  className="kms-hero-action group inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm text-sm font-semibold text-white transition-colors hover:bg-[#0284C7] hover:border-[#0284C7] hover:shadow-lg hover:shadow-black/15 active:bg-[#0369A1]"
                >
                  <FolderOpen className="w-4 h-4 text-[#93C5FD] group-hover:text-white transition-colors" aria-hidden="true" />
                  <span>Jelajahi Repository</span>
                </button>
                {(!auth.authenticated || auth.canContribute) && (
                  <button
                    type="button"
                    onClick={handleContributeClick}
                    className="kms-hero-action group inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm text-sm font-semibold text-white transition-colors hover:bg-[#0284C7] hover:border-[#0284C7] hover:shadow-lg hover:shadow-black/15 active:bg-[#0369A1]"
                  >
                    <PlusCircle className="w-4 h-4 text-[#93C5FD] group-hover:text-white transition-colors" aria-hidden="true" />
                    <span>Ajukan Pengetahuan</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('/kms/guidelines')}
                  className="kms-hero-action group inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm text-sm font-semibold text-white transition-colors hover:bg-[#0284C7] hover:border-[#0284C7] hover:shadow-lg hover:shadow-black/15 active:bg-[#0369A1]"
                >
                  <BookOpen className="w-4 h-4 text-[#93C5FD] group-hover:text-white transition-colors" aria-hidden="true" />
                  <span>Panduan Konten</span>
                </button>
              </div>
            </div>

            {/* Right Column: Translucent Index Desk matching Hero Action Buttons */}
            <div className="lg:col-span-5 kms-reveal kms-reveal-delay-1">
              <div className="rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm text-white shadow-xl shadow-black/25 overflow-hidden">
                <div className="px-5 py-3.5 bg-white/5 border-b border-white/15 flex items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-white">
                    Ringkasan &amp; Akses Format
                  </h2>
                  <a
                    href="/kms/repository"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/kms/repository');
                    }}
                    className="kms-hero-action text-xs font-semibold text-[#93C5FD] hover:text-white hover:underline rounded px-1 py-0.5 transition-colors"
                  >
                    Buka Katalog
                  </a>
                </div>

                {/* Editorial Typographic Stats Ledger */}
                {!loading && !error && data?.stats ? (
                  <div className="grid grid-cols-3 divide-x divide-white/15 border-b border-white/15">
                    <div className="px-4 py-4">
                      <p className="text-2xl font-extrabold text-white leading-none tabular-nums">
                        <AnimatedCounter value={data.stats.total_published} />
                      </p>
                      <p className="text-[11px] text-[#E2E8F0] mt-1.5 font-medium leading-snug">
                        Pengetahuan Terpublikasi
                      </p>
                    </div>
                    <div className="px-4 py-4">
                      <p className="text-2xl font-extrabold text-white leading-none tabular-nums">
                        <AnimatedCounter value={data.stats.total_categories} />
                      </p>
                      <p className="text-[11px] text-[#E2E8F0] mt-1.5 font-medium leading-snug">
                        Kategori Aktif
                      </p>
                    </div>
                    <div className="px-4 py-4">
                      <p className="text-2xl font-extrabold text-white leading-none tabular-nums">
                        <AnimatedCounter value={data.stats.total_contributors} />
                      </p>
                      <p className="text-[11px] text-[#E2E8F0] mt-1.5 font-medium leading-snug">
                        Kontributor
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="px-5 py-4 border-b border-white/15 text-xs text-[#E2E8F0]">
                    {loading
                      ? 'Memuat ringkasan koleksi repository...'
                      : 'Statistik repository diperbarui otomatis dari kontribusi perangkat daerah.'}
                  </div>
                )}

                {/* Functional Format Shortcuts */}
                <div className="p-4 sm:p-5 space-y-3">
                  <p className="text-xs font-semibold text-[#E2E8F0]">
                    Telusuri langsung berdasarkan jenis materi:
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {CONTENT_FORMAT_OPTIONS.filter((opt) => opt.key !== 'all').map((opt) => {
                      const FormatIcon = opt.Icon;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => onNavigate(`/kms/repository?content_type=${encodeURIComponent(opt.key)}`)}
                          className="kms-hero-action group flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-lg border border-white/20 bg-white/10 text-left text-xs font-semibold text-white hover:border-[#0284C7] hover:bg-[#0284C7] active:bg-[#0369A1] transition-colors"
                        >
                          <FormatIcon
                            className="w-4 h-4 text-[#93C5FD] group-hover:text-white shrink-0 transition-colors"
                            aria-hidden="true"
                          />
                          <span className="truncate">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        {loading && <KmsLoadingSkeleton message="Memuat katalog pengetahuan terbaru..." count={6} />}

        {!loading && error && <KmsErrorState message={error} onRetry={loadHome} />}

        {!loading && !error && data && (
          <>
            {/* Interactive Catalog Explorer + Editorial Popular List */}
            <section aria-labelledby="kms-catalog-heading" className="space-y-6 kms-reveal kms-reveal-delay-1">
              {/* Interactive Category Filter Rail */}
              {categories.length > 0 && (
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-sm font-bold text-[#1D315F]">
                      Saring Katalog Berdasarkan Kategori
                    </h2>
                    <a
                      href={selectedCategory ? `/kms/repository?category=${encodeURIComponent(selectedCategory)}` : '/kms/repository'}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(
                          selectedCategory
                            ? `/kms/repository?category=${encodeURIComponent(selectedCategory)}`
                            : '/kms/repository'
                        );
                      }}
                      className="text-xs font-semibold text-[#0284C7] hover:underline"
                    >
                      {activeCategoryObj
                        ? `Buka ${activeCategoryObj.name} di Repository`
                        : 'Lihat Semua di Repository'}
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori pengetahuan">
                    <button
                      type="button"
                      aria-pressed={selectedCategory === ''}
                      onClick={() => setSelectedCategory('')}
                      className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-lg border text-xs font-semibold transition-colors ${
                        selectedCategory === ''
                          ? 'border-[#1D315F] bg-[#1D315F] text-white'
                          : 'border-[#E5E7EB] bg-[#F8FAFC] text-[#1D315F] hover:border-[#0284C7] hover:bg-white'
                      }`}
                    >
                      <span>Semua Kategori</span>
                    </button>

                    {categories.map((cat) => {
                      const isSelected = selectedCategory === cat.slug;
                      return (
                        <button
                          key={cat.category_id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedCategory(isSelected ? '' : cat.slug)}
                          className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-lg border text-xs font-semibold transition-colors ${
                            isSelected
                              ? 'border-[#0284C7] bg-[#0284C7] text-white'
                              : 'border-[#E5E7EB] bg-white text-[#1D315F] hover:border-[#0284C7] hover:bg-[#F0F9FF]'
                          }`}
                        >
                          <span>{cat.name}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[11px] font-bold tabular-nums ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-[#F1F5F9] text-[#475569]'
                            }`}
                          >
                            {cat.published_count ?? 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Split: Filterable Latest Catalog + Ranked Popular Index */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 space-y-5">
                  <div className="border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <h2 id="kms-catalog-heading" className="text-xl sm:text-2xl font-extrabold text-[#1D315F]">
                        Pengetahuan Terbaru
                      </h2>
                      <p className="text-xs text-[#4B5563] mt-0.5 mb-2.5">
                        {hasActiveLocalFilter
                          ? `Menampilkan ${filteredLatest.length} materi yang cocok pada halaman beranda.`
                          : 'Materi terbaru yang telah diverifikasi dan dipublikasikan.'}
                      </p>
                    </div>

                    {/* Accessible Single-Row Format Filter Tablist */}
                    <div
                      role="tablist"
                      aria-label="Filter format katalog terbaru"
                      className="kms-tablist -mb-px"
                    >
                      {CONTENT_FORMAT_OPTIONS.map((opt, idx) => {
                        const isSelected = selectedFormatTab === opt.key;
                        return (
                          <button
                            key={opt.key}
                            ref={(el) => {
                              formatTabRefs.current[idx] = el;
                            }}
                            type="button"
                            role="tab"
                            id={`kms-format-tab-${opt.key}`}
                            aria-selected={isSelected}
                            tabIndex={isSelected ? 0 : -1}
                            onClick={() => setSelectedFormatTab(opt.key)}
                            onKeyDown={(e) => handleFormatTabKeyDown(e, idx)}
                            className={`kms-tab min-h-[44px] px-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                              isSelected
                                ? 'text-[#1D315F]'
                                : 'text-[#4B5563] hover:text-[#1D315F]'
                            }`}
                          >
                            {opt.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    role="tabpanel"
                    aria-labelledby={`kms-format-tab-${selectedFormatTab}`}
                  >
                    {filteredLatest.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {filteredLatest.map((item) => (
                          <div key={item.knowledge_id} className="kms-card-interactive">
                            <KnowledgeCard item={item} onNavigate={onNavigate} />
                          </div>
                        ))}
                      </div>
                    ) : latestItems.length > 0 ? (
                      <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center space-y-3">
                        <p className="text-base font-bold text-[#1D315F]">
                          Tidak ada materi terbaru untuk kombinasi filter ini
                        </p>
                        <p className="text-sm text-[#4B5563] max-w-md mx-auto">
                          Coba atur ulang filter beranda atau telusuri arsip lengkap di halaman Repository.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCategory('');
                              setSelectedFormatTab('all');
                            }}
                            className="min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F] transition-colors"
                          >
                            Reset Filter Beranda
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate(buildFilteredRepoUrl())}
                            className="min-h-[44px] px-4 rounded-lg bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1] transition-colors"
                          >
                            Cari di Repository Lengkap
                          </button>
                        </div>
                      </div>
                    ) : (
                      <KmsEmptyState
                        title="Belum ada pengetahuan yang dipublikasikan"
                        description="Repository KMS siap menerima kontribusi pengetahuan dari Admin Komunitas ASN Kabupaten Buleleng."
                        actionLabel={
                          !auth.authenticated || auth.canContribute
                            ? auth.authenticated
                              ? 'Buat Kontribusi Pertama'
                              : 'Masuk untuk Berkontribusi'
                            : undefined
                        }
                        onAction={!auth.authenticated || auth.canContribute ? handleContributeClick : undefined}
                      />
                    )}
                  </div>
                </div>

                {/* Right Editorial Column: Ranked Popular Index */}
                <aside className="lg:col-span-4 rounded-xl border border-[#E5E7EB] border-t-2 border-t-[#1D315F] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                    <h2 className="text-base font-extrabold text-[#1D315F]">
                      Pengetahuan Populer
                    </h2>
                    <a
                      href="/kms/repository?sort=popular"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/kms/repository?sort=popular');
                      }}
                      className="text-xs font-semibold text-[#0284C7] hover:underline"
                    >
                      Lihat peringkat
                    </a>
                  </div>

                  {popularItems.length > 0 ? (
                    <ol className="divide-y divide-[#E5E7EB]">
                      {popularItems.map((item, idx) => {
                        const path = `/kms/knowledge/${encodeURIComponent(item.slug)}`;
                        return (
                          <li key={item.knowledge_id} className="py-3 first:pt-0 last:pb-0">
                            <a
                              href={path}
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigate(path);
                              }}
                              className="group flex items-start gap-3"
                            >
                              <span className="kms-mono text-sm font-bold text-[#94A3B8] group-hover:text-[#0284C7] pt-0.5 tabular-nums shrink-0 transition-colors">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-[#1D315F] group-hover:text-[#0284C7] line-clamp-2 leading-snug transition-colors">
                                  {item.title}
                                </p>
                                <div className="flex items-center gap-3 mt-1.5 text-xs text-[#4B5563]">
                                  <span className="truncate">{item.category?.name || 'Umum'}</span>
                                  <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                    {item.views_count ?? 0}
                                  </span>
                                </div>
                              </div>
                            </a>
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <p className="text-sm text-[#4B5563] py-2">
                      Belum ada statistik kunjungan populer.
                    </p>
                  )}
                </aside>
              </div>
            </section>

            {/* Interactive Master-Detail Guidelines Switcher */}
            {guideSections.length > 0 && activeGuideSection && (
              <section
                aria-labelledby="kms-guidelines-heading"
                className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden kms-reveal kms-reveal-delay-2"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Left Index of the 4 Pillars */}
                  <div className="lg:col-span-5 bg-[#F8FAFC] border-b lg:border-b-0 lg:border-r border-[#E5E7EB] p-6 sm:p-7 space-y-5">
                    <div>
                      <h2 id="kms-guidelines-heading" className="text-xl sm:text-2xl font-extrabold text-[#1D315F]">
                        Panduan Konten dan Standar Publikasi
                      </h2>
                      <p className="text-sm text-[#4B5563] mt-1.5 leading-relaxed">
                        Pilih bagian panduan di bawah untuk meninjau ketentuan penyusunan, mutu informasi, video, dan dokumen PDF.
                      </p>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Pilih pilar panduan konten"
                      aria-orientation="vertical"
                      className="space-y-1.5"
                    >
                      {guideSections.map((section, idx) => {
                        const isSelected = section.section_key === activeGuideSection.section_key;
                        return (
                          <button
                            key={section.section_key}
                            ref={(el) => {
                              guideTabRefs.current[idx] = el;
                            }}
                            type="button"
                            role="tab"
                            id={`kms-guide-tab-${section.section_key}`}
                            aria-selected={isSelected}
                            tabIndex={isSelected ? 0 : -1}
                            onClick={() => setActiveGuideKey(section.section_key)}
                            onKeyDown={(e) => handleGuideTabKeyDown(e, idx)}
                            className={`w-full text-left min-h-[48px] px-4 py-3 rounded-lg border flex items-center gap-3 transition-colors ${
                              isSelected
                                ? 'border-[#0284C7] bg-white text-[#1D315F] shadow-xs'
                                : 'border-transparent text-[#475569] hover:bg-white/80 hover:text-[#1D315F]'
                            }`}
                          >
                            <span
                              className={`kms-mono text-xs font-bold tabular-nums shrink-0 ${
                                isSelected ? 'text-[#0284C7]' : 'text-[#94A3B8]'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="text-sm font-bold leading-snug">
                              {section.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Live Preview Panel */}
                  <div
                    role="tabpanel"
                    aria-labelledby={`kms-guide-tab-${activeGuideSection.section_key}`}
                    className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6"
                  >
                    {(() => {
                      const meta = GUIDE_META[activeGuideSection.section_key] || GUIDE_META.general;
                      const PillarIcon = meta.Icon;
                      const target = `/kms/guidelines?section=${encodeURIComponent(activeGuideSection.section_key)}`;

                      return (
                        <>
                          <div className="space-y-5">
                            <div className="flex items-start gap-3.5">
                              <div className="w-11 h-11 rounded-lg bg-[#F0F9FF] border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center shrink-0">
                                <PillarIcon className="w-5 h-5" aria-hidden="true" />
                              </div>
                              <div>
                                <h3 className="text-lg sm:text-xl font-extrabold text-[#1D315F]">
                                  {meta.heading}
                                </h3>
                                <p className="text-sm text-[#4B5563] mt-1 leading-relaxed">
                                  {activeGuideSection.subtitle}
                                </p>
                              </div>
                            </div>

                            <ul className="space-y-3 pt-2 border-t border-[#E5E7EB]">
                              {meta.points.map((point, pIdx) => (
                                <li
                                  key={pIdx}
                                  className="flex items-start gap-2.5 text-sm text-[#1F2937] leading-relaxed"
                                >
                                  <CheckCircle2
                                    className="w-4 h-4 text-[#0284C7] shrink-0 mt-1"
                                    aria-hidden="true"
                                  />
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E5E7EB]">
                            <a
                              href={target}
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigate(target);
                              }}
                              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] transition-colors"
                            >
                              {meta.cta}
                            </a>
                            <a
                              href="/kms/guidelines"
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigate('/kms/guidelines');
                              }}
                              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#0284C7] hover:text-[#0284C7] transition-colors"
                            >
                              Buka Semua Panduan
                            </a>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </section>
            )}

            {/* Compact Interactive Contribution Readiness Strip */}
            {(!auth.authenticated || auth.canContribute) && (
              <section
                aria-labelledby="kms-contribute-strip-heading"
                className="rounded-xl bg-[#1D315F] text-white overflow-hidden"
              >
                <div className="px-6 py-6 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-1 max-w-2xl">
                    <h2 id="kms-contribute-strip-heading" className="text-lg sm:text-xl font-extrabold text-white">
                      Bagikan Pengetahuan dari Perangkat Daerah Anda
                    </h2>
                    <p className="text-sm text-[#CBD5E1] leading-relaxed">
                      Dokumentasikan SOP, kajian teknis, atau inovasi pelayanan agar dapat dimanfaatkan kembali oleh ASN Kabupaten Buleleng.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      aria-expanded={showReadinessChecklist}
                      aria-controls="kms-readiness-checklist"
                      onClick={() => setShowReadinessChecklist((prev) => !prev)}
                      className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-white/25 bg-white/10 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                    >
                      <span>Checklist Persiapan</span>
                      {showReadinessChecklist ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleContributeClick}
                      className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1] transition-colors"
                    >
                      <PlusCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{auth.authenticated ? 'Ajukan Pengetahuan' : 'Masuk & Ajukan'}</span>
                    </button>
                  </div>
                </div>

                {showReadinessChecklist && (
                  <div
                    id="kms-readiness-checklist"
                    className="border-t border-white/15 bg-[#152549] px-6 py-5 sm:px-8"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {CONTRIBUTION_CHECKLIST.map((item, idx) => (
                        <div key={idx} className="space-y-1">
                          <p className="text-sm font-bold text-white flex items-center gap-2">
                            <span className="kms-mono text-xs text-[#7DD3FC]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span>{item.title}</span>
                          </p>
                          <p className="text-xs text-[#CBD5E1] leading-relaxed">
                            {item.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
