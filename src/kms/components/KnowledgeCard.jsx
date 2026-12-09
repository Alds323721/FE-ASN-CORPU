import React from 'react';
import { Calendar, Eye, Download, Building2 } from 'lucide-react';
import { ContentTypeBadge, VisibilityBadge } from './StatusBadge';

export function formatKmsDate(dateStr) {
  if (!dateStr) return 'Baru saja';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Baru saja';
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function KnowledgeCard({ item, onNavigate }) {
  const detailPath = `/kms/knowledge/${encodeURIComponent(item.slug)}`;

  const handleOpen = (e) => {
    e.preventDefault();
    onNavigate(detailPath);
  };

  return (
    <article className="h-full">
      <a
        href={detailPath}
        onClick={handleOpen}
        className="group flex flex-col justify-between h-full rounded-xl border border-[#E5E7EB] bg-white p-5 hover:border-[#0284C7]/70 hover:shadow-md transition-all text-left"
      >
        <div>
          {item.thumbnail_url && (
            <div className="mb-3 -mx-5 -mt-5 overflow-hidden rounded-t-xl border-b border-[#E5E7EB] bg-[#F4F7FB] aspect-video">
              <img
                src={item.thumbnail_url}
                alt={`Thumbnail ${item.title}`}
                width="640"
                height="360"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <ContentTypeBadge contentType={item.content_type} />
            <VisibilityBadge visibility={item.visibility} />
          </div>

          {item.category?.name && (
            <p className="text-xs font-semibold text-[#0284C7] mb-1">
              {item.category.name}
            </p>
          )}

          <h3 className="text-base font-bold text-[#1D315F] group-hover:text-[#006A63] transition-colors leading-snug mb-2 line-clamp-2">
            {item.title}
          </h3>

          <p className="text-sm text-[#4B5563] line-clamp-3 leading-relaxed">
            {item.summary}
          </p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#E5E7EB] space-y-2 text-xs text-[#4B5563]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#111827] truncate">
              {item.contributor?.nama_lengkap || 'ASN Kontributor'}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {formatKmsDate(item.published_at || item.created_at)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 truncate">
              <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.contributor_unit_kerja || item.contributor?.unit_kerja || 'Pemkab Buleleng'}</span>
            </span>
            <div className="inline-flex items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1" title="Jumlah dilihat">
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                {item.views_count ?? 0}
              </span>
              {item.content_type === 'pdf' && (
                <span className="inline-flex items-center gap-1" title="Jumlah diunduh">
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  {item.downloads_count ?? 0}
                </span>
              )}
            </div>
          </div>
        </div>
      </a>
    </article>
  );
}
