import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Eye,
  FileEdit,
  RotateCcw,
  Save,
  Sliders,
  X,
} from 'lucide-react';
import kmsApi from '../../services/kmsApi';
import KmsAdminHeader from '../../components/KmsAdminHeader';
import KmsAdminDialog from '../../components/KmsAdminDialog';
import { KmsErrorState, KmsLoadingSkeleton } from '../../components/KmsStateFeedback';

const DEFAULT_SETTINGS = {
  pdf_max_size_kb: 10240,
  max_attachments_per_knowledge: 5,
  thumbnail_max_size_kb: 2048,
  video_min_duration_minutes: 2,
  video_max_duration_minutes: 60,
  video_min_resolution: '720p (1280x720)',
  video_aspect_ratio: '16:9',
};

const ASPECT_RATIO_PRESETS = ['16:9', '4:3', '9:16'];
const RESOLUTION_PRESETS = ['720p (1280x720)', '1080p (1920x1080)'];

const formatKbToMb = (kb) => {
  const num = Number(kb);
  if (!Number.isFinite(num) || num <= 0) return '-';
  return `${(num / 1024).toFixed(1).replace('.', ',')} MB`;
};

const toGuideForm = (item) => ({
  title: item?.title || '',
  subtitle: item?.subtitle || '',
  content_body: item?.content_body || '',
  checklistText: Array.isArray(item?.checklist_items) ? item.checklist_items.join('\n') : '',
});

const areGuideFormsEqual = (a, b) =>
  a.title === b.title &&
  a.subtitle === b.subtitle &&
  a.content_body === b.content_body &&
  a.checklistText === b.checklistText;

const areSettingsEqual = (a, b) =>
  Number(a.pdf_max_size_kb) === Number(b.pdf_max_size_kb) &&
  Number(a.max_attachments_per_knowledge) === Number(b.max_attachments_per_knowledge) &&
  Number(a.thumbnail_max_size_kb) === Number(b.thumbnail_max_size_kb) &&
  Number(a.video_min_duration_minutes) === Number(b.video_min_duration_minutes) &&
  Number(a.video_max_duration_minutes) === Number(b.video_max_duration_minutes) &&
  String(a.video_min_resolution || '') === String(b.video_min_resolution || '') &&
  String(a.video_aspect_ratio || '') === String(b.video_aspect_ratio || '');

