import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  FileCheck2,
  FileText,
  PlayCircle,
  PlusCircle,
} from 'lucide-react';
import kmsApi from '../services/kmsApi';
import { KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const SECTION_META = {
  general: { Icon: Compass, badge: 'Bagian 1' },
  content_quality: { Icon: FileCheck2, badge: 'Bagian 2' },
  video_guide: { Icon: PlayCircle, badge: 'Bagian 3' },
  pdf_guide: { Icon: FileText, badge: 'Bagian 4' },
};

const getInitialSectionFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get('section') || 'general';
};

function renderInlineBold(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#111827]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedContent(content) {
  if (!content) return null;
  const lines = String(content).split(/\r?\n/);
  const blocks = [];
  let listItems = [];
  let listType = null;

  const flushList = (keyPrefix) => {
    if (listItems.length === 0) return;
    if (listType === 'ol') {
      blocks.push(
        <ol key={`${keyPrefix}-ol`} className="list-decimal pl-5 space-y-1.5 text-sm text-[#4B5563] leading-relaxed">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="list-disc pl-5 space-y-1.5 text-sm text-[#4B5563] leading-relaxed">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item)}</li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`b-${index}`);
      return;
    }

    const headingMatch = line.match(/^#{2,4}\s+(.+)$/);
    if (headingMatch) {
      flushList(`h-${index}`);
      blocks.push(
        <h3 key={`h-${index}`} className="text-base font-bold text-[#1D315F] pt-2">
          {renderInlineBold(headingMatch[1])}
        </h3>
      );
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      if (listType && listType !== 'ol') flushList(`ol-${index}`);
      listType = 'ol';
      listItems.push(orderedMatch[1]);
      return;
    }

    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      if (listType && listType !== 'ul') flushList(`ul-${index}`);
      listType = 'ul';
      listItems.push(bulletMatch[1]);
      return;
    }

    flushList(`p-${index}`);
    blocks.push(
      <p key={`p-${index}`} className="text-sm text-[#4B5563] leading-relaxed">
        {renderInlineBold(line)}
      </p>
    );
  });

  flushList('end');
  return blocks;
}

