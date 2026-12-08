import React from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import kmsApi from '../services/kmsApi';

const extractYoutubeId = (url) => {
  if (!url) return null;
  const match = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
};

export default function KnowledgeContentPreview({ knowledge }) {
  if (!knowledge) return null;

  const attachments = knowledge.attachments || [];
  const primaryAttachment = attachments[0] || null;
  const youtubeId = knowledge.youtube_video_id || extractYoutubeId(knowledge.youtube_url);

  return (
    <div className="space-y-5">
      {knowledge.content_type === 'video' && youtubeId && (
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden bg-black">
          <div className="aspect-video w-full">
            <iframe
              title={knowledge.title || 'Preview Video YouTube'}
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}`}
              width="1280"
              height="720"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {primaryAttachment && (
        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="px-4 py-3 bg-[#F4F7FB] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[#1D315F] truncate">
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{primaryAttachment.original_name}</span>
            </span>
            <div className="flex items-center gap-2">
              <a
                href={kmsApi.getAttachmentPreviewUrl(primaryAttachment.attachment_id)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-md border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1D315F]"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tab Baru</span>
              </a>
              <button
                type="button"
                onClick={() => kmsApi.downloadAttachment(primaryAttachment.attachment_id, primaryAttachment.original_name)}
                className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-md bg-[#006A63] text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Unduh</span>
              </button>
            </div>
          </div>
          <iframe
            title={`Preview ${primaryAttachment.original_name}`}
            src={`${kmsApi.getAttachmentPreviewUrl(primaryAttachment.attachment_id)}#toolbar=1&navpanes=0&view=FitH`}
            width="100%"
            height="480"
            className="w-full h-[420px] border-0 bg-slate-100"
          />
        </div>
      )}

      {knowledge.content_body && (
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <div
            className="kms-prose"
            dangerouslySetInnerHTML={{ __html: knowledge.content_body }}
          />
        </div>
      )}

      {knowledge.content_type === 'external_link' && knowledge.external_url && (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1D315F]">Tautan Eksternal</p>
            <p className="text-xs text-[#4B5563] break-all mt-0.5">{knowledge.external_url}</p>
          </div>
          <a
            href={knowledge.external_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-[#1D315F] text-white text-xs font-semibold"
          >
            <span>Buka Tautan</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      )}

      {knowledge.source_reference && (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-4">
          <p className="text-xs font-bold text-[#1D315F]">Sumber dan Referensi</p>
          <p className="text-xs text-[#4B5563] mt-1 whitespace-pre-line">{knowledge.source_reference}</p>
        </div>
      )}
    </div>
  );
}