export default function KmsAdminGuidelinesPage({ onNavigate }) {
  const [guidelines, setGuidelines] = useState([]);
  const [selectedKey, setSelectedKey] = useState('general');
  const [editorMode, setEditorMode] = useState('edit');

  const [guideForm, setGuideForm] = useState({ title: '', subtitle: '', content_body: '', checklistText: '' });
  const [savedGuideForm, setSavedGuideForm] = useState({ title: '', subtitle: '', content_body: '', checklistText: '' });

  const [settingsForm, setSettingsForm] = useState(DEFAULT_SETTINGS);
  const [savedSettingsForm, setSavedSettingsForm] = useState(DEFAULT_SETTINGS);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [settingsError, setSettingsError] = useState('');
  const [guideError, setGuideError] = useState('');

  const [savingGuide, setSavingGuide] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const [unsavedSwitchDialog, setUnsavedSwitchDialog] = useState({ open: false, targetKey: '' });

  const selectedKeyRef = useRef(selectedKey);
  useEffect(() => {
    selectedKeyRef.current = selectedKey;
  }, [selectedKey]);
  const sectionTabRefs = useRef([]);
  const modeTabRefs = useRef([]);
  const vidMinRef = useRef(null);

  const applySection = useCallback((item) => {
    if (!item) return;
    const next = toGuideForm(item);
    setSelectedKey(item.section_key);
    setGuideForm(next);
    setSavedGuideForm(next);
    setGuideError('');
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kmsApi.getAdminGuidelines();
      const loadedGuides = res?.data?.data?.guidelines || [];
      const loadedSettings = res?.data?.data?.settings || [];
      setGuidelines(loadedGuides);

      if (loadedGuides.length > 0) {
        const current =
          loadedGuides.find((g) => g.section_key === selectedKeyRef.current) || loadedGuides[0];
        applySection(current);
      }

      const nextSettings = { ...DEFAULT_SETTINGS };
      loadedSettings.forEach((s) => {
        if (s.setting_key in nextSettings) {
          nextSettings[s.setting_key] = s.typed_value;
        }
      });
      setSettingsForm(nextSettings);
      setSavedSettingsForm(nextSettings);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat panduan dan pengaturan KMS.');
    } finally {
      setLoading(false);
    }
  }, [applySection]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const isGuideDirty = useMemo(
    () => !areGuideFormsEqual(guideForm, savedGuideForm),
    [guideForm, savedGuideForm]
  );

  const isSettingsDirty = useMemo(
    () => !areSettingsEqual(settingsForm, savedSettingsForm),
    [settingsForm, savedSettingsForm]
  );

  const parsedChecklist = useMemo(
    () =>
      guideForm.checklistText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    [guideForm.checklistText]
  );

  const handleSelectSection = (key) => {
    if (key === selectedKey) return;
    if (isGuideDirty) {
      setUnsavedSwitchDialog({ open: true, targetKey: key });
      return;
    }
    const found = guidelines.find((g) => g.section_key === key);
    applySection(found);
  };

  const confirmDiscardAndSwitch = () => {
    const target = guidelines.find((g) => g.section_key === unsavedSwitchDialog.targetKey);
    setUnsavedSwitchDialog({ open: false, targetKey: '' });
    if (target) {
      applySection(target);
    }
  };

  const handleSectionTabKeyDown = (e, idx) => {
    const count = guidelines.length;
    if (count === 0) return;
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    else return;

    e.preventDefault();
    const targetKey = guidelines[nextIdx].section_key;
    handleSelectSection(targetKey);
    sectionTabRefs.current[nextIdx]?.focus();
  };

  const handleModeTabKeyDown = (e, idx) => {
    const modes = ['edit', 'preview'];
    let nextIdx = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') nextIdx = (idx + 1) % modes.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = 1;
    else return;

    e.preventDefault();
    setEditorMode(modes[nextIdx]);
    modeTabRefs.current[nextIdx]?.focus();
  };

  const handleSaveGuideline = async (e) => {
    e.preventDefault();
    setGuideError('');
    setFeedback({ type: '', message: '' });

    const trimmedTitle = guideForm.title.trim();
    const trimmedBody = guideForm.content_body.trim();
    if (trimmedTitle.length < 3) {
      setGuideError('Judul bagian panduan minimal 3 karakter.');
      return;
    }
    if (trimmedBody.length < 10) {
      setGuideError('Isi panduan minimal 10 karakter.');
      return;
    }

    setSavingGuide(true);
    try {
      const payload = {
        title: trimmedTitle,
        subtitle: guideForm.subtitle.trim(),
        content_body: trimmedBody,
        checklist_items: parsedChecklist,
      };
      await kmsApi.updateAdminGuideline(selectedKey, payload);

      const updatedSnapshot = {
        title: payload.title,
        subtitle: payload.subtitle,
        content_body: payload.content_body,
        checklistText: payload.checklist_items.join('\n'),
      };
      setGuideForm(updatedSnapshot);
      setSavedGuideForm(updatedSnapshot);
      setGuidelines((prev) =>
        prev.map((item) =>
          item.section_key === selectedKey
            ? {
                ...item,
                title: payload.title,
                subtitle: payload.subtitle,
                content_body: payload.content_body,
                checklist_items: payload.checklist_items,
              }
            : item
        )
      );
      setFeedback({ type: 'success', message: `Panduan "${payload.title}" berhasil diperbarui.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Gagal menyimpan panduan.',
      });
    } finally {
      setSavingGuide(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsError('');
    setFeedback({ type: '', message: '' });

    const pdfMax = Number(settingsForm.pdf_max_size_kb);
    const maxAtt = Number(settingsForm.max_attachments_per_knowledge);
    const thumbMax = Number(settingsForm.thumbnail_max_size_kb);
    const vidMin = Number(settingsForm.video_min_duration_minutes);
    const vidMax = Number(settingsForm.video_max_duration_minutes);

    if (!Number.isFinite(pdfMax) || pdfMax < 512 || pdfMax > 102400) {
      setSettingsError('Ukuran maksimal PDF harus antara 512 KB dan 102.400 KB (100 MB).');
      return;
    }
    if (!Number.isFinite(thumbMax) || thumbMax < 256 || thumbMax > 10240) {
      setSettingsError('Ukuran maksimal thumbnail harus antara 256 KB dan 10.240 KB (10 MB).');
      return;
    }
    if (!Number.isFinite(maxAtt) || maxAtt < 1 || maxAtt > 20) {
      setSettingsError('Maksimal lampiran per konten harus antara 1 sampai 20 berkas.');
      return;
    }
    if (!Number.isFinite(vidMin) || !Number.isFinite(vidMax) || vidMin >= vidMax) {
      setSettingsError('Durasi minimal video harus lebih kecil daripada durasi maksimal video.');
      vidMinRef.current?.focus();
      return;
    }

    setSavingSettings(true);
    try {
      const payload = {
        pdf_max_size_kb: Math.round(pdfMax),
        max_attachments_per_knowledge: Math.round(maxAtt),
        thumbnail_max_size_kb: Math.round(thumbMax),
        video_min_duration_minutes: Math.round(vidMin),
        video_max_duration_minutes: Math.round(vidMax),
        video_min_resolution: String(settingsForm.video_min_resolution || '').trim(),
        video_aspect_ratio: String(settingsForm.video_aspect_ratio || '').trim(),
      };
      await kmsApi.updateAdminSettings(payload);
      setSettingsForm(payload);
      setSavedSettingsForm(payload);
      setFeedback({ type: 'success', message: 'Pengaturan standar teknis video, thumbnail, dan PDF berhasil disimpan.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Gagal menyimpan pengaturan standar teknis.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-full pb-12">
      <KmsAdminHeader
        title="Panduan Konten dan Standar Teknis"
        description="Ubah teks pedoman 4 bagian serta konfigurasi ukuran PDF, thumbnail, resolusi video, dan batas lampiran secara dinamis."
        currentPath="/kms/admin/guidelines"
        onNavigate={onNavigate}
        actions={
          <button
            type="button"
            onClick={() => onNavigate('/kms/guidelines')}
            className="kms-hero-action inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Lihat Halaman Panduan Publik</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        }
      />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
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

        {loading && <KmsLoadingSkeleton message="Memuat editor panduan dan konfigurasi..." count={3} />}
        {!loading && error && <KmsErrorState message={error} onRetry={loadAll} />}

        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start kms-reveal">
            {/* Left: Editor 4 Bagian Panduan + Live Preview */}
            <section className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden">
              <div className="px-5 sm:px-6 pt-5 pb-0 border-b border-[#E5E7EB] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 id="kms-guide-editor-heading" className="text-lg font-extrabold text-[#1D315F]">
                        Editor Konten Panduan
                      </h2>
                      {isGuideDirty && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-amber-300 bg-[#FEF3C7] text-[11px] font-bold text-[#92400E]">
                          Perubahan belum disimpan
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#4B5563] mt-0.5">
                      Pilih salah satu dari {guidelines.length} pilar panduan lalu ubah atau pratinjau langsung.
                    </p>
                  </div>

                  {/* Mode Switcher: Editor vs Pratinjau */}
                  <div
                    role="tablist"
                    aria-label="Mode tampilan editor panduan"
                    className="inline-flex rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-0.5"
                  >
                    {[
                      { key: 'edit', label: 'Editor', Icon: FileEdit },
                      { key: 'preview', label: 'Pratinjau', Icon: Eye },
                    ].map((m, idx) => {
                      const ModeIcon = m.Icon;
                      const isActive = editorMode === m.key;
                      return (
                        <button
                          key={m.key}
                          ref={(el) => {
                            modeTabRefs.current[idx] = el;
                          }}
                          type="button"
                          role="tab"
                          id={`kms-editor-mode-${m.key}`}
                          aria-selected={isActive}
                          tabIndex={isActive ? 0 : -1}
                          onClick={() => setEditorMode(m.key)}
                          onKeyDown={(e) => handleModeTabKeyDown(e, idx)}
                          className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-md text-xs font-bold transition-colors ${
                            isActive
                              ? 'bg-[#1D315F] text-white'
                              : 'text-[#4B5563] hover:text-[#1D315F]'
                          }`}
                        >
                          <ModeIcon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4-Section Tablist */}
                <div
                  role="tablist"
                  aria-label="Pilih bagian panduan konten"
                  className="kms-tablist -mb-px gap-1.5"
                >
                  {guidelines.map((g, idx) => {
                    const isSelected = selectedKey === g.section_key;
                    return (
                      <button
                        key={g.section_key}
                        ref={(el) => {
                          sectionTabRefs.current[idx] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`kms-guide-section-tab-${g.section_key}`}
                        aria-selected={isSelected}
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => handleSelectSection(g.section_key)}
                        onKeyDown={(e) => handleSectionTabKeyDown(e, idx)}
                        className={`kms-tab inline-flex items-center gap-2 min-h-[44px] px-3.5 text-xs font-bold whitespace-nowrap transition-colors ${
                          isSelected
                            ? 'text-[#1D315F]'
                            : 'text-[#4B5563] hover:text-[#1D315F]'
                        }`}
                      >
                        <span
                          className={`kms-mono text-[11px] tabular-nums ${
                            isSelected ? 'text-[#0369A1]' : 'text-[#4B5563]'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{g.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                role="tabpanel"
                aria-labelledby={`kms-guide-section-tab-${selectedKey}`}
                className="p-5 sm:p-6"
              >
                {editorMode === 'edit' ? (
                  <form
                    onSubmit={handleSaveGuideline}
                    aria-labelledby="kms-guide-editor-heading"
                    className="space-y-4"
                  >
                    {guideError && (
                      <div role="alert" className="rounded-lg border border-red-200 bg-[#FEF2F2] p-3 text-xs font-semibold text-[#991B1B] flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{guideError}</span>
                      </div>
                    )}

                    <div>
                      <label htmlFor="kms-g-title" className="block text-xs font-bold text-[#1D315F] mb-1">
                        Judul Bagian <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="kms-g-title"
                        name="guideline_title"
                        type="text"
                        required
                        minLength={3}
                        maxLength={180}
                        value={guideForm.title}
                        onChange={(e) => setGuideForm((p) => ({ ...p, title: e.target.value }))}
                        className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827]"
                      />
                    </div>

                    <div>
                      <label htmlFor="kms-g-sub" className="block text-xs font-bold text-[#1D315F] mb-1">
                        Subjudul Ringkas
                      </label>
                      <input
                        id="kms-g-sub"
                        name="guideline_subtitle"
                        type="text"
                        maxLength={255}
                        value={guideForm.subtitle}
                        onChange={(e) => setGuideForm((p) => ({ ...p, subtitle: e.target.value }))}
                        className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label htmlFor="kms-g-checks" className="block text-xs font-bold text-[#1D315F]">
                          Poin Checklist (1 baris per poin)
                        </label>
                        <span className="kms-mono text-[11px] font-semibold text-[#4B5563] tabular-nums">
                          {parsedChecklist.length} poin
                        </span>
                      </div>
                      <textarea
                        id="kms-g-checks"
                        name="guideline_checklist"
                        rows={4}
                        value={guideForm.checklistText}
                        onChange={(e) => setGuideForm((p) => ({ ...p, checklistText: e.target.value }))}
                        placeholder="Tuliskan satu poin checklist pada setiap baris baru..."
                        className="kms-field-control w-full p-3 rounded-lg border bg-white text-xs sm:text-sm text-[#111827] leading-relaxed"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label htmlFor="kms-g-body" className="block text-xs font-bold text-[#1D315F]">
                          Isi Panduan <span aria-hidden="true">*</span>
                        </label>
                        <span className="kms-mono text-[11px] font-semibold text-[#4B5563] tabular-nums">
                          {guideForm.content_body.trim().length} karakter
                        </span>
                      </div>
                      <textarea
                        id="kms-g-body"
                        name="guideline_body"
                        rows={7}
                        required
                        minLength={10}
                        value={guideForm.content_body}
                        onChange={(e) => setGuideForm((p) => ({ ...p, content_body: e.target.value }))}
                        className="kms-field-control w-full p-3 rounded-lg border bg-white text-sm text-[#111827] leading-relaxed"
                      />
                    </div>

                    <div className="pt-2 flex flex-wrap items-center gap-2.5">
                      <button
                        type="submit"
                        disabled={savingGuide}
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] disabled:opacity-60 transition-colors"
                      >
                        <Save className="w-4 h-4" aria-hidden="true" />
                        <span>{savingGuide ? 'Menyimpan...' : 'Simpan Panduan Bagian Ini'}</span>
                      </button>

                      {isGuideDirty && (
                        <button
                          type="button"
                          disabled={savingGuide}
                          onClick={() => {
                            setGuideForm(savedGuideForm);
                            setGuideError('');
                          }}
                          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F] transition-colors"
                        >
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />
                          <span>Batalkan Perubahan</span>
                        </button>
                      )}
                    </div>
                  </form>
                ) : (
                  <div className="space-y-5">
                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-5 space-y-2">
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#1D315F]">
                        {guideForm.title || 'Judul Bagian Belum Diisi'}
                      </h3>
                      {guideForm.subtitle && (
                        <p className="text-sm text-[#4B5563] leading-relaxed">{guideForm.subtitle}</p>
                      )}
                    </div>

                    {parsedChecklist.length > 0 && (
                      <div className="space-y-2.5">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                          Poin Checklist ({parsedChecklist.length})
                        </p>
                        <ul className="space-y-2">
                          {parsedChecklist.map((point, idx) => (
                            <li key={`${idx}-${point.slice(0, 12)}`} className="flex items-start gap-2.5 text-sm text-[#111827]">
                              <CheckCircle2 className="w-4 h-4 text-[#006A63] shrink-0 mt-0.5" aria-hidden="true" />
                              <span className="leading-relaxed">{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">Isi Panduan</p>
                      <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 text-sm text-[#111827] leading-relaxed whitespace-pre-line">
                        {guideForm.content_body || 'Isi panduan masih kosong.'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditorMode('edit')}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#1D315F] bg-white text-xs font-semibold text-[#1D315F] hover:bg-[#F4F7FB]"
                    >
                      <FileEdit className="w-4 h-4" aria-hidden="true" />
                      <span>Kembali ke Mode Editor</span>
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Right: Form Konfigurasi Standar Teknis */}
            <form
              onSubmit={handleSaveSettings}
              aria-labelledby="kms-settings-heading"
              className="lg:col-span-5 rounded-2xl border border-[#E5E7EB] border-t-2 border-t-[#1D315F] bg-white p-5 sm:p-6 space-y-5 lg:sticky lg:top-24"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-[#0369A1] shrink-0" aria-hidden="true" />
                    <h2 id="kms-settings-heading" className="text-lg font-extrabold text-[#1D315F]">
                      Konfigurasi Standar Teknis
                    </h2>
                  </div>
                  {isSettingsDirty && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-amber-300 bg-[#FEF3C7] text-[11px] font-bold text-[#92400E]">
                      Belum disimpan
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  Batas ini langsung berlaku pada validasi unggahan PDF, thumbnail, lampiran, dan pedoman video kontributor.
                </p>

                {/* Live Summary Strip */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-2">
                    <p className="text-[11px] font-semibold text-[#4B5563]">PDF Maks</p>
                    <p className="kms-mono text-xs font-extrabold text-[#1D315F] tabular-nums">
                      {formatKbToMb(settingsForm.pdf_max_size_kb)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-2">
                    <p className="text-[11px] font-semibold text-[#4B5563]">Thumbnail</p>
                    <p className="kms-mono text-xs font-extrabold text-[#1D315F] tabular-nums">
                      {formatKbToMb(settingsForm.thumbnail_max_size_kb)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-2">
                    <p className="text-[11px] font-semibold text-[#4B5563]">Durasi Video</p>
                    <p className="kms-mono text-xs font-extrabold text-[#1D315F] tabular-nums">
                      {settingsForm.video_min_duration_minutes}-{settingsForm.video_max_duration_minutes} mnt
                    </p>
                  </div>
                </div>
              </div>

              {settingsError && (
                <div role="alert" className="rounded-lg border border-red-200 bg-[#FEF2F2] p-3 text-xs font-semibold text-[#991B1B] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{settingsError}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label htmlFor="set-pdf-max" className="block text-xs font-bold text-[#1D315F]">
                      Ukuran Maksimal PDF (KB)
                    </label>
                    <span className="kms-mono text-[11px] font-semibold text-[#0369A1] tabular-nums">
                      = {formatKbToMb(settingsForm.pdf_max_size_kb)}
                    </span>
                  </div>
                  <input
                    id="set-pdf-max"
                    name="pdf_max_size_kb"
                    type="number"
                    required
                    min={512}
                    max={102400}
                    value={settingsForm.pdf_max_size_kb}
                    onChange={(e) => {
                      setSettingsForm((p) => ({ ...p, pdf_max_size_kb: e.target.value }));
                      setSettingsError('');
                    }}
                    className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827] tabular-nums"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label htmlFor="set-thumb-max" className="block text-xs font-bold text-[#1D315F]">
                      Ukuran Maksimal Thumbnail (KB)
                    </label>
                    <span className="kms-mono text-[11px] font-semibold text-[#0369A1] tabular-nums">
                      = {formatKbToMb(settingsForm.thumbnail_max_size_kb)}
                    </span>
                  </div>
                  <input
                    id="set-thumb-max"
                    name="thumbnail_max_size_kb"
                    type="number"
                    required
                    min={256}
                    max={10240}
                    value={settingsForm.thumbnail_max_size_kb}
                    onChange={(e) => {
                      setSettingsForm((p) => ({ ...p, thumbnail_max_size_kb: e.target.value }));
                      setSettingsError('');
                    }}
                    className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827] tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="set-att-max" className="block text-xs font-bold text-[#1D315F] mb-1">
                    Maksimal Lampiran per Konten
                  </label>
                  <input
                    id="set-att-max"
                    name="max_attachments_per_knowledge"
                    type="number"
                    required
                    min={1}
                    max={20}
                    value={settingsForm.max_attachments_per_knowledge}
                    onChange={(e) => {
                      setSettingsForm((p) => ({ ...p, max_attachments_per_knowledge: e.target.value }));
                      setSettingsError('');
                    }}
                    className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827] tabular-nums"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label htmlFor="set-vid-ratio" className="block text-xs font-bold text-[#1D315F]">
                      Rasio Aspek Video
                    </label>
                    <div className="flex items-center gap-1">
                      {ASPECT_RATIO_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSettingsForm((p) => ({ ...p, video_aspect_ratio: preset }))}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold border transition-colors ${
                            settingsForm.video_aspect_ratio === preset
                              ? 'bg-[#1D315F] text-white border-[#1D315F]'
                              : 'bg-[#F8FAFC] text-[#4B5563] border-[#E5E7EB] hover:border-[#1D315F]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="set-vid-ratio"
                    name="video_aspect_ratio"
                    type="text"
                    required
                    maxLength={20}
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={settingsForm.video_aspect_ratio}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, video_aspect_ratio: e.target.value }))}
                    className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827]"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <label htmlFor="set-vid-res" className="block text-xs font-bold text-[#1D315F]">
                      Resolusi Minimal Video
                    </label>
                    <div className="flex items-center gap-1">
                      {RESOLUTION_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSettingsForm((p) => ({ ...p, video_min_resolution: preset }))}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold border transition-colors ${
                            settingsForm.video_min_resolution === preset
                              ? 'bg-[#1D315F] text-white border-[#1D315F]'
                              : 'bg-[#F8FAFC] text-[#4B5563] border-[#E5E7EB] hover:border-[#1D315F]'
                          }`}
                        >
                          {preset.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="set-vid-res"
                    name="video_min_resolution"
                    type="text"
                    required
                    maxLength={60}
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={settingsForm.video_min_resolution}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, video_min_resolution: e.target.value }))}
                    className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="set-vid-min" className="block text-xs font-bold text-[#1D315F] mb-1">
                      Durasi Min (Menit)
                    </label>
                    <input
                      ref={vidMinRef}
                      id="set-vid-min"
                      name="video_min_duration_minutes"
                      type="number"
                      required
                      min={1}
                      max={60}
                      value={settingsForm.video_min_duration_minutes}
                      onChange={(e) => {
                        setSettingsForm((p) => ({ ...p, video_min_duration_minutes: e.target.value }));
                        setSettingsError('');
                      }}
                      className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827] tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-vid-max" className="block text-xs font-bold text-[#1D315F] mb-1">
                      Durasi Maks (Menit)
                    </label>
                    <input
                      id="set-vid-max"
                      name="video_max_duration_minutes"
                      type="number"
                      required
                      min={2}
                      max={300}
                      value={settingsForm.video_max_duration_minutes}
                      onChange={(e) => {
                        setSettingsForm((p) => ({ ...p, video_max_duration_minutes: e.target.value }));
                        setSettingsError('');
                      }}
                      className="kms-field-control w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-[#111827] tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] disabled:opacity-60 transition-colors"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{savingSettings ? 'Menyimpan...' : 'Simpan Standar Teknis'}</span>
                </button>

                {isSettingsDirty && (
                  <button
                    type="button"
                    disabled={savingSettings}
                    onClick={() => {
                      setSettingsForm(savedSettingsForm);
                      setSettingsError('');
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1D315F] hover:border-[#1D315F] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kembalikan Nilai Terakhir Disimpan</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Unsaved Guide Switch Confirmation Dialog */}
      <KmsAdminDialog
        open={unsavedSwitchDialog.open}
        onClose={() => setUnsavedSwitchDialog({ open: false, targetKey: '' })}
        title="Perubahan Panduan Belum Disimpan"
        description="Anda memiliki suntingan pada bagian panduan saat ini yang belum disimpan."
        footer={
          <>
            <button
              type="button"
              autoFocus
              onClick={() => setUnsavedSwitchDialog({ open: false, targetKey: '' })}
              className="min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549]"
            >
              Tetap di Bagian Ini
            </button>
            <button
              type="button"
              onClick={confirmDiscardAndSwitch}
              className="min-h-[44px] px-4 rounded-lg border border-red-300 bg-[#FEF2F2] text-[#991B1B] text-sm font-semibold hover:bg-red-100"
            >
              Buang Perubahan &amp; Pindah
            </button>
          </>
        }
      >
        <p className="text-sm text-[#111827] leading-relaxed">
          Jika Anda berpindah ke bagian panduan lain sekarang, perubahan yang belum disimpan pada{' '}
          <strong className="text-[#1D315F]">{savedGuideForm.title || selectedKey}</strong> akan dibatalkan.
        </p>
      </KmsAdminDialog>
    </div>
  );
}