export default function KmsGuidelinesPage({ auth, onNavigate, onOpenLogin }) {
  const [sections, setSections] = useState([]);
  const [standards, setStandards] = useState({});
  const [activeKey, setActiveKey] = useState(getInitialSectionFromUrl);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadGuidelines = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kmsApi.getGuidelines();
      const loadedSections = res?.data?.data?.sections || [];
      setSections(loadedSections);
      setStandards(res?.data?.data?.technical_standards || {});
      setActiveKey((prevKey) => {
        if (loadedSections.length > 0 && !loadedSections.some((s) => s.section_key === prevKey)) {
          return loadedSections[0].section_key;
        }
        return prevKey;
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat panduan konten KMS.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGuidelines();
  }, [loadGuidelines]);

  const selectSection = (key) => {
    setActiveKey(key);
    window.history.replaceState({ route: 'kms' }, '', `/kms/guidelines?section=${encodeURIComponent(key)}`);
  };

  const activeSection = sections.find((s) => s.section_key === activeKey) || sections[0] || null;
  const pdfMaxKb = Number(standards.pdf_max_size_kb || 10240);
  const pdfMaxMb = (pdfMaxKb / 1024).toFixed(1).replace(/\.0$/, '');

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">
            Panduan Pengelolaan dan Kontribusi Konten KMS
          </h1>
          <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">
            Acuan resmi bagi ASN Kontributor, Reviewer SME, dan Admin BKPSDM agar setiap pengetahuan yang dipublikasikan memenuhi standar substansi dan teknis.
          </p>
        </div>
        {(!auth.authenticated || auth.canContribute) && (
          <button
            type="button"
            onClick={() => {
              if (auth.authenticated) {
                onNavigate('/kms/contribute');
              } else {
                onOpenLogin('/kms/contribute');
              }
            }}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] shrink-0"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>Mulai Kontribusi</span>
          </button>
        )}
      </div>

      {loading && <KmsLoadingSkeleton message="Memuat panduan konten KMS..." count={3} />}

      {!loading && error && <KmsErrorState message={error} onRetry={loadGuidelines} />}

      {!loading && !error && activeSection && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Navigasi 4 Bagian Utama */}
          <aside className="lg:col-span-4 space-y-3" aria-label="Navigasi bagian panduan">
            {sections.map((sec) => {
              const meta = SECTION_META[sec.section_key] || SECTION_META.general;
              const Icon = meta.Icon;
              const selected = sec.section_key === activeSection.section_key;

              return (
                <button
                  key={sec.section_key}
                  type="button"
                  onClick={() => selectSection(sec.section_key)}
                  aria-pressed={selected}
                  className={`kms-card-interactive w-full text-left p-4 rounded-xl border transition-all min-h-[44px] flex items-start gap-3 ${
                    selected
                      ? 'border-[#0284C7] border-l-4 border-l-[#0284C7] bg-[#F0F9FF] shadow-sm'
                      : 'border-[#E5E7EB] bg-white hover:border-[#0284C7] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      selected ? 'bg-[#1D315F] text-white' : 'bg-[#F1F5F9] text-[#1D315F]'
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${selected ? 'text-[#0284C7]' : 'text-[#64748B]'}`}>
                      {meta.badge}
                    </span>
                    <p className="text-sm font-bold text-[#1D315F] leading-snug mt-0.5">
                      {sec.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Konten Panduan Aktif + Tabel Standar Dinamis */}
          <article className="lg:col-span-8 rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#E5E7EB] pb-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1D315F]">
                {activeSection.title}
              </h2>
              {activeSection.subtitle && (
                <p className="text-sm text-[#4B5563] mt-1.5">{activeSection.subtitle}</p>
              )}
            </div>

            {activeSection.section_key === 'pdf_guide' && (
              <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#1D315F]">Standar Teknis PDF Aktif (Konfigurasi Admin BKPSDM)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3">
                    <p className="text-xs text-[#4B5563]">Format Wajib</p>
                    <p className="font-bold text-[#1D315F] mt-0.5">
                      {(standards.pdf_allowed_extensions || ['pdf']).join(', ').toUpperCase()}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3">
                    <p className="text-xs text-[#4B5563]">Ukuran Maksimal</p>
                    <p className="font-bold text-[#1D315F] mt-0.5">
                      {pdfMaxMb} MB ({pdfMaxKb.toLocaleString('id-ID')} KB)
                    </p>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3">
                    <p className="text-xs text-[#4B5563]">Maksimal Lampiran</p>
                    <p className="font-bold text-[#1D315F] mt-0.5">
                      {standards.max_attachments_per_knowledge || 5} berkas / konten
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeSection.section_key === 'video_guide' && (
              <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#1D315F]">Standar Teknis Video Aktif (Konfigurasi Admin BKPSDM)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3">
                    <p className="text-xs text-[#4B5563]">Rasio Video</p>
                    <p className="font-bold text-[#1D315F] mt-0.5">{standards.video_aspect_ratio || '16:9'}</p>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3">
                    <p className="text-xs text-[#4B5563]">Resolusi Minimal</p>
                    <p className="font-bold text-[#1D315F] mt-0.5">{standards.video_min_resolution || '720p (1280x720)'}</p>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3">
                    <p className="text-xs text-[#4B5563]">Rentang Durasi</p>
                    <p className="font-bold text-[#1D315F] mt-0.5">
                      {standards.video_min_duration_minutes || 2} sampai {standards.video_max_duration_minutes || 60} menit
                    </p>
                  </div>
                </div>
              </div>
            )}

            {Array.isArray(activeSection.checklist_items) && activeSection.checklist_items.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-[#1D315F]">Poin Kunci Kepatuhan</h3>
                <ul className="space-y-2">
                  {activeSection.checklist_items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#111827] leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#006A63] shrink-0 mt-1" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
              {renderFormattedContent(activeSection.content_body)}
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
