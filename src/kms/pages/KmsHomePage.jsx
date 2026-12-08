import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  Layers,
  PlayCircle,
  PlusCircle,
  Search,
  TrendingUp,
  Users,
} from 'lucide-react';
import kmsHeroBg from '../../assets/KMS-BG.webp';
import kmsApi from '../services/kmsApi';
import KnowledgeCard from '../components/KnowledgeCard';
import { KmsEmptyState, KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const GUIDE_CARD_STYLES = {
  general: {
    Icon: Compass,
    accent: 'text-[#1D315F] bg-blue-50 border-blue-200',
    cta: 'Baca Panduan Umum',
  },
  content_quality: {
    Icon: FileCheck2,
    accent: 'text-[#006A63] bg-teal-50 border-teal-200',
    cta: 'Lihat Kriteria Kualitas',
  },
  video_guide: {
    Icon: PlayCircle,
    accent: 'text-[#5661F6] bg-indigo-50 border-indigo-200',
    cta: 'Lihat Panduan Video',
  },
  pdf_guide: {
    Icon: FileText,
    accent: 'text-[#92400E] bg-[#FEF3C7] border-amber-200',
    cta: 'Lihat Panduan PDF',
  },
};

const QUICK_TOPICS = [
  'SOP & Tata Kelola',
  'Kajian Teknis',
  'Transformasi Digital',
  'Pelayanan Publik',
  'Kepegawaian',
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
  const [activeFeedTab, setActiveFeedTab] = useState('latest');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kmsApi.getHome();
      setData(res?.data?.data || null);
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
    const q = searchTerm.trim();
    onNavigate(q ? `/kms/repository?q=${encodeURIComponent(q)}` : '/kms/repository');
  };

  const handleContributeClick = () => {
    if (auth.authenticated) {
      onNavigate('/kms/contribute');
    } else {
      onOpenLogin('/kms/contribute');
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#1D315F]/20 bg-[#102044] text-white">
        <img
          src={kmsHeroBg}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
        />
        <div
          className="absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(125deg, rgba(13, 27, 62, 0.94) 0%, rgba(23, 47, 95, 0.89) 52%, rgba(16, 36, 77, 0.84) 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 82% 20%, rgba(56, 189, 248, 0.16) 0%, transparent 48%)',
          }}
        />

        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Editorial Headline, Search & Primary Actions */}
            <div className="lg:col-span-7 space-y-6 kms-reveal">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-xs font-semibold tracking-wide text-[#BAE6FD]">
                <Layers className="w-3.5 h-3.5 text-[#7DD3FC]" aria-hidden="true" />
                <span>Repository Pengetahuan · Buleleng ASN CORPU</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-white leading-[1.14] tracking-tight">
                Pusat Pengetahuan Terintegrasi{' '}
                <span className="text-[#93C5FD] underline decoration-[#38BDF8]/60 decoration-2 underline-offset-4">
                  ASN Kabupaten Buleleng
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#E2E8F0] leading-relaxed max-w-2xl">
                Repository aset pengetahuan ASN CORPU untuk mendokumentasikan, memvalidasi, dan
                membagikan SOP, kajian teknis, artikel, serta materi pembelajaran lintas perangkat daerah.
              </p>

              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3 pt-1">
                <div className="flex-1 relative">
                  <label htmlFor="kms-home-search" className="sr-only">
                    Cari judul atau kata kunci pengetahuan
                  </label>
                  <Search className="w-5 h-5 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="kms-home-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari judul, topik, kode dokumen, atau instansi..."
                    className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-white/25 bg-white text-sm text-[#111827] placeholder:text-[#64748B] shadow-lg shadow-black/15 focus:border-[#7DD3FC]"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 rounded-xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1] transition-colors shadow-lg shadow-black/15 shrink-0"
                >
                  Cari Pengetahuan
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/kms/repository')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  <FolderOpen className="w-4 h-4 text-[#93C5FD]" aria-hidden="true" />
                  <span>Jelajahi Repository</span>
                </button>
                {(!auth.authenticated || auth.canContribute) && (
                  <button
                    type="button"
                    onClick={handleContributeClick}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] transition-colors shadow-md shadow-black/15"
                  >
                    <PlusCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Ajukan Pengetahuan</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('/kms/guidelines')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-transparent text-sm font-semibold text-[#BAE6FD] hover:text-white hover:bg-white/10 transition-colors"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Panduan Konten</span>
                </button>
              </div>
            </div>

            {/* Right Column: Interactive Quick-Access & Live Stats Panel */}
            <div className="lg:col-span-5 kms-reveal kms-reveal-delay-1">
              <div className="rounded-2xl border border-white/20 bg-[#0F1E42]/75 backdrop-blur-md p-5 sm:p-6 space-y-5 shadow-2xl shadow-black/25">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7DD3FC]">
                      Akses Cepat Topik
                    </p>
                    <h2 className="text-base font-bold text-white mt-0.5">
                      Eksplorasi Pengetahuan Populer
                    </h2>
                  </div>
                  <TrendingUp className="w-5 h-5 text-[#7DD3FC] shrink-0" aria-hidden="true" />
                </div>

                <div className="flex flex-wrap gap-2">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => onNavigate(`/kms/repository?q=${encodeURIComponent(topic)}`)}
                      className="px-3 py-1.5 rounded-lg border border-white/20 bg-white/10 text-xs font-medium text-[#E2E8F0] hover:bg-[#0284C7] hover:border-[#38BDF8] hover:text-white transition-colors"
                    >
                      {topic}
                    </button>
                  ))}
                </div>

                {!loading && !error && data?.stats ? (
                  <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/15">
                    <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-3">
                      <p className="text-xl font-extrabold text-white leading-none tabular-nums">
                        <AnimatedCounter value={data.stats.total_published} />
                      </p>
                      <p className="text-[11px] text-[#CBD5E1] mt-1.5 font-medium leading-tight">
                        Pengetahuan Terpublikasi
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-3">
                      <p className="text-xl font-extrabold text-[#93C5FD] leading-none tabular-nums">
                        <AnimatedCounter value={data.stats.total_categories} />
                      </p>
                      <p className="text-[11px] text-[#CBD5E1] mt-1.5 font-medium leading-tight">
                        Kategori
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-3">
                      <p className="text-xl font-extrabold text-[#5EEAD4] leading-none tabular-nums">
                        <AnimatedCounter value={data.stats.total_contributors} />
                      </p>
                      <p className="text-[11px] text-[#CBD5E1] mt-1.5 font-medium leading-tight">
                        Kontributor
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-white/15 text-xs text-[#CBD5E1]">
                    Statistik repository diperbarui secara berkala dari kontribusi perangkat daerah.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {loading && <KmsLoadingSkeleton message="Memuat katalog pengetahuan terbaru..." count={6} />}

        {!loading && error && <KmsErrorState message={error} onRetry={loadHome} />}

        {!loading && !error && data && (
          <>
            {/* Kategori Pengetahuan */}
            <section aria-labelledby="kms-categories-heading">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 id="kms-categories-heading" className="text-xl sm:text-2xl font-bold text-[#1D315F]">
                  Kategori Pengetahuan
                </h2>
                <a
                  href="/kms/repository"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/kms/repository');
                  }}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#006A63] hover:underline min-h-[44px]"
                >
                  <span>Semua Repository</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              {data.categories?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {data.categories.map((cat) => (
                    <a
                      key={cat.category_id}
                      href={`/kms/repository?category=${encodeURIComponent(cat.slug)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/kms/repository?category=${encodeURIComponent(cat.slug)}`);
                      }}
                      className="group kms-card-interactive flex items-center justify-between gap-3 min-h-[52px] px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#0284C7] hover:bg-[#F8FAFC] hover:shadow-sm transition-all"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-[#0284C7] shrink-0 group-hover:scale-125 transition-transform" aria-hidden="true" />
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F1F5F9] text-[#1D315F] group-hover:bg-[#0284C7] group-hover:text-white transition-colors shrink-0">
                        {cat.published_count ?? 0}
                      </span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#4B5563]">Belum ada kategori aktif.</p>
              )}
            </section>

            {/* Katalog Terbaru + Pengetahuan Populer */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start kms-reveal kms-reveal-delay-2">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F7FB] border border-[#E5E7EB]" role="tablist" aria-label="Filter katalog pengetahuan">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeFeedTab === 'latest'}
                      onClick={() => setActiveFeedTab('latest')}
                      className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors ${activeFeedTab === 'latest'
                          ? 'bg-[#1D315F] text-white shadow-sm'
                          : 'text-[#4B5563] hover:text-[#1D315F]'
                        }`}
                    >
                      Pengetahuan Terbaru
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeFeedTab === 'popular'}
                      onClick={() => setActiveFeedTab('popular')}
                      className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors ${activeFeedTab === 'popular'
                          ? 'bg-[#1D315F] text-white shadow-sm'
                          : 'text-[#4B5563] hover:text-[#1D315F]'
                        }`}
                    >
                      Paling Banyak Dilihat
                    </button>
                  </div>
                  <a
                    href={`/kms/repository?sort=${activeFeedTab}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/kms/repository?sort=${activeFeedTab}`);
                    }}
                    className="text-sm font-semibold text-[#006A63] hover:underline min-h-[44px] inline-flex items-center"
                  >
                    Lihat semua
                  </a>
                </div>

                {(activeFeedTab === 'latest' ? data.latest : data.popular)?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {(activeFeedTab === 'latest' ? data.latest : data.popular).map((item) => (
                      <div key={item.knowledge_id} className="kms-card-interactive">
                        <KnowledgeCard item={item} onNavigate={onNavigate} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <KmsEmptyState
                    title="Belum ada pengetahuan yang dipublikasikan"
                    description="Repository KMS siap menerima kontribusi pengetahuan dari Admin Komunitas ASN Kabupaten Buleleng."
                    actionLabel={(!auth.authenticated || auth.canContribute) ? (auth.authenticated ? 'Buat Kontribusi Pertama' : 'Masuk untuk Berkontribusi') : undefined}
                    onAction={(!auth.authenticated || auth.canContribute) ? handleContributeClick : undefined}
                  />
                )}
              </div>

              <aside className="lg:col-span-4 rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#1D315F]">Pengetahuan Populer</h2>
                  <a
                    href="/kms/repository?sort=popular"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/kms/repository?sort=popular');
                    }}
                    className="text-xs font-semibold text-[#006A63] hover:underline"
                  >
                    Urutkan populer
                  </a>
                </div>

                {data.popular?.length > 0 ? (
                  <ol className="space-y-3">
                    {data.popular.map((item, idx) => {
                      const path = `/kms/knowledge/${encodeURIComponent(item.slug)}`;
                      return (
                        <li
                          key={item.knowledge_id}
                          className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 hover:border-[#5661F6] transition-colors"
                        >
                          <a
                            href={path}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(path);
                            }}
                            className="flex items-start gap-3"
                          >
                            <span className="w-7 h-7 rounded-lg bg-[#1D315F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-[#1D315F] line-clamp-2 leading-snug">
                                {item.title}
                              </p>
                              <div className="flex items-center gap-3 mt-1.5 text-xs text-[#4B5563]">
                                <span className="truncate">{item.category?.name || 'Umum'}</span>
                                <span className="inline-flex items-center gap-1 shrink-0">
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
                  <p className="text-sm text-[#4B5563]">Belum ada statistik kunjungan populer.</p>
                )}
              </aside>
            </section>

            {/* Panduan Konten 4 Pilar (Adaptasi Kudagang Kemendag) */}
            <section
              aria-labelledby="kms-guidelines-heading"
              className="rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 id="kms-guidelines-heading" className="text-xl sm:text-2xl font-bold text-[#1D315F]">
                    Panduan Konten dan Standar Publikasi
                  </h2>
                  <p className="text-sm text-[#4B5563] mt-1 max-w-2xl">
                    Pelajari pedoman umum, standar kualitas informasi, serta ketentuan teknis video dan dokumen PDF sebelum mengajukan kontribusi.
                  </p>
                </div>
                <a
                  href="/kms/guidelines"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/kms/guidelines');
                  }}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] transition-colors shrink-0"
                >
                  <span>Buka Halaman Panduan</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(data.guidelines_preview || []).map((section) => {
                  const style = GUIDE_CARD_STYLES[section.section_key] || GUIDE_CARD_STYLES.general;
                  const Icon = style.Icon;
                  const target = `/kms/guidelines?section=${encodeURIComponent(section.section_key)}`;

                  return (
                    <a
                      key={section.section_key}
                      href={target}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(target);
                      }}
                      className="group kms-card-interactive flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4 hover:border-[#0284C7] hover:shadow-md transition-all"
                    >
                      <div className="space-y-3">
                        <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${style.accent}`}>
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h3 className="text-base font-bold text-[#1D315F] leading-snug group-hover:text-[#0284C7] transition-colors">
                          {section.title}
                        </h3>
                        <p className="text-xs text-[#4B5563] leading-relaxed">
                          {section.subtitle}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#006A63] group-hover:underline min-h-[44px]">
                        <span>{style.cta}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                      </span>
                    </a>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
