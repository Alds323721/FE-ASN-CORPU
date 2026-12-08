import React from 'react';
import { Clock, FileText, History, MessageSquare } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { formatKmsDate } from './KnowledgeCard';

export default function WorkflowTimeline({ submissions = [], revisions = [], activityLogs = [] }) {
  return (
    <div className="space-y-6">
      {/* Siklus Pengajuan & Review */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[#1D315F] inline-flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#5661F6]" aria-hidden="true" />
          <span>Riwayat Siklus Pengajuan dan Evaluasi ({submissions.length})</span>
        </h3>
        {submissions.length === 0 ? (
          <p className="text-xs text-[#4B5563]">Belum ada pengajuan yang dikirim.</p>
        ) : (
          <ol className="space-y-3">
            {submissions.map((sub) => (
              <li key={sub.submission_id} className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="kms-mono text-xs font-bold text-[#1D315F]">
                      Siklus #{sub.submission_cycle} (v{sub.revision_number})
                    </span>
                    <StatusBadge status={sub.status} />
                  </div>
                  <span className="text-xs text-[#4B5563]">{formatKmsDate(sub.created_at)}</span>
                </div>

                {sub.contributor_notes && (
                  <p className="text-xs text-[#4B5563]">
                    <strong className="text-[#111827]">Catatan Kontributor:</strong> {sub.contributor_notes}
                  </p>
                )}

                {sub.admin_notes && (
                  <p className="text-xs text-[#92400E] bg-[#FEF3C7] rounded-lg px-3 py-2 border border-amber-200">
                    <strong>Catatan Admin BKPSDM:</strong> {sub.admin_notes}
                  </p>
                )}

                {Array.isArray(sub.reviews) && sub.reviews.length > 0 && (
                  <div className="pt-2 border-t border-[#E5E7EB] space-y-2">
                    {sub.reviews.map((rev) => (
                      <div key={rev.review_id} className="rounded-lg bg-[#F4F7FB] p-3 text-xs space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#1D315F]">
                            Reviewer: {rev.reviewer?.nama_lengkap || 'SME'}
                          </span>
                          <span className="font-semibold text-[#4338CA]">
                            {rev.recommendation ? `Rekomendasi: ${rev.recommendation}` : `Status: ${rev.status}`}
                          </span>
                        </div>
                        {rev.notes && <p className="text-[#4B5563] leading-relaxed">{rev.notes}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Snapshot Versi */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[#1D315F] inline-flex items-center gap-2">
          <History className="w-4 h-4 text-[#006A63]" aria-hidden="true" />
          <span>Snapshot Versi Pengetahuan ({revisions.length})</span>
        </h3>
        {revisions.length === 0 ? (
          <p className="text-xs text-[#4B5563]">Snapshot versi otomatis dibuat saat pengajuan dikirim.</p>
        ) : (
          <ul className="space-y-2">
            {revisions.map((rev) => (
              <li key={rev.revision_id} className="rounded-lg border border-[#E5E7EB] bg-[#F4F7FB] px-3.5 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="font-bold text-[#1D315F] inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="kms-mono">v{rev.version_number}</span>
                    <span>{rev.title_snapshot}</span>
                  </p>
                  {rev.revision_summary && (
                    <p className="text-[#4B5563]">{rev.revision_summary}</p>
                  )}
                </div>
                <span className="text-[#4B5563] shrink-0">{formatKmsDate(rev.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Audit Trail */}
      {activityLogs.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-[#1D315F] inline-flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#4B5563]" aria-hidden="true" />
            <span>Jejak Audit Aktivitas ({activityLogs.length})</span>
          </h3>
          <ul className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
            {activityLogs.map((log) => (
              <li key={log.log_id} className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <span className="kms-mono font-bold text-[#1D315F] mr-2">{log.action}</span>
                  <span className="text-[#111827]">{log.description}</span>
                  {log.actor?.nama_lengkap && (
                    <span className="text-[#4B5563] ml-1">({log.actor.nama_lengkap})</span>
                  )}
                </div>
                <span className="text-[#4B5563] shrink-0">{formatKmsDate(log.created_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
