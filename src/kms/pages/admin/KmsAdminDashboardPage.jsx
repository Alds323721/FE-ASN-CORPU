import React, { useCallback, useEffect, useState } from 'react';
import { Archive, BookOpen, CheckCircle2, Clock, Download, Eye, ShieldAlert, Users } from 'lucide-react';
import kmsApi from '../../services/kmsApi';
import KmsAdminNav from '../../components/KmsAdminNav';
import { formatKmsDate } from '../../components/KnowledgeCard';
import { KmsErrorState, KmsLoadingSkeleton } from '../../components/KmsStateFeedback';

export default function KmsAdminDashboardPage({ auth, onNavigate }) {
  const [dashboard, setDashboard] = useState(null);
  const [logs, setLogs] = useState([]);
  const [actionFilter, setActionFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, logsRes] = await Promise.all([
        kmsApi.getAdminDashboard(),
        kmsApi.getAdminActivityLogs(actionFilter ? { action: actionFilter, per_page: 20 } : { per_page: 20 }),
      ]);
      setDashboard(dashRes?.data?.data || null);
      setLogs(logsRes?.data?.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat dashboard Admin BKPSDM KMS.');
    } finally {
      setLoading(false);
    }
  }, [actionFilter]);

  useEffect(() => {
    if (auth.isAdminBkpsdm) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [auth.isAdminBkpsdm, loadData]);

  if (!auth.loadingCapabilities && !auth.isAdminBkpsdm) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-lg mx-auto rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
          <ShieldAlert className="w-8 h-8 text-red-700 mx-auto" aria-hidden="true" />
          <h1 className="text-lg font-bold text-red-900">Akses Terbatas Admin BKPSDM</h1>
          <p className="text-sm text-red-800">Halaman pengelolaan KMS hanya dapat diakses oleh peran Admin BKPSDM.</p>
        </div>
      </div>
    );
  }

  const s = dashboard?.summary || {};

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D315F]">Pengelolaan KMS BKPSDM</h1>
        <p className="text-sm text-[#4B5563] mt-1">
          Pantau antrean pengajuan, publikasi pengetahuan, reviewer SME, panduan konten, dan audit trail aktivitas.
        </p>
      </div>

      <KmsAdminNav currentPath="/kms/admin" onNavigate={onNavigate} />

      {loading && <KmsLoadingSkeleton message="Memuat statistik dan log KMS..." count={3} />}
      {!loading && error && <KmsErrorState message={error} onRetry={loadData} />}

      {!loading && !error && dashboard && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-4 flex items-center gap-3">
              <Clock className="w-8 h-8 text-[#5661F6] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-2xl font-extrabold text-[#1D315F]">{s.pending_triage ?? 0}</p>
                <p className="text-xs font-semibold text-[#4B5563]">Menunggu Pemeriksaan Admin</p>
              </div>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-4 flex items-center gap-3">
              <Users className="w-8 h-8 text-[#1D315F] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-2xl font-extrabold text-[#1D315F]">{s.under_review ?? 0}</p>
                <p className="text-xs font-semibold text-[#4B5563]">Sedang Direview SME ({s.active_reviewers ?? 0} aktif)</p>
              </div>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-4 flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-[#006A63] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-2xl font-extrabold text-[#1D315F]">{s.published ?? 0}</p>
                <p className="text-xs font-semibold text-[#4B5563]">Terpublikasi ({s.approved_waiting_publish ?? 0} siap terbit)</p>
              </div>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F7FB] p-4 flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-[#92400E] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-2xl font-extrabold text-[#1D315F]">{s.total_views ?? 0}</p>
                <p className="text-xs font-semibold text-[#4B5563]">Total Dilihat ({s.total_downloads ?? 0} unduhan)</p>
              </div>
            </div>
          </div>

          {/* Pengetahuan Terpopuler */}
          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#1D315F]">Pengetahuan Paling Banyak Diakses</h2>
            {(dashboard.top_knowledge || []).length === 0 ? (
              <p className="text-sm text-[#4B5563]">Belum ada konten terpublikasi.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] text-xs uppercase text-[#4B5563]">
                      <th className="py-2 pr-4">Judul</th>
                      <th className="py-2 pr-4">Kategori</th>
                      <th className="py-2 pr-4">Kontributor</th>
                      <th className="py-2 pr-4">Dilihat</th>
                      <th className="py-2">Diunduh</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {dashboard.top_knowledge.map((item) => (
                      <tr key={item.knowledge_id}>
                        <td className="py-2.5 pr-4 font-semibold text-[#1D315F]">{item.title}</td>
                        <td className="py-2.5 pr-4 text-[#4B5563]">{item.category?.name || '-'}</td>
                        <td className="py-2.5 pr-4 text-[#4B5563]">{item.contributor?.nama_lengkap || '-'}</td>
                        <td className="py-2.5 pr-4">
                          <span className="inline-flex items-center gap-1"><Eye className="w-3.5 h-3.5" aria-hidden="true" />{item.views_count}</span>
                        </td>
                        <td className="py-2.5">
                          <span className="inline-flex items-center gap-1"><Download className="w-3.5 h-3.5" aria-hidden="true" />{item.downloads_count}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Audit Trail */}
          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#1D315F]">Audit Trail Aktivitas KMS</h2>
              <div>
                <label htmlFor="kms-log-filter" className="sr-only">Filter jenis aksi log</label>
                <select
                  id="kms-log-filter"
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#1D315F]"
                >
                  <option value="">Semua Aksi</option>
                  <option value="SUBMITTED">SUBMITTED</option>
                  <option value="ASSIGNED_REVIEWER">ASSIGNED_REVIEWER</option>
                  <option value="REVISION_REQUESTED">REVISION_REQUESTED</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                  <option value="SETTINGS_UPDATED">SETTINGS_UPDATED</option>
                </select>
              </div>
            </div>

            {logs.length === 0 ? (
              <p className="text-sm text-[#4B5563]">Belum ada catatan aktivitas.</p>
            ) : (
              <ul className="space-y-2">
                {logs.map((log) => (
                  <li key={log.log_id} className="rounded-lg border border-[#E5E7EB] bg-[#F4F7FB] px-4 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <p>
                        <span className="kms-mono font-bold text-[#1D315F] mr-2">{log.action}</span>
                        <span className="text-[#111827]">{log.description}</span>
                      </p>
                      <p className="text-[#4B5563]">
                        Pelaku: {log.actor?.nama_lengkap || 'Sistem'} ({log.actor_role})
                        {log.from_status && log.to_status ? ` | ${log.from_status} -> ${log.to_status}` : ''}
                      </p>
                    </div>
                    <span className="text-[#4B5563] shrink-0">{formatKmsDate(log.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
