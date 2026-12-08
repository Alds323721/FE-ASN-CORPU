import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  FileText,
  FileUp,
  FolderOpen,
  Link2,
  PlayCircle,
  PlusCircle,
  RotateCcw,
} from 'lucide-react';
import kmsApi from '../services/kmsApi';
import { KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const SECTION_META = {
  general: { Icon: Compass, order: '01' },
  content_quality: { Icon: FileCheck2, order: '02' },
  video_guide: { Icon: PlayCircle, order: '03' },
  pdf_guide: { Icon: FileText, order: '04' },
};

const getInitialSectionFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get('section') || 'general';
};

function extractYoutubeVideoId(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        const id = parsed.searchParams.get('v');
        return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
      }
      const match = parsed.pathname.match(/^\/(embed|shorts|live)\/([A-Za-z0-9_-]{11})/);
      if (match) return match[2];
    }
    return null;
  } catch {
    return null;
  }
}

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
        <ol key={`${keyPrefix}-ol`} className="list-decimal pl-5 space-y-1.5 text-sm text-[#374151] leading-relaxed">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="list-disc pl-5 space-y-1.5 text-sm text-[#374151] leading-relaxed">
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
        <h3 key={`h-${index}`} className="text-base font-bold text-[#1D315F] pt-3 first:pt-0">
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
      <p key={`p-${index}`} className="text-sm text-[#374151] leading-relaxed">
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

  // Interactive self-check progress per section item
  const [checkedItems, setCheckedItems] = useState({});

  // Copy section link status (accessible live region outside button)
  const [copyState, setCopyState] = useState({ status: 'idle', message: '' });
  const copyTimerRef = useRef(null);

  // Interactive local PDF preflight check
  const [pdfCheckResult, setPdfCheckResult] = useState(null);

  // Interactive YouTube URL preflight check
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [videoCheckResult, setVideoCheckResult] = useState(null);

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

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const selectSection = (key) => {
    setActiveKey(key);
    window.history.replaceState({ route: 'kms' }, '', `/kms/guidelines?section=${encodeURIComponent(key)}`);
  };

  const activeIndex = sections.findIndex((s) => s.section_key === activeKey);
  const resolvedIndex = activeIndex >= 0 ? activeIndex : 0;
  const activeSection = sections[resolvedIndex] || null;
  const prevSection = resolvedIndex > 0 ? sections[resolvedIndex - 1] : null;
  const nextSection = resolvedIndex >= 0 && resolvedIndex < sections.length - 1 ? sections[resolvedIndex + 1] : null;

  const pdfMaxKb = Number(standards.pdf_max_size_kb || 10240);
  const pdfMaxMb = (pdfMaxKb / 1024).toFixed(1).replace(/\.0$/, '');
  const allowedExtensions = useMemo(
    () => (standards.pdf_allowed_extensions || ['pdf']).map((ext) => String(ext).toLowerCase()),
    [standards.pdf_allowed_extensions]
  );
  const maxAttachments = standards.max_attachments_per_knowledge || 5;
  const videoRatio = standards.video_aspect_ratio || '16:9';
  const videoMinRes = standards.video_min_resolution || '720p (1280x720)';
  const videoMinDur = standards.video_min_duration_minutes || 2;
  const videoMaxDur = standards.video_max_duration_minutes || 60;

  const checklistStats = useMemo(() => {
    let total = 0;
    let done = 0;
    sections.forEach((sec) => {
      const list = Array.isArray(sec.checklist_items) ? sec.checklist_items : [];
      total += list.length;
      list.forEach((_, idx) => {
        if (checkedItems[`${sec.section_key}:${idx}`]) done += 1;
      });
    });
    return { total, done };
  }, [sections, checkedItems]);

  const toggleChecklistItem = (sectionKey, idx) => {
    const id = `${sectionKey}:${idx}`;
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopySectionLink = async () => {
    if (!activeSection) return;
    const shareUrl = `${window.location.origin}/kms/guidelines?section=${encodeURIComponent(activeSection.section_key)}`;
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyState({ status: 'copied', message: 'Tautan disalin' });
    } catch {
      setCopyState({ status: 'failed', message: 'Gagal menyalin' });
    }

    copyTimerRef.current = setTimeout(() => {
      setCopyState({ status: 'idle', message: '' });
    }, 2200);
  };

  const handlePdfPreflightChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPdfCheckResult(null);
      return;
    }
    const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
    const sizeKb = Math.ceil(file.size / 1024);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    const extOk = allowedExtensions.includes(ext);
    const sizeOk = sizeKb <= pdfMaxKb;

    const issues = [];
    if (!extOk) {
      issues.push(`Ekstensi .${ext || 'tidak dikenal'} tidak sesuai (wajib ${allowedExtensions.map((x) => `.${x}`).join(', ')}).`);
    }
    if (!sizeOk) {
      issues.push(`Ukuran berkas ${sizeMb} MB (${sizeKb.toLocaleString('id-ID')} KB) melebihi batas maksimal ${pdfMaxMb} MB.`);
    }

    setPdfCheckResult({
      fileName: file.name,
      sizeLabel: `${sizeMb} MB (${sizeKb.toLocaleString('id-ID')} KB)`,
      ok: extOk && sizeOk,
      issues,
    });
  };

  const handleVideoPreflightSubmit = (e) => {
    e.preventDefault();
    const trimmed = videoUrlInput.trim();
    if (!trimmed) {
      setVideoCheckResult({
        ok: false,
        message: 'Masukkan tautan YouTube terlebih dahulu untuk diperiksa.',
      });
      return;
    }
    const videoId = extractYoutubeVideoId(trimmed);
    if (videoId) {
      setVideoCheckResult({
        ok: true,
        videoId,
        message: `Format tautan YouTube valid (ID Video: ${videoId}). Pastikan status video publik atau unlisted dengan rasio ${videoRatio}, resolusi minimal ${videoMinRes}, dan durasi ${videoMinDur} s.d. ${videoMaxDur} menit.`,
      });
    } else {
      setVideoCheckResult({
        ok: false,
        message: 'Tautan tidak dikenali sebagai URL video YouTube yang valid (gunakan format youtube.com/watch?v=... atau youtu.be/...).',
      });
    }
  };

  const handleContributeClick = () => {
    if (auth.authenticated) {
      onNavigate('/kms/contribute');
    } else {
      onOpenLogin('/kms/contribute');
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)]">
      {/* Institutional Header Banner */}
      <section className="bg-[#0F2043] text-white border-b border-[#1D315F]/20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-2xl space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Panduan Pengelolaan dan Kontribusi Konten KMS
              </h1>
              <p className="text-sm sm:text-[0.95rem] text-[#CBD5E1] leading-relaxed">
                Acuan resmi bagi ASN Kontributor, Reviewer SME, dan Admin BKPSDM agar setiap pengetahuan yang dipublikasikan memenuhi standar substansi dan teknis.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/kms/repository')}
                className="kms-hero-action group inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/25 bg-white/10 text-sm font-semibold text-white hover:bg-[#0284C7] hover:border-[#0284C7] transition-colors"
              >
                <FolderOpen className="w-4 h-4 text-[#93C5FD] group-hover:text-white transition-colors" aria-hidden="true" />
                <span>Jelajahi Repository</span>
              </button>
              {(!auth.authenticated || auth.canContribute) && (
                <button
                  type="button"
                  onClick={handleContributeClick}
                  className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1] transition-colors"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Mulai Kontribusi</span>
                </button>
              )}
            </div>
          </div>

          {/* Live Technical Limits Strip */}
          {!loading && !error && sections.length > 0 && (
            <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#CBD5E1]">
              <span>
                Batas PDF aktif: <strong className="text-white tabular-nums">{pdfMaxMb} MB</strong>
              </span>
              <span>
                Lampiran maksimal: <strong className="text-white tabular-nums">{maxAttachments} berkas</strong>
              </span>
              <span>
                Standar Video: <strong className="text-white">{videoRatio}, min. {videoMinRes}</strong> ({videoMinDur} s.d. {videoMaxDur} menit)
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Main Guidelines Workspace */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {loading && <KmsLoadingSkeleton message="Memuat panduan konten KMS..." count={3} />}

        {!loading && error && <KmsErrorState message={error} onRetry={loadGuidelines} />}

        {!loading && !error && activeSection && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Sidebar: Editorial Chapter Index + Compliance Progress */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20" aria-label="Navigasi bagian panduan">
              <div className="rounded-xl border border-[#E5E7EB] border-t-2 border-t-[#1D315F] bg-white overflow-hidden">
                <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E5E7EB]">
                  <h2 className="text-xs font-extrabold text-[#1D315F]">
                    Daftar Bagian Panduan
                  </h2>
                </div>

                <div className="divide-y divide-[#E5E7EB]">
                  {sections.map((sec, idx) => {
                    const meta = SECTION_META[sec.section_key] || {
                      Icon: Compass,
                      order: String(idx + 1).padStart(2, '0'),
                    };
                    const Icon = meta.Icon;
                    const selected = sec.section_key === activeSection.section_key;
                    const secItems = Array.isArray(sec.checklist_items) ? sec.checklist_items : [];
                    const secDone = secItems.filter((_, i) => checkedItems[`${sec.section_key}:${i}`]).length;

                    return (
                      <button
                        key={sec.section_key}
                        type="button"
                        onClick={() => selectSection(sec.section_key)}
                        aria-pressed={selected}
                        className={`w-full text-left px-4 py-3.5 min-h-[52px] flex items-start gap-3 transition-colors ${
                          selected
                            ? 'bg-[#F0F9FF] text-[#1D315F]'
                            : 'bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1D315F]'
                        }`}
                      >
                        <span
                          className={`kms-mono text-xs font-bold pt-0.5 tabular-nums shrink-0 ${
                            selected ? 'text-[#0284C7]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {meta.order}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm leading-snug ${selected ? 'font-bold text-[#1D315F]' : 'font-semibold'}`}>
                            {sec.title}
                          </p>
                          {secItems.length > 0 && (
                            <p className="text-[11px] text-[#64748B] mt-1 tabular-nums">
                              {secDone}/{secItems.length} poin ditandai
                            </p>
                          )}
                        </div>
                        <Icon
                          className={`w-4 h-4 shrink-0 mt-0.5 ${selected ? 'text-[#0284C7]' : 'text-[#94A3B8]'}`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Compliance Readiness Meter */}
              {checklistStats.total > 0 && (
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-bold text-[#1D315F]">
                      Progres Kesiapan Kontributor
                    </h2>
                    <span className="text-xs font-bold text-[#0284C7] tabular-nums">
                      {checklistStats.done}/{checklistStats.total}
                    </span>
                  </div>
                  <div
                    className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden"
                    role="progressbar"
                    aria-valuenow={checklistStats.done}
                    aria-valuemin={0}
                    aria-valuemax={checklistStats.total}
                    aria-label="Progres pengecekan poin kepatuhan"
                  >
                    <div
                      className="h-full bg-[#0284C7] transition-[width] duration-200"
                      style={{
                        width: `${Math.round((checklistStats.done / checklistStats.total) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-[#4B5563]">
                      {checklistStats.done === checklistStats.total
                        ? 'Seluruh poin kepatuhan sudah Anda periksa.'
                        : 'Centang poin kepatuhan di panel kanan saat mempersiapkan materi.'}
                    </p>
                    {checklistStats.done > 0 && (
                      <button
                        type="button"
                        onClick={() => setCheckedItems({})}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] hover:text-[#1D315F] shrink-0"
                        title="Reset centang"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </aside>

            {/* Right Editorial Reading Desk */}
            <article className="lg:col-span-8 rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
              {/* Article Title + Copy Section Link */}
              <div className="px-6 py-6 sm:px-8 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#1D315F] leading-snug">
                    {activeSection.title}
                  </h2>
                  {activeSection.subtitle && (
                    <p className="text-sm text-[#4B5563] leading-relaxed">
                      {activeSection.subtitle}
                    </p>
                  )}
                </div>

                {/* Accessible Copy Link Control */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopySectionLink}
                    data-copied={copyState.status === 'copied' ? '' : undefined}
                    data-failed={copyState.status === 'failed' ? '' : undefined}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#1D315F] hover:border-[#0284C7] hover:bg-[#F0F9FF] transition-colors"
                  >
                    {copyState.status === 'copied' ? (
                      <Check className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                    ) : (
                      <Link2 className="w-3.5 h-3.5 text-[#475569]" aria-hidden="true" />
                    )}
                    <span>Salin Tautan</span>
                  </button>
                  <span
                    role="status"
                    className={`text-xs font-semibold transition-opacity duration-150 ${
                      copyState.message ? 'opacity-100' : 'opacity-0'
                    } ${copyState.status === 'failed' ? 'text-red-700' : 'text-[#0284C7]'}`}
                  >
                    {copyState.message}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-7">
                {/* Dynamic PDF Standards + Local PDF Preflight Checker */}
                {activeSection.section_key === 'pdf_guide' && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[#E5E7EB] overflow-hidden">
                      <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E5E7EB]">
                        <h3 className="text-xs font-bold text-[#1D315F]">
                          Standar Teknis PDF Aktif (Konfigurasi Admin BKPSDM)
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB] bg-white">
                        <div className="p-4">
                          <p className="text-xs text-[#64748B]">Format Wajib</p>
                          <p className="text-sm font-extrabold text-[#1D315F] mt-1">
                            {allowedExtensions.join(', ').toUpperCase()}
                          </p>
                        </div>
                        <div className="p-4">
                          <p className="text-xs text-[#64748B]">Ukuran Maksimal</p>
                          <p className="text-sm font-extrabold text-[#1D315F] mt-1 tabular-nums">
                            {pdfMaxMb} MB ({pdfMaxKb.toLocaleString('id-ID')} KB)
                          </p>
                        </div>
                        <div className="p-4">
                          <p className="text-xs text-[#64748B]">Maksimal Lampiran</p>
                          <p className="text-sm font-extrabold text-[#1D315F] mt-1 tabular-nums">
                            {maxAttachments} berkas / konten
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Local PDF Preflight Validator */}
                    <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF]/60 p-4 sm:p-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-bold text-[#1D315F]">
                            Uji Kelayakan Berkas PDF (Lokal)
                          </h4>
                          <p className="text-xs text-[#475569] mt-0.5">
                            Periksa ekstensi dan ukuran berkas langsung di perangkat Anda sebelum mengajukan kontribusi. Berkas tidak diunggah ke server.
                          </p>
                        </div>
                        <label className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-lg bg-[#1D315F] text-white text-xs font-semibold hover:bg-[#152549] transition-colors cursor-pointer shrink-0">
                          <FileUp className="w-4 h-4" aria-hidden="true" />
                          <span>Pilih Berkas PDF</span>
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={handlePdfPreflightChange}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      {pdfCheckResult && (
                        <div
                          role="status"
                          className={`rounded-lg border p-3.5 text-xs space-y-1.5 ${
                            pdfCheckResult.ok
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                              : 'border-red-200 bg-red-50 text-red-900'
                          }`}
                        >
                          <p className="font-bold flex items-center gap-1.5">
                            {pdfCheckResult.ok ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {pdfCheckResult.fileName} ({pdfCheckResult.sizeLabel})
                            </span>
                          </p>
                          {pdfCheckResult.ok ? (
                            <p>Berkas memenuhi ketentuan format dan batas ukuran maksimal KMS.</p>
                          ) : (
                            <ul className="list-disc pl-5 space-y-0.5">
                              {pdfCheckResult.issues.map((issue, idx) => (
                                <li key={idx}>{issue}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Dynamic Video Standards + Live YouTube URL Checker */}
                {activeSection.section_key === 'video_guide' && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[#E5E7EB] overflow-hidden">
                      <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E5E7EB]">
                        <h3 className="text-xs font-bold text-[#1D315F]">
                          Standar Teknis Video Aktif (Konfigurasi Admin BKPSDM)
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB] bg-white">
                        <div className="p-4">
                          <p className="text-xs text-[#64748B]">Rasio Video</p>
                          <p className="text-sm font-extrabold text-[#1D315F] mt-1">{videoRatio}</p>
                        </div>
                        <div className="p-4">
                          <p className="text-xs text-[#64748B]">Resolusi Minimal</p>
                          <p className="text-sm font-extrabold text-[#1D315F] mt-1">{videoMinRes}</p>
                        </div>
                        <div className="p-4">
                          <p className="text-xs text-[#64748B]">Rentang Durasi</p>
                          <p className="text-sm font-extrabold text-[#1D315F] mt-1 tabular-nums">
                            {videoMinDur} sampai {videoMaxDur} menit
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Interactive YouTube URL Preflight Validator */}
                    <form
                      onSubmit={handleVideoPreflightSubmit}
                      className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF]/60 p-4 sm:p-5 space-y-3"
                    >
                      <div>
                        <h4 className="text-sm font-bold text-[#1D315F]">
                          Uji Format Tautan YouTube
                        </h4>
                        <p className="text-xs text-[#475569] mt-0.5">
                          Tempel tautan video YouTube untuk memastikan format URL dapat dikenali oleh pemutar KMS.
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <label htmlFor="kms-guide-video-url" className="sr-only">
                          Tautan YouTube untuk diperiksa
                        </label>
                        <input
                          id="kms-guide-video-url"
                          type="url"
                          value={videoUrlInput}
                          onChange={(e) => {
                            setVideoUrlInput(e.target.value);
                            if (videoCheckResult) setVideoCheckResult(null);
                          }}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="flex-1 min-h-[42px] px-3.5 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#111827] placeholder:text-[#64748B] focus:border-[#0284C7]"
                        />
                        <button
                          type="submit"
                          className="min-h-[42px] px-4 rounded-lg bg-[#1D315F] text-white text-xs font-semibold hover:bg-[#152549] transition-colors shrink-0"
                        >
                          Periksa Tautan
                        </button>
                      </div>
                      {videoCheckResult && (
                        <div
                          role="status"
                          className={`rounded-lg border p-3 text-xs flex items-start gap-2 ${
                            videoCheckResult.ok
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                              : 'border-red-200 bg-red-50 text-red-900'
                          }`}
                        >
                          {videoCheckResult.ok ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                          <span>{videoCheckResult.message}</span>
                        </div>
                      )}
                    </form>
                  </div>
                )}

                {/* Interactive Compliance Self-Check */}
                {Array.isArray(activeSection.checklist_items) && activeSection.checklist_items.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#1D315F]">
                        Poin Kunci Kepatuhan
                      </h3>
                      <span className="text-xs text-[#64748B]">
                        Centang sebagai daftar periksa pribadi
                      </span>
                    </div>

                    <ul className="space-y-2">
                      {activeSection.checklist_items.map((item, idx) => {
                        const isChecked = Boolean(checkedItems[`${activeSection.section_key}:${idx}`]);
                        return (
                          <li key={idx}>
                            <label
                              className={`flex items-start gap-3 p-3 rounded-lg border min-h-[44px] cursor-pointer transition-colors ${
                                isChecked
                                  ? 'border-[#BAE6FD] bg-[#F0F9FF]/70 text-[#1D315F]'
                                  : 'border-[#E5E7EB] bg-[#F8FAFC]/60 text-[#111827] hover:border-[#CBD5E1]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleChecklistItem(activeSection.section_key, idx)}
                                className="mt-1 w-4 h-4 rounded border-[#94A3B8] text-[#0284C7] accent-[#0284C7] shrink-0"
                              />
                              <span
                                className={`text-sm leading-relaxed ${
                                  isChecked ? 'font-medium text-[#1D315F]' : ''
                                }`}
                              >
                                {item}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Formatted Editorial Guideline Body */}
                <div className="pt-5 border-t border-[#E5E7EB] space-y-3">
                  {renderFormattedContent(activeSection.content_body)}
                </div>

                {/* Sequential Chapter Navigation Footer */}
                {(prevSection || nextSection) && (
                  <nav
                    aria-label="Navigasi antar bagian panduan"
                    className="pt-6 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3"
                  >
                    {prevSection ? (
                      <button
                        type="button"
                        onClick={() => selectSection(prevSection.section_key)}
                        className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#0284C7] hover:bg-[#F0F9FF] transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate max-w-[220px]">{prevSection.title}</span>
                      </button>
                    ) : (
                      <span />
                    )}

                    {nextSection && (
                      <button
                        type="button"
                        onClick={() => selectSection(nextSection.section_key)}
                        className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#0284C7] hover:bg-[#F0F9FF] transition-colors ml-auto"
                      >
                        <span className="truncate max-w-[220px]">{nextSection.title}</span>
                        <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                    )}
                  </nav>
                )}
              </div>
            </article>
          </div>
        )}
      </div>
    </div>
  );
}
