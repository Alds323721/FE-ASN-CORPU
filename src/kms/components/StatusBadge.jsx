import React from 'react';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileEdit,
  FileText,
  Globe,
  Lock,
  PlayCircle,
  RotateCcw,
  Search,
  Send,
  XCircle,
} from 'lucide-react';

const STATUS_MAP = {
  draft: {
    label: 'Draft',
    classes: 'bg-slate-100 text-slate-800 border-slate-300',
    Icon: FileEdit,
  },
  submitted: {
    label: 'Diajukan',
    classes: 'bg-blue-50 text-[#1D315F] border-blue-200',
    Icon: Send,
  },
  under_review: {
    label: 'Sedang Direview',
    classes: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    Icon: Search,
  },
  revision_requested: {
    label: 'Perlu Revisi',
    classes: 'bg-[#FEF3C7] text-[#92400E] border-amber-300',
    Icon: RotateCcw,
  },
  resubmitted: {
    label: 'Diajukan Ulang',
    classes: 'bg-sky-50 text-sky-900 border-sky-200',
    Icon: Clock,
  },
  approved: {
    label: 'Disetujui',
    classes: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Ditolak',
    classes: 'bg-red-50 text-red-900 border-red-200',
    Icon: XCircle,
  },
  published: {
    label: 'Dipublikasikan',
    classes: 'bg-[#006A63]/10 text-[#006A63] border-[#006A63]/30',
    Icon: CheckCircle2,
  },
  archived: {
    label: 'Diarsipkan',
    classes: 'bg-slate-200 text-slate-800 border-slate-300',
    Icon: Archive,
  },
};

const CONTENT_TYPE_MAP = {
  pdf: { label: 'Dokumen PDF', Icon: FileText, classes: 'bg-rose-50 text-rose-900 border-rose-200' },
  video: { label: 'Video', Icon: PlayCircle, classes: 'bg-indigo-50 text-[#1D315F] border-indigo-200' },
  article: { label: 'Artikel', Icon: BookOpen, classes: 'bg-teal-50 text-[#006A63] border-teal-200' },
  external_link: { label: 'Tautan Eksternal', Icon: ExternalLink, classes: 'bg-slate-100 text-slate-800 border-slate-300' },
};

export function StatusBadge({ status }) {
  const meta = STATUS_MAP[status] || STATUS_MAP.draft;
  const Icon = meta.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.classes}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function ContentTypeBadge({ contentType }) {
  const meta = CONTENT_TYPE_MAP[contentType] || CONTENT_TYPE_MAP.article;
  const Icon = meta.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${meta.classes}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function VisibilityBadge({ visibility }) {
  const isPublic = visibility !== 'internal_asn';
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
        isPublic
          ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
          : 'bg-amber-50 text-[#92400E] border-amber-200'
      }`}
    >
      {isPublic ? <Globe className="w-3 h-3" aria-hidden="true" /> : <Lock className="w-3 h-3" aria-hidden="true" />}
      <span>{isPublic ? 'Publik' : 'Internal ASN'}</span>
    </span>
  );
}
