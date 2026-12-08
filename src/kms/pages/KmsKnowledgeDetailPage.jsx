import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  LogIn,
  Tag,
  User,
} from 'lucide-react';
import kmsApi from '../services/kmsApi';
import KnowledgeCard, { formatKmsDate } from '../components/KnowledgeCard';
import { ContentTypeBadge, VisibilityBadge } from '../components/StatusBadge';
import { KmsErrorState, KmsLoadingSkeleton } from '../components/KmsStateFeedback';

const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

export default function KmsKnowledgeDetailPage({ slug, auth, onNavigate, onOpenLogin }) {
  const [knowledge, setKnowledge] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [downloadingId, setDownloadingId] = useState('');
  const [activeAttachmentId, setActiveAttachmentId] = useState('');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    setRequiresAuth(false);
    try {
      const res = await kmsApi.getKnowledgeDetail(slug);
      const item = res?.data?.data || null;
      setKnowledge(item);
      setRelated(res?.data?.related || []);
      if (item?.attachments?.length > 0) {
        setActiveAttachmentId(item.attachments[0].attachment_id);
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        setRequiresAuth(true);
        setError(err?.response?.data?.message || 'Pengetahuan ini bersifat internal ASN. Silakan masuk dengan akun LMS terlebih dahulu.');
      } else {
        setError(err?.response?.data?.message || 'Pengetahuan tidak ditemukan atau belum dipublikasikan.');
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleDownload = async (attachment) => {
    setDownloadingId(attachment.attachment_id);
    try {
      await kmsApi.downloadAttachment(attachment.attachment_id, attachment.original_name || 'dokumen-kms.pdf');
      setKnowledge((prev) => (prev ? { ...prev, downloads_count: (prev.downloads_count || 0) + 1 } : prev));
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal mengunduh dokumen.');
    } finally {
      setDownloadingId('');
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <KmsLoadingSkeleton message="Memuat detail pengetahuan..." count={3} />
      </div>
    );
  }

  if (requiresAuth) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-lg mx-auto rounded-2xl border border-amber-200 bg-[#FEF3C7] p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-white text-[#92400E] flex items-center justify-center mx-auto border border-amber-200">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[#92400E]">Konten Khusus Internal ASN</h1>
          <p className="text-sm text-[#92400E] leading-relaxed">{error}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenLogin(`/kms/knowledge/${encodeURIComponent(slug)}`)}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549]"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Masuk dengan Akun LMS</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/kms/repository')}
              className="min-h-[44px] px-4 rounded-lg border border-amber-300 bg-white text-sm font-semibold text-[#92400E]"
            >
              Kembali ke Repository
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error || !knowledge) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <KmsErrorState
          title="Pengetahuan Tidak Tersedia"
          message={error || 'Pengetahuan tidak ditemukan.'}
          onRetry={loadDetail}
        />
      </div>
    );
  }

  const activeAttachment = (knowledge.attachments || []).find((a) => a.attachment_id === activeAttachmentId)
    || knowledge.attachments?.[0]
    || null;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#4B5563]">
        <a
          href="/kms"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/kms');
          }}
          className="hover:text-[#1D315F]"
        >
          Beranda KMS
        </a>
        <span aria-hidden="true">/</span>
        <a
          href="/kms/repository"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/kms/repository');
          }}
          className="hover:text-[#1D315F]"
        >
          Repository
        </a>
        {knowledge.category && (
          <>
            <span aria-hidden="true">/</span>
            <a
              href={`/kms/repository?category=${encodeURIComponent(knowledge.category.slug)}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/kms/repository?category=${encodeURIComponent(knowledge.category.slug)}`);
              }}
              className="text-[#5661F6] hover:underline"
            >
              {knowledge.category.name}
            </a>
          </>
        )}
      </nav>

      {/* Header Informasi Pengetahuan */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <ContentTypeBadge contentType={knowledge.content_type} />
          <VisibilityBadge visibility={knowledge.visibility} />
          <span className="kms-mono px-2.5 py-1 rounded-md bg-white border border-[#E5E7EB] text-xs font-semibold text-[#1D315F]">
            {knowledge.document_code}
          </span>
          <span className="kms-mono px-2.5 py-1 rounded-md bg-white border border-[#E5E7EB] text-xs font-semibold text-[#4B5563]">
            v{knowledge.current_version || 1}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F] leading-snug">
          {knowledge.title}
        </h1>

        <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-4xl">
          {knowledge.summary}
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-[#4B5563]">
          <span className="inline-flex items-center gap-1.5 text-[#111827]">
            <User className="w-4 h-4 text-[#006A63]" aria-hidden="true" />
            {knowledge.contributor?.nama_lengkap || 'ASN Kontributor'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-[#4B5563]" aria-hidden="true" />
            {knowledge.contributor_unit_kerja || knowledge.contributor?.unit_kerja || 'Pemkab Buleleng'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#4B5563]" aria-hidden="true" />
            Terbit {formatKmsDate(knowledge.published_at)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-[#4B5563]" aria-hidden="true" />
            {knowledge.views_count ?? 0} kali dilihat
          </span>
        </div>
      </div>

      {/* Konten Utama + Sidebar Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Video YouTube Player */}
          {knowledge.content_type === 'video' && knowledge.youtube_video_id && (
            <div className="rounded-2xl border border-[#E5E7EB] overflow-hidden bg-black">
              <div className="aspect-video w-full">
                <iframe
                  title={knowledge.title}
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(knowledge.youtube_video_id)}`}
                  width="1280"
                  height="720"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Dokumen PDF Preview */}
          {activeAttachment && (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F4F7FB] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-[#1D315F] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold text-[#1D315F] truncate">
                    {activeAttachment.original_name}
                  </span>
                  <span className="text-xs text-[#4B5563] shrink-0">
                    ({formatFileSize(activeAttachment.file_size_bytes)})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={kmsApi.getAttachmentPreviewUrl(activeAttachment.attachment_id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1D315F] hover:border-[#1D315F]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buka Tab Baru</span>
                  </a>
                  <button
                    type="button"
                    disabled={downloadingId === activeAttachment.attachment_id}
                    onClick={() => handleDownload(activeAttachment)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-xs font-semibold hover:bg-[#00554F] disabled:opacity-60"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{downloadingId === activeAttachment.attachment_id ? 'Mengunduh...' : 'Unduh PDF'}</span>
                  </button>
                </div>
              </div>

              <iframe
                title={`Pratinjau ${activeAttachment.original_name}`}
                src={`${kmsApi.getAttachmentPreviewUrl(activeAttachment.attachment_id)}#toolbar=1&navpanes=0&view=FitH`}
                width="100%"
                height="640"
                className="w-full h-[520px] sm:h-[640px] border-0 bg-slate-100"
              />
            </div>
          )}

          {/* Artikel HTML tersanitasi */}
          {knowledge.content_body && (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
              <div
                className="kms-prose"
                dangerouslySetInnerHTML={{ __html: knowledge.content_body }}
              />
            </div>
          )}

          {/* Tautan Eksternal */}
          {knowledge.content_type === 'external_link' && knowledge.external_url && (
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F4F7FB] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#1D315F]">Tautan Sumber Pengetahuan Eksternal</h2>
                <p className="text-xs text-[#4B5563] mt-1 break-all">{knowledge.external_url}</p>
              </div>
              <a
                href={knowledge.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] shrink-0"
              >
                <span>Buka Tautan</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          )}

          {knowledge.source_reference && (
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-5">
              <h2 className="text-sm font-bold text-[#1D315F] mb-1.5">Sumber dan Referensi</h2>
              <p className="text-sm text-[#4B5563] whitespace-pre-line leading-relaxed">
                {knowledge.source_reference}
              </p>
            </div>
          )}
        </div>

        {/* Sidebar Metadata & Lampiran */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1D315F]">Metadata Pengetahuan</h2>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold text-[#4B5563]">Kategori</dt>
                <dd className="font-semibold text-[#111827] mt-0.5">{knowledge.category?.name || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#4B5563]">Penulis / Kontributor</dt>
                <dd className="font-semibold text-[#111827] mt-0.5">{knowledge.contributor?.nama_lengkap || '-'}</dd>
                {knowledge.contributor?.jabatan && (
                  <dd className="text-xs text-[#4B5563]">{knowledge.contributor.jabatan}</dd>
                )}
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#4B5563]">Total Unduhan Lampiran</dt>
                <dd className="font-semibold text-[#111827] mt-0.5">{knowledge.downloads_count ?? 0} kali</dd>
              </div>
            </dl>

            {knowledge.tags?.length > 0 && (
              <div className="pt-3 border-t border-[#E5E7EB]">
                <p className="text-xs font-semibold text-[#4B5563] mb-2 inline-flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tag Kata Kunci</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {knowledge.tags.map((t) => (
                    <a
                      key={t.tag_id}
                      href={`/kms/repository?tag=${encodeURIComponent(t.slug)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/kms/repository?tag=${encodeURIComponent(t.slug)}`);
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#F4F7FB] border border-[#E5E7EB] text-xs font-semibold text-[#1D315F] hover:border-[#5661F6]"
                    >
                      #{t.name}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {knowledge.attachments?.length > 1 && (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#1D315F]">Daftar Berkas Lampiran ({knowledge.attachments.length})</h2>
              <ul className="space-y-2">
                {knowledge.attachments.map((att) => {
                  const selected = att.attachment_id === activeAttachment?.attachment_id;
                  return (
                    <li key={att.attachment_id}>
                      <button
                        type="button"
                        onClick={() => setActiveAttachmentId(att.attachment_id)}
                        className={`w-full text-left p-3 rounded-lg border text-xs transition-colors min-h-[44px] ${
                          selected
                            ? 'border-[#5661F6] bg-[#F4F7FB] text-[#1D315F] font-bold'
                            : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#1D315F]'
                        }`}
                      >
                        <p className="truncate">{att.original_name}</p>
                        <p className="mt-0.5 text-[11px] opacity-80">{formatFileSize(att.file_size_bytes)}</p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/kms/repository')}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E5E7EB] bg-white text-sm font-semibold text-[#1D315F] hover:border-[#1D315F]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Repository</span>
          </button>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="pt-8 border-t border-[#E5E7EB] space-y-4">
          <h2 className="text-xl font-bold text-[#1D315F]">Pengetahuan Terkait</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <KnowledgeCard key={item.knowledge_id} item={item} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
