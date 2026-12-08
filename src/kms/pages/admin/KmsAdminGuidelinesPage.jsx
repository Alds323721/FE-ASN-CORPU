import React, { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import kmsApi from '../../services/kmsApi';
import KmsAdminNav from '../../components/KmsAdminNav';
import { KmsErrorState, KmsLoadingSkeleton } from '../../components/KmsStateFeedback';

export default function KmsAdminGuidelinesPage({ onNavigate }) {
  const [guidelines, setGuidelines] = useState([]);
  const [selectedKey, setSelectedKey] = useState('general');
  const [guideForm, setGuideForm] = useState({ title: '', subtitle: '', content_body: '', checklistText: '' });

  const [settingsForm, setSettingsForm] = useState({
    pdf_max_size_kb: 10240,
    max_attachments_per_knowledge: 5,
    thumbnail_max_size_kb: 2048,
    video_min_duration_minutes: 2,
    video_max_duration_minutes: 60,
    video_min_resolution: '720p (1280x720)',
    video_aspect_ratio: '16:9',
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  const syncGuidelineForm = (item) => {
    if (!item) return;
    setGuideForm({
      title: item.title || '',
      subtitle: item.subtitle || '',
      content_body: item.content_body || '',
      checklistText: Array.isArray(item.checklist_items) ? item.checklist_items.join('\n') : '',
    });
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kmsApi.getAdminGuidelines();
      const loadedGuides = res?.data?.data?.guidelines || [];
      const loadedSettings = res?.data?.data?.settings || [];
      setGuidelines(loadedGuides);
      if (loadedGuides.length > 0) {
        const current = loadedGuides.find((g) => g.section_key === selectedKey) || loadedGuides[0];
        setSelectedKey(current.section_key);
        syncGuidelineForm(current);
      }

      const nextSettings = {};
      loadedSettings.forEach((s) => {
        nextSettings[s.setting_key] = s.typed_value;
      });
      setSettingsForm((prev) => ({ ...prev, ...nextSettings }));
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat panduan dan pengaturan KMS.');
    } finally {
      setLoading(false);
    }
  }, [selectedKey]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSelectSection = (key) => {
    setSelectedKey(key);
    const found = guidelines.find((g) => g.section_key === key);
    syncGuidelineForm(found);
  };

  const handleSaveGuideline = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    try {
      const checklistItems = guideForm.checklistText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      await kmsApi.updateAdminGuideline(selectedKey, {
        title: guideForm.title,
        subtitle: guideForm.subtitle,
        content_body: guideForm.content_body,
        checklist_items: checklistItems,
      });
      setFeedback(`Panduan '${selectedKey}' berhasil diperbarui.`);
      await loadAll();
    } catch (err) {
      setFeedback(err?.response?.data?.message || 'Gagal menyimpan panduan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    try {
      await kmsApi.updateAdminSettings({
        pdf_max_size_kb: Number(settingsForm.pdf_max_size_kb),
        max_attachments_per_knowledge: Number(settingsForm.max_attachments_per_knowledge),
        thumbnail_max_size_kb: Number(settingsForm.thumbnail_max_size_kb),
        video_min_duration_minutes: Number(settingsForm.video_min_duration_minutes),
        video_max_duration_minutes: Number(settingsForm.video_max_duration_minutes),
        video_min_resolution: settingsForm.video_min_resolution,
        video_aspect_ratio: settingsForm.video_aspect_ratio,
      });
      setFeedback('Pengaturan standar teknis video dan PDF berhasil disimpan.');
    } catch (err) {
      setFeedback(err?.response?.data?.message || 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">Panduan Konten dan Standar Teknis</h1>
        <p className="text-sm text-[#4B5563] mt-1">
          Ubah teks pedoman 4 bagian serta konfigurasi ukuran PDF, resolusi video, dan batas lampiran secara dinamis.
        </p>
      </div>

      <KmsAdminNav currentPath="/kms/admin/guidelines" onNavigate={onNavigate} />

      {feedback && (
        <div role="status" className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] px-4 py-3 text-sm font-semibold text-[#1D315F]">
          {feedback}
        </div>
      )}

      {loading && <KmsLoadingSkeleton message="Memuat editor panduan dan konfigurasi..." count={3} />}
      {!loading && error && <KmsErrorState message={error} onRetry={loadAll} />}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Editor 4 Bagian Panduan */}
          <form onSubmit={handleSaveGuideline} className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#1D315F]">Editor Konten Panduan</h2>

            <div className="flex flex-wrap gap-2">
              {guidelines.map((g) => (
                <button
                  key={g.section_key}
                  type="button"
                  onClick={() => handleSelectSection(g.section_key)}
                  aria-pressed={selectedKey === g.section_key}
                  className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold border ${
                    selectedKey === g.section_key
                      ? 'bg-[#1D315F] text-white border-[#1D315F]'
                      : 'bg-[#F4F7FB] text-[#1D315F] border-[#E5E7EB]'
                  }`}
                >
                  {g.title}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="kms-g-title" className="block text-xs font-bold text-[#1D315F] mb-1">Judul Bagian *</label>
              <input
                id="kms-g-title"
                type="text"
                required
                value={guideForm.title}
                onChange={(e) => setGuideForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>

            <div>
              <label htmlFor="kms-g-sub" className="block text-xs font-bold text-[#1D315F] mb-1">Subjudul Ringkas</label>
              <input
                id="kms-g-sub"
                type="text"
                value={guideForm.subtitle}
                onChange={(e) => setGuideForm((p) => ({ ...p, subtitle: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>

            <div>
              <label htmlFor="kms-g-checks" className="block text-xs font-bold text-[#1D315F] mb-1">Poin Checklist (1 baris per poin)</label>
              <textarea
                id="kms-g-checks"
                rows={4}
                value={guideForm.checklistText}
                onChange={(e) => setGuideForm((p) => ({ ...p, checklistText: e.target.value }))}
                className="w-full p-3 rounded-lg border border-[#E5E7EB] text-xs"
              />
            </div>

            <div>
              <label htmlFor="kms-g-body" className="block text-xs font-bold text-[#1D315F] mb-1">Isi Panduan *</label>
              <textarea
                id="kms-g-body"
                rows={7}
                required
                value={guideForm.content_body}
                onChange={(e) => setGuideForm((p) => ({ ...p, content_body: e.target.value }))}
                className="w-full p-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F]"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Simpan Panduan Bagian Ini</span>
            </button>
          </form>

          {/* Form Konfigurasi Teknis Dinamis */}
          <form onSubmit={handleSaveSettings} className="lg:col-span-5 rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#1D315F]">Konfigurasi Standar Teknis (`kms_settings`)</h2>

            <div>
              <label htmlFor="set-pdf-max" className="block text-xs font-bold text-[#1D315F] mb-1">Ukuran Maksimal PDF (KB)</label>
              <input
                id="set-pdf-max"
                type="number"
                min={512}
                max={102400}
                value={settingsForm.pdf_max_size_kb}
                onChange={(e) => setSettingsForm((p) => ({ ...p, pdf_max_size_kb: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
              />
            </div>

            <div>
              <label htmlFor="set-att-max" className="block text-xs font-bold text-[#1D315F] mb-1">Maksimal Lampiran per Konten</label>
              <input
                id="set-att-max"
                type="number"
                min={1}
                max={20}
                value={settingsForm.max_attachments_per_knowledge}
                onChange={(e) => setSettingsForm((p) => ({ ...p, max_attachments_per_knowledge: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
              />
            </div>

            <div>
              <label htmlFor="set-vid-ratio" className="block text-xs font-bold text-[#1D315F] mb-1">Rasio Aspek Video</label>
              <input
                id="set-vid-ratio"
                type="text"
                value={settingsForm.video_aspect_ratio}
                onChange={(e) => setSettingsForm((p) => ({ ...p, video_aspect_ratio: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
              />
            </div>

            <div>
              <label htmlFor="set-vid-res" className="block text-xs font-bold text-[#1D315F] mb-1">Resolusi Minimal Video</label>
              <input
                id="set-vid-res"
                type="text"
                value={settingsForm.video_min_resolution}
                onChange={(e) => setSettingsForm((p) => ({ ...p, video_min_resolution: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="set-vid-min" className="block text-xs font-bold text-[#1D315F] mb-1">Durasi Min (Menit)</label>
                <input
                  id="set-vid-min"
                  type="number"
                  min={1}
                  max={60}
                  value={settingsForm.video_min_duration_minutes}
                  onChange={(e) => setSettingsForm((p) => ({ ...p, video_min_duration_minutes: e.target.value }))}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
                />
              </div>
              <div>
                <label htmlFor="set-vid-max" className="block text-xs font-bold text-[#1D315F] mb-1">Durasi Maks (Menit)</label>
                <input
                  id="set-vid-max"
                  type="number"
                  min={2}
                  max={300}
                  value={settingsForm.video_max_duration_minutes}
                  onChange={(e) => setSettingsForm((p) => ({ ...p, video_max_duration_minutes: e.target.value }))}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549]"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Simpan Standar Teknis</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
