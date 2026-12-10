import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Save,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import kmsApi from '../services/kmsApi';
import KnowledgeContentPreview from '../components/KnowledgeContentPreview';
import KmsStatementLetterPreviewModal, { formatStatementFileSize } from '../components/KmsStatementLetterPreviewModal';
import { StatusBadge } from '../components/StatusBadge';
import { KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const STATEMENT_MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function KmsContributePage({ knowledgeId = null, auth, onNavigate }) {
  const isEdit = Boolean(knowledgeId);

  const [categories, setCategories] = useState([]);
  const [standards, setStandards] = useState({ pdf_max_size_kb: 10240, max_attachments_per_knowledge: 5, thumbnail_max_size_kb: 2048 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [form, setForm] = useState({
    title: '',
    summary: '',
    category_id: '',
    content_type: 'pdf',
    visibility: 'public',
    content_body: '',
    youtube_url: '',
    external_url: '',
    source_reference: '',
    tagsText: '',
    contributor_notes: '',
    revision_summary: '',
  });
  const [pdfFile, setPdfFile] = useState(null);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [existingThumbnailUrl, setExistingThumbnailUrl] = useState('');
  const [removeThumbnail, setRemoveThumbnail] = useState(false);
  const [thumbnailBlobUrl, setThumbnailBlobUrl] = useState('');
  const [thumbnailError, setThumbnailError] = useState('');
  const thumbnailInputRef = useRef(null);
  const [statementFile, setStatementFile] = useState(null);
  const [existingStatementLetter, setExistingStatementLetter] = useState(null);
  const [statementBlobUrl, setStatementBlobUrl] = useState('');
  const [statementError, setStatementError] = useState('');
  const [statementPreviewOpen, setStatementPreviewOpen] = useState(false);
  const statementInputRef = useRef(null);
  const [existingStatus, setExistingStatus] = useState('draft');
  const [hasPriorSubmissions, setHasPriorSubmissions] = useState(false);
  const [currentVersion, setCurrentVersion] = useState(1);
  const [revisionNoteBanner, setRevisionNoteBanner] = useState('');

  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [showPreview, setShowPreview] = useState(false);

  const loadBootstrap = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [catRes, guideRes] = await Promise.all([
        kmsApi.getCategories(),
        kmsApi.getGuidelines(),
      ]);

      const loadedCategories = catRes?.data?.data || [];
      setCategories(loadedCategories);
      if (guideRes?.data?.data?.technical_standards) {
        setStandards(guideRes.data.data.technical_standards);
      }

      if (isEdit) {
        const detailRes = await kmsApi.getContributionDetail(knowledgeId);
        const item = detailRes?.data?.data;
        if (!item) {
          setLoadError('Data pengetahuan tidak ditemukan.');
        } else {
          setExistingStatus(item.status);
          setHasPriorSubmissions((item.submissions || []).length > 0);
          setCurrentVersion(item.current_version || 1);
          setExistingAttachments(item.attachments || []);
          setExistingThumbnailUrl(item.thumbnail_url || '');
          setRemoveThumbnail(false);
          setExistingStatementLetter(item.statement_letter || null);
          setForm({
            title: item.title || '',
            summary: item.summary || '',
            category_id: String(item.category_id || ''),
            content_type: item.content_type || 'pdf',
            visibility: item.visibility || 'public',
            content_body: item.content_body || '',
            youtube_url: item.youtube_url || '',
            external_url: item.external_url || '',
            source_reference: item.source_reference || '',
            tagsText: (item.tags || []).map((t) => t.name).join(', '),
            contributor_notes: '',
            revision_summary: '',
          });

          const latestSub = (item.submissions || []).sort((a, b) => b.submission_cycle - a.submission_cycle)[0];
          if (item.status === 'revision_requested' && latestSub?.admin_notes) {
            setRevisionNoteBanner(latestSub.admin_notes);
          }
        }
      } else if (loadedCategories.length > 0) {
        setForm((prev) => ({
          ...prev,
          category_id: prev.category_id || String(loadedCategories[0].category_id),
        }));
      }
    } catch (err) {
      setLoadError(err?.response?.data?.message || 'Gagal memuat form kontribusi KMS.');
    } finally {
      setLoading(false);
    }
  }, [isEdit, knowledgeId]);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    if (!showPreview) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowPreview(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showPreview]);

  useEffect(() => {
    if (!statementFile) {
      setStatementBlobUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(statementFile);
    setStatementBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [statementFile]);

  useEffect(() => {
    if (!thumbnailFile) {
      setThumbnailBlobUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(thumbnailFile);
    setThumbnailBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbnailFile]);

  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setThumbnailFile(null);
      return;
    }

    const lower = file.name.toLowerCase();
    const validExt = ['.jpg', '.jpeg', '.png', '.webp'].some((ext) => lower.endsWith(ext));
    const validMime = !file.type || ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
    if (!validExt || !validMime) {
      setThumbnailFile(null);
      setThumbnailError('Format thumbnail harus berupa gambar JPG, PNG, atau WebP.');
      e.target.value = '';
      return;
    }

    const maxKb = Number(standards.thumbnail_max_size_kb || 2048);
    if (file.size > maxKb * 1024) {
      const maxMbLabel = (maxKb / 1024).toFixed(1).replace(/\.0$/, '');
      setThumbnailFile(null);
      setThumbnailError(`Ukuran thumbnail tidak boleh melebihi ${maxMbLabel} MB (${maxKb} KB).`);
      e.target.value = '';
      return;
    }

    setThumbnailError('');
    setRemoveThumbnail(false);
    setThumbnailFile(file);
  };

  const handleStatementFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setStatementFile(null);
      return;
    }

    const isPdfName = file.name.toLowerCase().endsWith('.pdf');
    const isPdfMime = !file.type || file.type === 'application/pdf' || file.type === 'application/x-pdf';
    if (!isPdfName || !isPdfMime) {
      setStatementFile(null);
      setStatementError('Format Surat Pernyataan harus berupa dokumen PDF (.pdf).');
      e.target.value = '';
      return;
    }

    if (file.size > STATEMENT_MAX_SIZE_BYTES) {
      setStatementFile(null);
      setStatementError('Ukuran Surat Pernyataan tidak boleh melebihi 5 MB.');
      e.target.value = '';
      return;
    }

    setStatementError('');
    setStatementFile(file);
  };

  const buildFormData = () => {
    const fd = new FormData();
    fd.append('title', form.title.trim());
    fd.append('summary', form.summary.trim());
    fd.append('category_id', form.category_id);
    fd.append('content_type', form.content_type);
    fd.append('visibility', form.visibility);
    if (form.content_body) fd.append('content_body', form.content_body);
    if (form.youtube_url) fd.append('youtube_url', form.youtube_url.trim());
    if (form.external_url) fd.append('external_url', form.external_url.trim());
    if (form.source_reference) fd.append('source_reference', form.source_reference.trim());

    const tags = form.tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
    tags.forEach((tag, idx) => fd.append(`tags[${idx}]`, tag));

    if (pdfFile) {
      fd.append('pdf_file', pdfFile);
    }
    if (thumbnailFile) {
      fd.append('thumbnail', thumbnailFile);
    } else if (isEdit && removeThumbnail) {
      fd.append('remove_thumbnail', '1');
    }
    if (statementFile) {
      fd.append('statement_letter', statementFile);
    }
    return fd;
  };

  const extractApiError = (err) => {
    const data = err?.response?.data;
    if (data?.errors) {
      return Object.values(data.errors).flat().join(' ');
    }
    return data?.message || 'Terjadi kesalahan saat menyimpan data.';
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      const fd = buildFormData();
      if (isEdit) {
        const res = await kmsApi.updateContribution(knowledgeId, fd);
        const updated = res?.data?.data;
        if (updated?.status) {
          setExistingStatus(updated.status);
        }
        if (res?.data?.requires_resubmission) {
          setHasPriorSubmissions(true);
        }
        setExistingAttachments(updated?.attachments || []);
        setExistingThumbnailUrl(updated?.thumbnail_url || '');
        setThumbnailFile(null);
        setRemoveThumbnail(false);
        setThumbnailError('');
        setExistingStatementLetter(updated?.statement_letter || null);
        setPdfFile(null);
        setStatementFile(null);
        setStatementError('');
        setFeedback({ type: 'success', message: res?.data?.message || 'Perubahan draft berhasil disimpan.' });
      } else {
        const res = await kmsApi.createDraft(fd);
        const created = res?.data?.data;
        setFeedback({ type: 'success', message: 'Draft baru berhasil disimpan.' });
        if (created?.knowledge_id) {
          onNavigate(`/kms/contributions/${created.knowledge_id}/edit`);
        }
      }
    } catch (err) {
      setFeedback({ type: 'error', message: extractApiError(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitOrResubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!statementFile && !existingStatementLetter) {
      const msg = 'Surat Pernyataan keabsahan materi (PDF) wajib diunggah sebelum mengajukan materi ke Admin BKPSDM.';
      setStatementError(msg);
      setFeedback({ type: 'error', message: msg });
      if (statementInputRef.current) {
        statementInputRef.current.focus();
        statementInputRef.current.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setStatementError('');
    setSubmitting(true);
    try {
      let targetId = knowledgeId;
      const fd = buildFormData();
      if (isEdit) {
        const updateRes = await kmsApi.updateContribution(targetId, fd);
        const updated = updateRes?.data?.data;
        if (updated?.status) {
          setExistingStatus(updated.status);
        }
        if (updated?.statement_letter) {
          setExistingStatementLetter(updated.statement_letter);
        }
      } else {
        const createRes = await kmsApi.createDraft(fd);
        targetId = createRes?.data?.data?.knowledge_id;
        if (createRes?.data?.data?.statement_letter) {
          setExistingStatementLetter(createRes.data.data.statement_letter);
        }
      }

      if (requiresResubmission) {
        await kmsApi.resubmitContribution(targetId, form.revision_summary, form.contributor_notes);
      } else {
        await kmsApi.submitContribution(targetId, form.contributor_notes);
      }

      onNavigate('/kms/my-contributions');
    } catch (err) {
      setFeedback({ type: 'error', message: extractApiError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteStatementLetter = async () => {
    if (!existingStatementLetter?.attachment_id) return;
    setFeedback({ type: '', message: '' });
    try {
      await kmsApi.deleteAttachment(existingStatementLetter.attachment_id);
      setExistingStatementLetter(null);
      setFeedback({ type: 'success', message: 'Surat Pernyataan berhasil dihapus.' });
    } catch (err) {
      setFeedback({ type: 'error', message: extractApiError(err) });
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    setFeedback({ type: '', message: '' });
    try {
      await kmsApi.deleteAttachment(attachmentId);
      setExistingAttachments((prev) => prev.filter((a) => a.attachment_id !== attachmentId));
      setFeedback({ type: 'success', message: 'Lampiran berhasil dihapus.' });
    } catch (err) {
      setFeedback({ type: 'error', message: extractApiError(err) });
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <KmsLoadingSkeleton message="Memuat formulir kontribusi..." count={3} />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <KmsErrorState message={loadError} onRetry={loadBootstrap} />
      </div>
    );
  }

  const isEditable = true;
  const isAlreadySubmitted = isEdit && !['draft', 'revision_requested'].includes(existingStatus);
  const requiresResubmission =
    existingStatus === 'revision_requested' || isAlreadySubmitted || (existingStatus === 'draft' && hasPriorSubmissions);
  const pdfMaxMb = (Number(standards.pdf_max_size_kb || 10240) / 1024).toFixed(1).replace(/\.0$/, '');

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onNavigate('/kms/my-contributions')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#1D315F] min-h-[36px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Kontribusi Saya</span>
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">
              {isEdit ? 'Ubah Kontribusi Pengetahuan' : 'Form Kontribusi Pengetahuan'}
            </h1>
            {isEdit && <StatusBadge status={existingStatus} />}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview(true)}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F]"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          <span>Pratinjau</span>
        </button>
      </div>

      {revisionNoteBanner && (
        <div role="alert" className="rounded-xl border border-amber-300 bg-[#FEF3C7] p-4 text-sm text-[#92400E] space-y-1">
          <p className="font-bold">Catatan Permintaan Revisi</p>
          <p>{revisionNoteBanner}</p>
        </div>
      )}

      {isAlreadySubmitted && (
        <div role="status" className="rounded-xl border border-amber-300 bg-[#FEF3C7] p-4 text-sm text-[#92400E]">
          Pengetahuan ini berstatus <strong>{existingStatus}</strong>. Menyimpan perubahan akan mengembalikan statusnya ke <strong>Draft</strong> sehingga harus diajukan ulang dan divalidasi kembali oleh Admin BKPSDM sebelum tayang.
        </div>
      )}

      {!isAlreadySubmitted && existingStatus === 'draft' && hasPriorSubmissions && (
        <div role="status" className="rounded-xl border border-amber-300 bg-[#FEF3C7] p-4 text-sm text-[#92400E]">
          Perubahan pada pengetahuan ini sedang berstatus <strong>Draft</strong>. Klik <strong>Ajukan Ulang ke Admin BKPSDM</strong> agar perubahan divalidasi kembali oleh Admin BKPSDM.
        </div>
      )}

      {feedback.message && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border p-4 text-sm flex items-start gap-2.5 ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrResubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-6">
          <div>
            <label htmlFor="kms-title" className="block text-sm font-bold text-[#1D315F] mb-1.5">
              Judul Pengetahuan *
            </label>
            <input
              id="kms-title"
              type="text"
              required
              minLength={8}
              disabled={!isEditable}
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Contoh: Panduan Penerapan TTE Layanan Kepegawaian"
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#111827] disabled:bg-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="kms-category" className="block text-sm font-bold text-[#1D315F] mb-1.5">
                Kategori *
              </label>
              <select
                id="kms-category"
                required
                disabled={!isEditable}
                value={form.category_id}
                onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] disabled:bg-slate-100"
              >
                <option value="">Pilih Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.category_id} value={String(cat.category_id)}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="kms-content-type" className="block text-sm font-bold text-[#1D315F] mb-1.5">
                Jenis Konten *
              </label>
              <select
                id="kms-content-type"
                disabled={!isEditable}
                value={form.content_type}
                onChange={(e) => setForm((p) => ({ ...p, content_type: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] disabled:bg-slate-100"
              >
                <option value="pdf">Dokumen PDF</option>
                <option value="video">Video YouTube</option>
                <option value="article">Artikel / Teks</option>
                <option value="external_link">Tautan Eksternal</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="kms-summary" className="block text-sm font-bold text-[#1D315F] mb-1.5">
              Deskripsi Singkat *
            </label>
            <textarea
              id="kms-summary"
              required
              minLength={20}
              rows={3}
              disabled={!isEditable}
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Jelaskan manfaat utama dan ringkasan isi materi pengetahuan (minimal 20 karakter)."
              className="w-full p-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#111827] disabled:bg-slate-100"
            />
          </div>

          {form.content_type === 'pdf' && (
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-4 space-y-3">
              <div>
                <label htmlFor="kms-pdf-upload" className="block text-sm font-bold text-[#1D315F] mb-1">
                  Unggah Dokumen PDF (Maksimal {pdfMaxMb} MB)
                </label>
                <p className="text-xs text-[#4B5563] mb-2">
                  Hanya format .pdf valid yang diterima dan disimpan secara privat.
                </p>
                <label
                  htmlFor="kms-pdf-upload"
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1D315F] hover:border-[#1D315F]"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>{pdfFile ? pdfFile.name : 'Pilih Berkas PDF'}</span>
                </label>
                <input
                  id="kms-pdf-upload"
                  type="file"
                  accept="application/pdf,.pdf"
                  disabled={!isEditable}
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </div>

              {existingAttachments.length > 0 && (
                <ul className="space-y-2 pt-2 border-t border-[#E5E7EB]">
                  {existingAttachments.map((att) => (
                    <li
                      key={att.attachment_id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white border border-[#E5E7EB] px-3 py-2 text-xs"
                    >
                      <span className="inline-flex items-center gap-2 truncate font-semibold text-[#1D315F]">
                        <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{att.original_name}</span>
                        <span className="kms-mono text-[11px] text-[#4B5563]">(v{att.revision_number})</span>
                      </span>
                      {isEditable && att.revision_number >= currentVersion && (
                        <button
                          type="button"
                          onClick={() => handleDeleteAttachment(att.attachment_id)}
                          aria-label={`Hapus ${att.original_name}`}
                          className="text-red-700 hover:text-red-900 min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {form.content_type === 'video' && (
            <div>
              <label htmlFor="kms-youtube-url" className="block text-sm font-bold text-[#1D315F] mb-1.5">
                URL Video YouTube *
              </label>
              <input
                id="kms-youtube-url"
                type="url"
                required
                disabled={!isEditable}
                value={form.youtube_url}
                onChange={(e) => setForm((p) => ({ ...p, youtube_url: e.target.value }))}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#111827] disabled:bg-slate-100"
              />
              <p className="text-xs text-[#4B5563] mt-1">
                Standar aktif: rasio {standards.video_aspect_ratio || '16:9'}, resolusi min {standards.video_min_resolution || '720p'}.
              </p>
            </div>
          )}

          {form.content_type === 'external_link' && (
            <div>
              <label htmlFor="kms-external-url" className="block text-sm font-bold text-[#1D315F] mb-1.5">
                URL Sumber Eksternal *
              </label>
              <input
                id="kms-external-url"
                type="url"
                required
                disabled={!isEditable}
                value={form.external_url}
                onChange={(e) => setForm((p) => ({ ...p, external_url: e.target.value }))}
                placeholder="https://..."
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#111827] disabled:bg-slate-100"
              />
            </div>
          )}

          <div>
            <label htmlFor="kms-content-body" className="block text-sm font-bold text-[#1D315F] mb-1.5">
              {form.content_type === 'article' ? 'Isi Artikel Pengetahuan *' : 'Penjelasan Tambahan / Catatan Materi'}
            </label>
            <textarea
              id="kms-content-body"
              rows={8}
              required={form.content_type === 'article'}
              disabled={!isEditable}
              value={form.content_body}
              onChange={(e) => setForm((p) => ({ ...p, content_body: e.target.value }))}
              placeholder="Tuliskan penjelasan lengkap materi pengetahuan..."
              className="w-full p-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#111827] disabled:bg-slate-100"
            />
          </div>

          <div>
            <label htmlFor="kms-source-ref" className="block text-sm font-bold text-[#1D315F] mb-1.5">
              Sumber dan Referensi
            </label>
            <textarea
              id="kms-source-ref"
              rows={2}
              disabled={!isEditable}
              value={form.source_reference}
              onChange={(e) => setForm((p) => ({ ...p, source_reference: e.target.value }))}
              placeholder="Contoh: Peraturan BKN Nomor 11 Tahun 2022, Pedoman Internal BKPSDM."
              className="w-full p-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#111827] disabled:bg-slate-100"
            />
          </div>

          <section
            aria-labelledby="kms-statement-heading"
            className={`rounded-xl border p-4 sm:p-5 space-y-3.5 ${
              statementError
                ? 'border-red-300 bg-[#FEF2F2]'
                : statementFile || existingStatementLetter
                  ? 'border-emerald-200 bg-[#ECFDF5]/60'
                  : 'border-amber-300 bg-[#FEF3C7]/45'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <h2 id="kms-statement-heading" className="text-sm font-bold text-[#1D315F] flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-[#006A63] shrink-0" aria-hidden="true" />
                  <span>Surat Pernyataan Keabsahan Materi *</span>
                </h2>
                <p id="kms-statement-help" className="text-xs text-[#4B5563] leading-relaxed">
                  Admin Komunitas wajib melampirkan Surat Pernyataan dalam format PDF (.pdf, maksimal 5 MB) sebelum mengirim pengajuan ke Admin BKPSDM. Draft tetap dapat disimpan terlebih dahulu.
                </p>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold shrink-0 ${
                  statementFile || existingStatementLetter
                    ? 'bg-[#ECFDF5] text-[#065F46] border border-emerald-200'
                    : 'bg-[#FEF3C7] text-[#92400E] border border-amber-300'
                }`}
              >
                {statementFile || existingStatementLetter ? 'Terlampir' : 'Wajib Sebelum Submit'}
              </span>
            </div>

            {isEditable && (
              <div>
                <input
                  ref={statementInputRef}
                  id="kms-statement-letter-upload"
                  name="statement_letter"
                  type="file"
                  accept="application/pdf,.pdf"
                  disabled={!isEditable}
                  aria-invalid={statementError ? 'true' : 'false'}
                  aria-describedby={statementError ? 'kms-statement-help kms-statement-error' : 'kms-statement-help'}
                  onChange={handleStatementFileChange}
                  className="sr-only kms-file-input"
                />
                <label
                  htmlFor="kms-statement-letter-upload"
                  className="kms-file-trigger inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#1D315F] bg-white text-xs font-semibold text-[#1D315F] hover:bg-[#F4F7FB]"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {statementFile
                      ? 'Ganti Berkas Surat Pernyataan'
                      : existingStatementLetter
                        ? 'Unggah Surat Pernyataan Baru (PDF)'
                        : 'Unggah Surat Pernyataan (PDF)'}
                  </span>
                </label>
              </div>
            )}

            {statementError && (
              <p
                id="kms-statement-error"
                role="alert"
                className="text-xs font-semibold text-[#991B1B] flex items-start gap-1.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{statementError}</span>
              </p>
            )}

            {(statementFile || existingStatementLetter) && (
              <div className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#006A63] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1D315F] truncate">
                      {statementFile ? statementFile.name : existingStatementLetter.original_name}
                    </p>
                    <p className="text-[11px] text-[#4B5563]">
                      {statementFile
                        ? `Berkas baru (${formatStatementFileSize(statementFile.size)}) akan disimpan saat simpan atau submit`
                        : `Tersimpan di server (${formatStatementFileSize(existingStatementLetter.file_size_bytes)}) | v${existingStatementLetter.revision_number}`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setStatementPreviewOpen(true)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-[#F4F7FB] text-xs font-semibold text-[#1D315F] hover:border-[#1D315F]"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pratinjau Surat</span>
                  </button>

                  {isEditable && statementFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setStatementFile(null);
                        if (statementInputRef.current) statementInputRef.current.value = '';
                      }}
                      className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-red-200 bg-white text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Batal Pilih</span>
                    </button>
                  )}

                  {isEditable && !statementFile && existingStatementLetter && existingStatementLetter.revision_number >= currentVersion && (
                    <button
                      type="button"
                      onClick={handleDeleteStatementLetter}
                      aria-label={`Hapus Surat Pernyataan ${existingStatementLetter.original_name}`}
                      className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-red-200 bg-white text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1D315F]">Metadata dan Pengajuan</h2>

            <div>
              <label htmlFor="kms-thumbnail-upload" className="block text-xs font-bold text-[#1D315F] mb-1.5">
                Thumbnail Pengetahuan (Opsional)
              </label>
              <p className="text-[11px] text-[#4B5563] mb-2">
                Format JPG, PNG, atau WebP (rasio 16:9, maksimal {(Number(standards.thumbnail_max_size_kb || 2048) / 1024).toFixed(1).replace(/\.0$/, '')} MB).
              </p>

              {(thumbnailBlobUrl || (!removeThumbnail && existingThumbnailUrl)) ? (
                <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden mb-2.5">
                  <div className="aspect-video w-full bg-slate-100">
                    <img
                      src={thumbnailBlobUrl || existingThumbnailUrl}
                      alt="Pratinjau thumbnail pengetahuan"
                      width="640"
                      height="360"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-3 py-5 text-center mb-2.5">
                  <ImageIcon className="w-6 h-6 text-[#4B5563] mx-auto mb-1" aria-hidden="true" />
                  <p className="text-xs text-[#4B5563]">Belum ada thumbnail dipilih</p>
                </div>
              )}

              {isEditable && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={thumbnailInputRef}
                    id="kms-thumbnail-upload"
                    name="thumbnail"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    disabled={!isEditable}
                    onChange={handleThumbnailChange}
                    className="sr-only kms-file-input"
                  />
                  <label
                    htmlFor="kms-thumbnail-upload"
                    className="kms-file-trigger inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-[#1D315F] bg-white text-xs font-semibold text-[#1D315F] hover:bg-[#F4F7FB]"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{thumbnailFile || (!removeThumbnail && existingThumbnailUrl) ? 'Ganti Thumbnail' : 'Pilih Thumbnail'}</span>
                  </label>

                  {(thumbnailFile || (!removeThumbnail && existingThumbnailUrl)) && (
                    <button
                      type="button"
                      onClick={() => {
                        setThumbnailFile(null);
                        setThumbnailError('');
                        if (thumbnailInputRef.current) thumbnailInputRef.current.value = '';
                        if (existingThumbnailUrl) setRemoveThumbnail(true);
                      }}
                      className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-red-200 bg-white text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{thumbnailFile ? 'Batal Pilih' : 'Hapus Thumbnail'}</span>
                    </button>
                  )}
                </div>
              )}

              {thumbnailError && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[#991B1B]">
                  {thumbnailError}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="kms-visibility" className="block text-xs font-bold text-[#1D315F] mb-1.5">
                Visibilitas Publikasi
              </label>
              <select
                id="kms-visibility"
                disabled={!isEditable}
                value={form.visibility}
                onChange={(e) => setForm((p) => ({ ...p, visibility: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827]"
              >
                <option value="public">Publik (Masyarakat Umum & ASN)</option>
                <option value="internal_asn">Internal ASN (Wajib Login LMS)</option>
              </select>
            </div>

            <div>
              <label htmlFor="kms-tags" className="block text-xs font-bold text-[#1D315F] mb-1.5">
                Tag Kata Kunci (pisahkan dengan koma)
              </label>
              <input
                id="kms-tags"
                type="text"
                disabled={!isEditable}
                value={form.tagsText}
                onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                placeholder="SPBE, Kepegawaian, SOP"
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827]"
              />
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-xs space-y-1">
              <p className="font-bold text-[#1D315F]">Identitas Kontributor</p>
              <p className="text-[#111827]">{auth.user?.nama_lengkap || '-'}</p>
              <p className="text-[#4B5563]">{auth.user?.unit_kerja || 'Pemkab Buleleng'}</p>
            </div>

            <div
              className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                statementFile || existingStatementLetter
                  ? 'border-emerald-200 bg-[#ECFDF5] text-[#065F46]'
                  : 'border-amber-300 bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              <p className="font-bold">Kelengkapan Surat Pernyataan</p>
              <p>
                {statementFile
                  ? `Siap dikirim: ${statementFile.name}`
                  : existingStatementLetter
                    ? `Terlampir: ${existingStatementLetter.original_name}`
                    : 'Wajib unggah Surat Pernyataan (PDF) sebelum submit ke Admin BKPSDM.'}
              </p>
            </div>

            {requiresResubmission && (
              <div>
                <label htmlFor="kms-rev-summary" className="block text-xs font-bold text-[#1D315F] mb-1.5">
                  Ringkasan Perbaikan / Perubahan *
                </label>
                <textarea
                  id="kms-rev-summary"
                  rows={3}
                  required
                  minLength={10}
                  value={form.revision_summary}
                  onChange={(e) => setForm((p) => ({ ...p, revision_summary: e.target.value }))}
                  placeholder="Jelaskan bagian yang telah diperbaiki atau diubah (minimal 10 karakter)."
                  className="w-full p-3 rounded-lg border border-[#E5E7EB] bg-white text-xs text-[#111827]"
                />
              </div>
            )}

            <div>
              <label htmlFor="kms-contrib-notes" className="block text-xs font-bold text-[#1D315F] mb-1.5">
                Catatan untuk Admin BKPSDM (opsional)
              </label>
              <textarea
                id="kms-contrib-notes"
                rows={2}
                disabled={!isEditable}
                value={form.contributor_notes}
                onChange={(e) => setForm((p) => ({ ...p, contributor_notes: e.target.value }))}
                className="w-full p-3 rounded-lg border border-[#E5E7EB] bg-white text-xs text-[#111827]"
              />
            </div>

            {isEditable && (
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  disabled={saving || submitting}
                  onClick={handleSaveDraft}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#1D315F] bg-white text-sm font-semibold text-[#1D315F] hover:bg-[#F4F7FB] disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {saving
                      ? 'Menyimpan...'
                      : isAlreadySubmitted
                        ? 'Simpan sebagai Draft'
                        : 'Simpan Draft'}
                  </span>
                </button>
                <button
                  type="submit"
                  disabled={saving || submitting}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold hover:bg-[#00554F] disabled:opacity-60"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'Mengirim...'
                      : existingStatus === 'revision_requested'
                        ? 'Kirim Ulang Revisi'
                        : isAlreadySubmitted
                          ? 'Simpan & Ajukan Ulang ke Admin BKPSDM'
                          : existingStatus === 'draft' && hasPriorSubmissions
                            ? 'Ajukan Ulang ke Admin BKPSDM'
                            : 'Submit ke Admin BKPSDM'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </aside>
      </form>

      {showPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kms-preview-dialog-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#E5E7EB] max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-4">
              <h2 id="kms-preview-dialog-title" className="text-lg font-bold text-[#1D315F]">
                Pratinjau Konten Sebelum Pengajuan
              </h2>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                aria-label="Tutup pratinjau"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              {(thumbnailBlobUrl || (!removeThumbnail && existingThumbnailUrl)) && (
                <div className="rounded-xl border border-[#E5E7EB] overflow-hidden aspect-video bg-slate-100">
                  <img
                    src={thumbnailBlobUrl || existingThumbnailUrl}
                    alt="Pratinjau thumbnail pengetahuan"
                    width="640"
                    height="360"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <h3 className="text-2xl font-extrabold text-[#1D315F]">{form.title || 'Judul Pengetahuan'}</h3>
              <p className="text-sm text-[#4B5563]">{form.summary || 'Belum ada ringkasan.'}</p>
              <KnowledgeContentPreview
                knowledge={{
                  title: form.title,
                  content_type: form.content_type,
                  youtube_url: form.youtube_url,
                  external_url: form.external_url,
                  content_body: form.content_body,
                  source_reference: form.source_reference,
                  attachments: existingAttachments,
                }}
              />
            </div>
          </div>
        </div>
      )}

      <KmsStatementLetterPreviewModal
        open={statementPreviewOpen}
        onClose={() => setStatementPreviewOpen(false)}
        attachment={!statementFile ? existingStatementLetter : null}
        localFileUrl={statementFile ? statementBlobUrl : ''}
        localFileName={statementFile?.name || ''}
        localFileSize={statementFile?.size || 0}
        knowledgeTitle={form.title || 'Draft Pengetahuan'}
        contributorName={auth.user?.nama_lengkap || ''}
      />
    </div>
  );
}
