import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  PlayCircle,
  PlusCircle,
  Search,
  Users,
} from 'lucide-react';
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

export default function KmsHomePage({ auth, onNavigate, onOpenLogin }) {
  const [searchTerm, setSearchTerm] = useState('');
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
      <section className="border-b border-[#E5E7EB] bg-[#F4F7FB]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="max-w-3xl space-y-5">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-[#1D315F] leading-tight tracking-tight">
              Pusat Pengetahuan Terintegrasi{' '}
              <span className="text-[#5661F6]">ASN Kabupaten Buleleng</span>
            </h1>

            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed">
              Repository aset pengetahuan ASN CORPU untuk mendokumentasikan, memvalidasi, dan
              membagikan SOP, kajian teknis, artikel, serta materi pembelajaran lintas perangkat daerah.
            </p>

            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3 pt-1">
              <div className="flex-1 relative">
                <label htmlFor="kms-home-search" className="sr-only">
                  Cari judul atau kata kunci pengetahuan
                </label>
                <Search className="w-5 h-5 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="kms-home-search"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari judul, topik, kode dokumen, atau instansi..."
                  className="w-full min-h-[48px] pl-11 pr-4 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#4B5563] focus:border-[#1D315F]"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] px-6 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] transition-colors shrink-0"
              >
                Cari Pengetahuan
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/kms/repository')}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F] transition-colors"
              >
                <FolderOpen className="w-4 h-4" aria-hidden="true" />
                <span>Jelajahi Repository</span>
              </button>
              {(!auth.authenticated || auth.canContribute) && (
                <button
                  type="button"
                  onClick={handleContributeClick}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] transition-colors"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Ajukan Pengetahuan</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('/kms/guidelines')}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#4B5563] hover:text-[#1D315F] transition-colors"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Panduan Konten</span>
              </button>
            </div>
          </div>

          {!loading && !error && data?.stats && (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl">
              <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#1D315F]/10 text-[#1D315F] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-[#1D315F] leading-none">{data.stats.total_published}</p>
                  <p className="text-xs text-[#4B5563] mt-1 font-medium">Pengetahuan Terpublikasi</p>
                </div>
              </div>
              <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#5661F6]/10 text-[#5661F6] flex items-center justify-center shrink-0">
                  <FolderOpen className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-[#1D315F] leading-none">{data.stats.total_categories}</p>
                  <p className="text-xs text-[#4B5563] mt-1 font-medium">Kategori Pengetahuan</p>
                </div>
              </div>
              <div className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#006A63]/10 text-[#006A63] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-[#1D315F] leading-none">{data.stats.total_contributors}</p>
                  <p className="text-xs text-[#4B5563] mt-1 font-medium">Kontributor Aktif</p>
                </div>
              </div>
            </div>
          )}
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
                <div className="flex flex-wrap gap-2.5">
                  {data.categories.map((cat) => (
                    <a
                      key={cat.category_id}
                      href={`/kms/repository?category=${encodeURIComponent(cat.slug)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/kms/repository?category=${encodeURIComponent(cat.slug)}`);
                      }}
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#5661F6] hover:bg-[#F4F7FB] transition-colors"
                    >
                      <span>{cat.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs bg-[#F4F7FB] text-[#4B5563]">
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
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#1D315F]">
                    Pengetahuan Terbaru
                  </h2>
                  <a
                    href="/kms/repository?sort=latest"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/kms/repository?sort=latest');
                    }}
                    className="text-sm font-semibold text-[#006A63] hover:underline min-h-[44px] inline-flex items-center"
                  >
                    Lihat semua
                  </a>
                </div>

                {data.latest?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {data.latest.map((item) => (
                      <KnowledgeCard key={item.knowledge_id} item={item} onNavigate={onNavigate} />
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
                    <div
                      key={section.section_key}
                      className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4"
                    >
                      <div className="space-y-3">
                        <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${style.accent}`}>
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h3 className="text-base font-bold text-[#1D315F] leading-snug">
                          {section.title}
                        </h3>
                        <p className="text-xs text-[#4B5563] leading-relaxed">
                          {section.subtitle}
                        </p>
                      </div>

                      <a
                        href={target}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(target);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#006A63] hover:underline min-h-[44px]"
                      >
                        <span>{style.cta}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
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
