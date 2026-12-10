import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  FileCheck2,
  FileWarning,
  HardDrive,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import api from '../api/axios';
import CreateTteBackupModal from './components/CreateTteBackupModal';
import TteBackupDetailModal from './components/TteBackupDetailModal';
import {
  closeAlert,
  confirmDeleteTteBackup,
  parseBlobError,
  showErrorAlert,
  showLoadingAlert,
  systemToast,
} from './utils/systemAlerts';

const INITIAL_AUDIT_FILTERS = {
  search: '',
  pembelajaran_id: '',
  komunitas_id: '',
  physical_status: 'all',
  page: 1,
};

const RootBackupSertifikatTte = () => {
  const [activeTab, setActiveTab] = useState('archives'); // 'archives' | 'certificates'
  const [liveMessage, setLiveMessage] = useState('');

  // Tab 1: Riwayat Arsip Backup (.ZIP)
  const [backups, setBackups] = useState([]);
  const [overview, setOverview] = useState(null);
  const [backupPagination, setBackupPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [backupScopeFilter, setBackupScopeFilter] = useState('');
  const [isLoadingBackups, setIsLoadingBackups] = useState(true);
  const [backupsError, setBackupsError] = useState(null);

  // Tab 2: Audit Berkas Sertifikat Ber-TTE
  const [certificates, setCertificates] = useState([]);
  const [certPagination, setCertPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [auditFilters, setAuditFilters] = useState(INITIAL_AUDIT_FILTERS);
  const [searchDraft, setSearchDraft] = useState('');
  const [isLoadingCerts, setIsLoadingCerts] = useState(false);
  const [certsError, setCertsError] = useState(null);

  // Modal & Action State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [verifyingId, setVerifyingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadingCertId, setDownloadingCertId] = useState(null);
  const [copiedHash, setCopiedHash] = useState(null);

  const backupAbortRef = useRef(null);
  const certAbortRef = useRef(null);

  const fetchBackups = useCallback(async (page = 1, scope = backupScopeFilter) => {
    if (backupAbortRef.current) {
      backupAbortRef.current.abort();
    }
    const controller = new AbortController();
    backupAbortRef.current = controller;

    try {
      setIsLoadingBackups(true);
      setBackupsError(null);
      const params = {
        page,
        per_page: 15,
        cakupan: scope || undefined,
      };
      const res = await api.get('/root/backup-sertifikat-tte', {
        params,
        signal: controller.signal,
      });

      const pageData = res.data?.data || {};
      setBackups(pageData.data || []);
      setBackupPagination({
        current_page: pageData.current_page || 1,
        last_page: pageData.last_page || 1,
        total: pageData.total || 0,
      });
      setOverview(res.data?.overview || null);
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
      setBackupsError(err?.response?.data?.message || 'Gagal memuat riwayat arsip backup sertifikat ber-TTE.');
    } finally {
      if (backupAbortRef.current === controller) {
        setIsLoadingBackups(false);
      }
    }
  }, [backupScopeFilter]);

  const fetchCertificates = useCallback(async (filtersObj = auditFilters) => {
    if (certAbortRef.current) {
      certAbortRef.current.abort();
    }
    const controller = new AbortController();
    certAbortRef.current = controller;

    try {
      setIsLoadingCerts(true);
      setCertsError(null);
      const params = {
        page: filtersObj.page || 1,
        per_page: 15,
        search: filtersObj.search || undefined,
        pembelajaran_id: filtersObj.pembelajaran_id || undefined,
        komunitas_id: filtersObj.komunitas_id || undefined,
        physical_status: filtersObj.physical_status !== 'all' ? filtersObj.physical_status : undefined,
      };

      const res = await api.get('/root/backup-sertifikat-tte/certificates', {
        params,
        signal: controller.signal,
      });

      const pageData = res.data?.data || {};
      setCertificates(pageData.data || []);
      setCertPagination({
        current_page: pageData.current_page || 1,
        last_page: pageData.last_page || 1,
        total: pageData.total || 0,
      });
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
      setCertsError(err?.response?.data?.message || 'Gagal memuat daftar audit berkas sertifikat ber-TTE.');
    } finally {
      if (certAbortRef.current === controller) {
        setIsLoadingCerts(false);
      }
    }
  }, [auditFilters]);

  useEffect(() => {
    fetchBackups(1, backupScopeFilter);
    return () => {
      if (backupAbortRef.current) backupAbortRef.current.abort();
    };
  }, [backupScopeFilter, fetchBackups]);

  useEffect(() => {
    if (activeTab === 'certificates') {
      fetchCertificates(auditFilters);
    }
    return () => {
      if (certAbortRef.current) certAbortRef.current.abort();
    };
  }, [activeTab, auditFilters, fetchCertificates]);

  const handleGenerateBackup = async (payload) => {
    try {
      setIsGenerating(true);
      showLoadingAlert(
        'Mengemas Sertifikat ber-TTE...',
        'Sistem sedang memverifikasi berkas fisik PDF dan menyusun arsip ZIP beserta manifest integritas SHA-256.'
      );

      const res = await api.post('/root/backup-sertifikat-tte/generate', payload);
      closeAlert();
      setShowCreateModal(false);

      const msg = res.data?.message || 'Arsip backup sertifikat ber-TTE berhasil dibuat.';
      setLiveMessage(msg);
      systemToast({ icon: 'success', title: msg });
      fetchBackups(1, backupScopeFilter);
    } catch (err) {
      closeAlert();
      showErrorAlert({
        title: 'Gagal Membuat Arsip Backup',
        error: err,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVerifyIntegrity = async (backupItem) => {
    try {
      setVerifyingId(backupItem.backup_tte_id);
      const res = await api.post(`/root/backup-sertifikat-tte/${backupItem.backup_tte_id}/verify`);
      const verifyData = res.data?.data;
      const isValid = Boolean(verifyData?.is_valid);

      setLiveMessage(res.data?.message || 'Verifikasi integritas selesai.');
      systemToast({
        icon: isValid ? 'success' : 'error',
        title: isValid ? 'Arsip Valid & Utuh (SHA-256 Cocok)' : 'Peringatan Integritas Arsip',
        text: res.data?.message || '',
        timer: 4200,
      });

      const patchItem = (item) =>
        item.backup_tte_id === backupItem.backup_tte_id
          ? {
              ...item,
              terakhir_diverifikasi_pada: verifyData?.verified_at || new Date().toISOString(),
              status_verifikasi_terakhir: verifyData?.status || item.status_verifikasi_terakhir,
              file_exists: verifyData?.status !== 'missing',
            }
          : item;

      setBackups((prev) => prev.map(patchItem));
      setSelectedBackup((prev) => (prev ? patchItem(prev) : prev));
    } catch (err) {
      showErrorAlert({
        title: 'Gagal Memverifikasi Arsip',
        error: err,
      });
    } finally {
      setVerifyingId(null);
    }
  };

  const handleDownloadArchive = async (backupItem) => {
    try {
      setDownloadingId(backupItem.backup_tte_id);
      const res = await api.post(`/root/backup-sertifikat-tte/${backupItem.backup_tte_id}/download-ticket`);
      const downloadUrl = res.data?.data?.download_url;
      const fileName = res.data?.data?.nama_file || backupItem.nama_file;

      if (!downloadUrl) {
        throw new Error('URL unduhan streaming tidak diterima dari server.');
      }

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();

      setLiveMessage(`Mengunduh arsip ${fileName}.`);
      systemToast({
        icon: 'info',
        title: `Mengunduh arsip ${fileName}...`,
      });
    } catch (err) {
      showErrorAlert({
        title: 'Gagal Mengunduh Arsip Backup',
        error: err,
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteArchive = async (backupItem) => {
    const confirmation = await confirmDeleteTteBackup(backupItem);
    if (!confirmation.isConfirmed) return;

    try {
      showLoadingAlert('Menghapus Arsip Backup...', 'Menghapus file ZIP dari direktori cadangan server.');
      await api.delete(`/root/backup-sertifikat-tte/${backupItem.backup_tte_id}`);
      closeAlert();

      if (showDetailModal && selectedBackup?.backup_tte_id === backupItem.backup_tte_id) {
        setShowDetailModal(false);
        setSelectedBackup(null);
      }

      const nextPage =
        backups.length === 1 && backupPagination.current_page > 1
          ? backupPagination.current_page - 1
          : backupPagination.current_page;

      setLiveMessage(`Arsip backup ${backupItem.nama_file} dihapus.`);
      systemToast({
        icon: 'success',
        title: 'Arsip backup berhasil dihapus.',
      });

      fetchBackups(nextPage, backupScopeFilter);
    } catch (err) {
      closeAlert();
      showErrorAlert({
        title: 'Gagal Menghapus Arsip Backup',
        error: err,
      });
    }
  };

  const handleDownloadSingleCert = async (certItem) => {
    try {
      setDownloadingCertId(certItem.sertifikat_id);
      const response = await api.get(
        `/root/backup-sertifikat-tte/certificates/${certItem.sertifikat_id}/download`,
        { responseType: 'blob' }
      );

      let filename = `${certItem.nip || 'sertifikat'}_sign.pdf`;
      const disposition = response.headers?.['content-disposition'];
      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/i);
        if (match && match[1]) filename = match[1];
      }

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setLiveMessage(`Mengunduh berkas ${filename}.`);
    } catch (err) {
      const parsedMessage = await parseBlobError(err);
      showErrorAlert({
        title: 'Gagal Mengunduh Sertifikat',
        text: parsedMessage,
      });
    } finally {
      setDownloadingCertId(null);
    }
  };

  const handleCopyHash = (hash) => {
    if (!hash) return;
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setLiveMessage('Hash SHA-256 disalin ke papan klip.');
    systemToast({
      icon: 'success',
      title: 'Hash SHA-256 disalin ke papan klip.',
    });
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleJumpToAnomalies = (statusType) => {
    setActiveTab('certificates');
    setSearchDraft('');
    setAuditFilters({
      ...INITIAL_AUDIT_FILTERS,
      physical_status: statusType,
      page: 1,
    });
  };

  const handleAuditSearchSubmit = (e) => {
    e.preventDefault();
    setAuditFilters((prev) => ({
      ...prev,
      search: searchDraft.trim(),
      page: 1,
    }));
  };

  const handleResetAuditFilters = () => {
    setSearchDraft('');
    setAuditFilters({ ...INITIAL_AUDIT_FILTERS });
    setLiveMessage('Filter audit sertifikat ber-TTE direset.');
  };

  const courses = overview?.filter_options?.courses || [];
  const communities = overview?.filter_options?.communities || [];
  const hasAnomalies =
    (overview?.total_physical_missing || 0) > 0 || (overview?.total_hash_mismatch || 0) > 0;

  return (
    <div className="space-y-6 w-full">
      {/* Live region aksesibilitas untuk pengumuman hasil aksi AJAX */}
      <div role="status" aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1">
            Backup Sertifikat ber-TTE
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Pengarsipan berkas PDF sertifikat bertanda tangan elektronik resmi (BSrE) lengkap dengan manifest pemulihan dan verifikasi integritas SHA-256.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            disabled={isGenerating}
            className="min-h-11 bg-teal-700 hover:bg-teal-800 text-white px-4 sm:px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-xs w-full sm:w-auto shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Buat Arsip Backup (.ZIP)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              fetchBackups(backupPagination.current_page, backupScopeFilter);
              if (activeTab === 'certificates') {
                fetchCertificates(auditFilters);
              }
            }}
            disabled={isLoadingBackups || isLoadingCerts}
            aria-label="Muat ulang data backup sertifikat ber-TTE"
            className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg bg-white hover:bg-slate-50 text-slate-700 transition-colors border border-slate-300 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoadingBackups || isLoadingCerts ? 'animate-spin text-teal-700' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Ringkasan Kesiapan Arsip (3 Indikator Terfokus Data Real) */}
      {overview && (
        <section aria-label="Ringkasan kesiapan berkas sertifikat ber-TTE" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Indikator 1: Berkas TTE Valid vs Anomali */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                  Sertifikat ber-TTE Siap Cadang
                </p>
                <p className="text-2xl font-bold text-slate-900 font-mono mt-1.5">
                  {overview.total_physical_valid}
                  <span className="text-sm font-normal text-slate-500 ml-1">
                    / {overview.total_signed_records} tercatat
                  </span>
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Volume fisik aktif: <strong className="font-mono text-slate-900">{overview.total_signed_formatted}</strong>
                </p>
              </div>
              <div className="p-3 rounded-xl bg-teal-50 text-teal-700 border border-teal-100 shrink-0">
                <FileCheck2 className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>

            {hasAnomalies ? (
              <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
                {overview.total_physical_missing > 0 && (
                  <button
                    type="button"
                    onClick={() => handleJumpToAnomalies('missing')}
                    className="min-h-9 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                  >
                    <FileWarning className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{overview.total_physical_missing} Berkas Hilang</span>
                  </button>
                )}
                {overview.total_hash_mismatch > 0 && (
                  <button
                    type="button"
                    onClick={() => handleJumpToAnomalies('hash_mismatch')}
                    className="min-h-9 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{overview.total_hash_mismatch} Hash Berbeda</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="pt-2.5 border-t border-slate-100 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {overview.total_signed_records > 0
                    ? 'Seluruh berkas fisik ber-TTE valid di penyimpanan privat.'
                    : 'Belum ada sertifikat ber-TTE yang tercatat di sistem.'}
                </span>
              </div>
            )}
          </div>

          {/* Indikator 2: Arsip Backup Tersimpan */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                  Arsip Cadangan Tersimpan
                </p>
                <p className="text-2xl font-bold text-slate-900 font-mono mt-1.5">
                  {overview.total_backup_archives}
                  <span className="text-sm font-normal text-slate-500 ml-1">arsip .zip</span>
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Total ruang cadangan: <strong className="font-mono text-slate-900">{overview.total_backup_formatted}</strong>
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                <Archive className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="pt-2.5 border-t border-slate-100 text-xs text-slate-600 truncate">
              {overview.last_backup_at ? (
                <>
                  Cadangan terakhir:{' '}
                  <strong className="text-slate-900 font-mono">
                    {new Date(overview.last_backup_at).toLocaleString('id-ID')}
                  </strong>
                </>
              ) : (
                'Belum pernah membuat arsip backup sertifikat ber-TTE.'
              )}
            </div>
          </div>

          {/* Indikator 3: Ruang Disk Server */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                  Kapasitas Disk Server
                </p>
                <p className="text-2xl font-bold text-slate-900 font-mono mt-1.5">
                  {overview.free_disk_formatted}
                  <span className="text-sm font-normal text-slate-500 ml-1">bebas</span>
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Utilisasi {overview.disk_used_percentage}% dari {overview.total_disk_formatted}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                <HardDrive className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="pt-2.5 border-t border-slate-100">
              <div
                className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200"
                role="progressbar"
                aria-label="Persentase penggunaan disk server"
                aria-valuenow={Math.round(overview.disk_used_percentage || 0)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full rounded-full transition-all ${
                    (overview.disk_used_percentage || 0) >= 85 ? 'bg-rose-600' : 'bg-teal-700'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(2, overview.disk_used_percentage || 0))}%` }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Navigasi Tab */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div
          role="tablist"
          aria-label="Tampilan Backup Sertifikat ber-TTE"
          className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-3 pt-2 gap-1"
        >
          <button
            type="button"
            role="tab"
            id="tab-archives"
            aria-selected={activeTab === 'archives'}
            aria-controls="panel-archives"
            onClick={() => setActiveTab('archives')}
            className={`min-h-11 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-colors inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 ${
              activeTab === 'archives'
                ? 'border-teal-700 text-teal-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Archive className="w-4 h-4" aria-hidden="true" />
            <span>Riwayat Arsip Backup (.ZIP)</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-xs">
              {backupPagination.total}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-certificates"
            aria-selected={activeTab === 'certificates'}
            aria-controls="panel-certificates"
            onClick={() => setActiveTab('certificates')}
            className={`min-h-11 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-colors inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 ${
              activeTab === 'certificates'
                ? 'border-teal-700 text-teal-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Audit Berkas Sertifikat ber-TTE</span>
            {overview && (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-xs">
                {overview.total_signed_records}
              </span>
            )}
          </button>
        </div>

        {/* PANEL 1: RIWAYAT ARSIP BACKUP */}
        {activeTab === 'archives' && (
          <div id="panel-archives" role="tabpanel" aria-labelledby="tab-archives">
            {/* Toolbar Filter Cakupan */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 id="archives-table-heading" className="text-base font-bold text-slate-900">
                  Daftar Arsip Cadangan (.ZIP)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Tersimpan terisolasi di direktori backup sertifikat TTE server dengan manifest JSON dan CSV.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <label htmlFor="filter-backup-scope" className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                  Cakupan:
                </label>
                <select
                  id="filter-backup-scope"
                  value={backupScopeFilter}
                  onChange={(e) => setBackupScopeFilter(e.target.value)}
                  className="min-h-11 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                >
                  <option value="">Semua Cakupan</option>
                  <option value="semua">Backup Penuh</option>
                  <option value="pembelajaran">Per Pelatihan</option>
                  <option value="komunitas">Per Komunitas</option>
                  <option value="rentang_tanggal">Rentang Tanggal</option>
                </select>
              </div>
            </div>

            {/* Error State Tab 1 */}
            {backupsError && !isLoadingBackups && (
              <div className="p-8 text-center space-y-3" role="alert">
                <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-900">{backupsError}</p>
                <button
                  type="button"
                  onClick={() => fetchBackups(backupPagination.current_page, backupScopeFilter)}
                  className="min-h-11 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors"
                >
                  Coba Muat Ulang
                </button>
              </div>
            )}

            {/* Table Tab 1 */}
            {!backupsError && (
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="archives-table-heading"
                className="root-responsive-table-wrap relative"
              >
                {isLoadingBackups && (
                  <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 min-h-40">
                    <div className="inline-flex items-center gap-2.5 px-4 py-2.5 bg-white rounded-lg shadow-sm border border-slate-200 text-sm font-medium text-teal-800">
                      <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Memuat riwayat arsip backup sertifikat ber-TTE...</span>
                    </div>
                  </div>
                )}

                <table className="root-responsive-table w-full text-left">
                  <caption className="sr-only">
                    Daftar riwayat arsip backup sertifikat ber-TTE dalam format ZIP
                  </caption>
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Arsip & Pembuat
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Cakupan & Isi PDF
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Ukuran
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Status & Integritas
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Waktu Dibuat
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider text-right">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {backups.length === 0 && !isLoadingBackups ? (
                      <tr className="root-table-empty-row">
                        <td colSpan={6} className="root-table-empty-cell px-6 py-12 text-center">
                          <Archive className="w-9 h-9 mx-auto text-slate-400 mb-2.5" aria-hidden="true" />
                          <p className="text-sm font-semibold text-slate-800">
                            {backupScopeFilter
                              ? 'Tidak ada arsip backup untuk filter cakupan yang dipilih.'
                              : 'Belum ada arsip backup sertifikat ber-TTE yang dibuat.'}
                          </p>
                          <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                            {backupScopeFilter
                              ? 'Ubah filter cakupan ke Semua Cakupan atau buat arsip baru.'
                              : 'Buat arsip ZIP pertama untuk menyimpan cadangan permanen seluruh PDF sertifikat ber-TTE BSrE.'}
                          </p>
                          <div className="mt-4 flex items-center justify-center gap-2">
                            {backupScopeFilter ? (
                              <button
                                type="button"
                                onClick={() => setBackupScopeFilter('')}
                                className="min-h-11 px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                              >
                                Tampilkan Semua Cakupan
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setShowCreateModal(true)}
                                className="min-h-11 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white inline-flex items-center gap-1.5"
                              >
                                <Plus className="w-4 h-4" aria-hidden="true" />
                                <span>Buat Arsip Backup Sekarang</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      backups.map((item) => (
                        <tr key={item.backup_tte_id} className="hover:bg-slate-50/70 transition-colors">
                          <th scope="row" className="px-5 py-4 font-normal align-top">
                            <p className="font-bold text-slate-900 font-mono text-xs break-all">
                              {item.nama_file}
                            </p>
                            <p className="text-xs text-slate-600 mt-0.5">
                              {item.dibuat_oleh ? `Oleh: ${item.dibuat_oleh.nama_lengkap}` : 'Sistem Terjadwal (CLI)'}
                              <span className="ml-2 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px] uppercase">
                                {item.tipe_backup}
                              </span>
                            </p>
                          </th>

                          <td data-label="Cakupan & Isi PDF" className="px-5 py-4 align-top">
                            <div className="text-left sm:text-left">
                              <p className="text-xs font-semibold text-slate-800 max-w-xs truncate" title={item.label_cakupan || item.cakupan}>
                                {item.label_cakupan || item.cakupan}
                              </p>
                              <p className="text-xs text-slate-600 font-mono mt-0.5">
                                {item.total_berkas_dikemas} / {item.total_sertifikat_terdata} PDF
                              </p>
                              {(item.total_berkas_hilang > 0 || item.total_hash_mismatch > 0) && (
                                <p className="text-[11px] text-amber-700 font-medium mt-0.5">
                                  {item.total_berkas_hilang > 0 ? `${item.total_berkas_hilang} hilang` : ''}
                                  {item.total_berkas_hilang > 0 && item.total_hash_mismatch > 0 ? ' | ' : ''}
                                  {item.total_hash_mismatch > 0 ? `${item.total_hash_mismatch} hash beda` : ''}
                                </p>
                              )}
                            </div>
                          </td>

                          <td data-label="Ukuran" className="px-5 py-4 font-semibold text-slate-900 text-xs whitespace-nowrap font-mono align-top">
                            {item.ukuran_formatted || '0 B'}
                          </td>

                          <td data-label="Status & Integritas" className="px-5 py-4 align-top">
                            <div className="flex flex-col items-end sm:items-start gap-1.5">
                              {item.status === 'sukses' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  {item.file_exists ? 'Sukses' : 'Berkas Hilang'}
                                </span>
                              ) : item.status === 'berjalan' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                  Berjalan
                                </span>
                              ) : (
                                <span
                                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"
                                  title={item.pesan_error || 'Proses gagal'}
                                >
                                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                  Gagal
                                </span>
                              )}

                              {item.checksum_hash && (
                                <div className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-600">
                                  <span className="truncate max-w-28" title={item.checksum_hash}>
                                    {item.checksum_hash.slice(0, 12)}...
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyHash(item.checksum_hash)}
                                    aria-label={`Salin hash SHA-256 untuk ${item.nama_file}`}
                                    className="min-w-8 min-h-8 inline-flex items-center justify-center text-slate-600 hover:text-teal-800 hover:bg-slate-100 rounded transition-colors focus-visible:outline-2 focus-visible:outline-teal-700"
                                  >
                                    {copiedHash === item.checksum_hash ? (
                                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>

                          <td data-label="Waktu Dibuat" className="px-5 py-4 font-mono text-xs text-slate-700 whitespace-nowrap align-top">
                            {item.dibuat_pada ? new Date(item.dibuat_pada).toLocaleString('id-ID') : '-'}
                          </td>

                          <td data-label="Aksi" className="px-5 py-4 text-right whitespace-nowrap align-top">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedBackup(item);
                                  setShowDetailModal(true);
                                }}
                                className="min-h-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 hover:bg-slate-100 border border-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-teal-700"
                              >
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Detail</span>
                              </button>

                              {item.status === 'sukses' && (
                                <button
                                  type="button"
                                  onClick={() => handleVerifyIntegrity(item)}
                                  disabled={verifyingId === item.backup_tte_id}
                                  className="min-h-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-teal-800 hover:bg-teal-50 border border-teal-300 transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-40"
                                >
                                  <ShieldCheck
                                    className={`w-3.5 h-3.5 ${verifyingId === item.backup_tte_id ? 'animate-spin' : ''}`}
                                    aria-hidden="true"
                                  />
                                  <span>{verifyingId === item.backup_tte_id ? 'Cek...' : 'Cek'}</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDownloadArchive(item)}
                                disabled={
                                  !item.file_exists ||
                                  item.status !== 'sukses' ||
                                  downloadingId === item.backup_tte_id
                                }
                                className="min-h-10 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700 disabled:opacity-35"
                              >
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Unduh</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteArchive(item)}
                                aria-label={`Hapus arsip ${item.nama_file}`}
                                className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-lg text-rose-700 bg-white hover:bg-rose-50 border border-rose-300 transition-colors focus-visible:outline-2 focus-visible:outline-rose-700"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Tab 1 */}
            {backupPagination.total > 0 && (
              <div className="p-4 sm:p-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                <span>
                  Menampilkan{' '}
                  <strong className="text-slate-900">
                    {Math.min((backupPagination.current_page - 1) * 15 + 1, backupPagination.total)}
                  </strong>{' '}
                  s/d{' '}
                  <strong className="text-slate-900">
                    {Math.min(backupPagination.current_page * 15, backupPagination.total)}
                  </strong>{' '}
                  dari <strong className="text-slate-900">{backupPagination.total}</strong> arsip
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fetchBackups(backupPagination.current_page - 1, backupScopeFilter)}
                    disabled={backupPagination.current_page <= 1 || isLoadingBackups}
                    className="min-h-11 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-xs transition-colors disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </button>
                  <span className="px-3 py-2 bg-teal-700 text-white font-bold rounded-lg text-xs font-mono">
                    {backupPagination.current_page} / {backupPagination.last_page || 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => fetchBackups(backupPagination.current_page + 1, backupScopeFilter)}
                    disabled={backupPagination.current_page >= backupPagination.last_page || isLoadingBackups}
                    className="min-h-11 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-xs transition-colors disabled:opacity-40"
                  >
                    <span>Selanjutnya</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PANEL 2: AUDIT BERKAS SERTIFIKAT BER-TTE */}
        {activeTab === 'certificates' && (
          <div id="panel-certificates" role="tabpanel" aria-labelledby="tab-certificates">
            {/* Search & Filter Landmark */}
            <search className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50">
              <form onSubmit={handleAuditSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                <div className="space-y-1">
                  <label htmlFor="audit-search-input" className="block text-xs font-semibold text-slate-700">
                    Cari NIP / Nama / Nomor
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      id="audit-search-input"
                      type="search"
                      name="search"
                      value={searchDraft}
                      onChange={(e) => setSearchDraft(e.target.value)}
                      placeholder="Contoh: 19900101..."
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      className="w-full min-h-11 pl-9 pr-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="audit-course-select" className="block text-xs font-semibold text-slate-700">
                    Pelatihan
                  </label>
                  <select
                    id="audit-course-select"
                    name="pembelajaran_id"
                    value={auditFilters.pembelajaran_id}
                    onChange={(e) =>
                      setAuditFilters((prev) => ({ ...prev, pembelajaran_id: e.target.value, page: 1 }))
                    }
                    className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                  >
                    <option value="">Semua Pelatihan</option>
                    {courses.map((c) => (
                      <option key={c.pembelajaran_id} value={c.pembelajaran_id}>
                        {c.judul_pembelajaran}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="audit-community-select" className="block text-xs font-semibold text-slate-700">
                    Komunitas
                  </label>
                  <select
                    id="audit-community-select"
                    name="komunitas_id"
                    value={auditFilters.komunitas_id}
                    onChange={(e) =>
                      setAuditFilters((prev) => ({ ...prev, komunitas_id: e.target.value, page: 1 }))
                    }
                    className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                  >
                    <option value="">Semua Komunitas</option>
                    {communities.map((k) => (
                      <option key={k.komunitas_id} value={k.komunitas_id}>
                        {k.nama_komunitas}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="audit-status-select" className="block text-xs font-semibold text-slate-700">
                    Status Berkas Fisik
                  </label>
                  <select
                    id="audit-status-select"
                    name="physical_status"
                    value={auditFilters.physical_status}
                    onChange={(e) =>
                      setAuditFilters((prev) => ({ ...prev, physical_status: e.target.value, page: 1 }))
                    }
                    className="w-full min-h-11 px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                  >
                    <option value="all">Semua Status Fisik</option>
                    <option value="valid">Valid & SHA-256 Cocok</option>
                    <option value="missing">Berkas Fisik Hilang</option>
                    <option value="hash_mismatch">Hash SHA-256 Berbeda</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="min-h-11 flex-1 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                  >
                    Cari
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAuditFilters}
                    aria-label="Reset filter audit berkas"
                    className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-teal-700"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </search>

            {/* Error State Tab 2 */}
            {certsError && !isLoadingCerts && (
              <div className="p-8 text-center space-y-3" role="alert">
                <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-900">{certsError}</p>
                <button
                  type="button"
                  onClick={() => fetchCertificates(auditFilters)}
                  className="min-h-11 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white"
                >
                  Coba Muat Ulang
                </button>
              </div>
            )}

            {/* Table Tab 2 */}
            {!certsError && (
              <div
                tabIndex={0}
                role="region"
                aria-label="Daftar audit berkas fisik sertifikat ber-TTE"
                className="root-responsive-table-wrap relative"
              >
                {isLoadingCerts && (
                  <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 min-h-40">
                    <div className="inline-flex items-center gap-2.5 px-4 py-2.5 bg-white rounded-lg shadow-sm border border-slate-200 text-sm font-medium text-teal-800">
                      <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Memeriksa berkas fisik sertifikat ber-TTE di disk...</span>
                    </div>
                  </div>
                )}

                <table className="root-responsive-table w-full text-left">
                  <caption className="sr-only">
                    Audit status fisik dan integritas SHA-256 setiap sertifikat ber-TTE aktif
                  </caption>
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Peserta & NIP
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Pelatihan & Nomor Sertifikat
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Status Fisik Disk
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Ukuran
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Tanggal TTE
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider text-right">
                        Inspeksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {certificates.length === 0 && !isLoadingCerts ? (
                      <tr className="root-table-empty-row">
                        <td colSpan={6} className="root-table-empty-cell px-6 py-12 text-center">
                          <FileCheck2 className="w-9 h-9 mx-auto text-slate-400 mb-2.5" aria-hidden="true" />
                          <p className="text-sm font-semibold text-slate-800">
                            Tidak ditemukan sertifikat ber-TTE yang sesuai kriteria filter.
                          </p>
                          <p className="text-xs text-slate-600 mt-1">
                            Reset filter pencarian atau pastikan berkas TTE dari B-Sign sudah diimpor oleh Admin BKPSDM.
                          </p>
                          {(auditFilters.search ||
                            auditFilters.pembelajaran_id ||
                            auditFilters.komunitas_id ||
                            auditFilters.physical_status !== 'all') && (
                            <button
                              type="button"
                              onClick={handleResetAuditFilters}
                              className="mt-4 min-h-11 px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                            >
                              Reset Semua Filter
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      certificates.map((cert) => (
                        <tr key={cert.sertifikat_id} className="hover:bg-slate-50/70 transition-colors">
                          <th scope="row" className="px-5 py-4 font-normal align-top">
                            <p className="font-bold text-slate-900 text-xs">{cert.nama_lengkap}</p>
                            <p className="font-mono text-xs text-slate-600 mt-0.5">{cert.nip}</p>
                            <p className="text-[11px] text-slate-500 truncate max-w-52">{cert.unit_kerja}</p>
                          </th>

                          <td data-label="Pelatihan & Nomor" className="px-5 py-4 align-top">
                            <div className="text-left">
                              <p className="text-xs font-semibold text-slate-900 max-w-xs truncate" title={cert.judul_pembelajaran}>
                                {cert.judul_pembelajaran}
                              </p>
                              <p className="font-mono text-[11px] text-slate-600 mt-0.5">{cert.nomor_sertifikat}</p>
                              <p className="text-[11px] text-slate-500">{cert.nama_komunitas}</p>
                            </div>
                          </td>

                          <td data-label="Status Fisik Disk" className="px-5 py-4 align-top whitespace-nowrap">
                            {cert.physical_status === 'valid' ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Valid
                              </span>
                            ) : cert.physical_status === 'hash_mismatch' ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                                Hash Berbeda
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                Berkas Hilang
                              </span>
                            )}
                          </td>

                          <td data-label="Ukuran" className="px-5 py-4 font-mono text-xs font-semibold text-slate-800 whitespace-nowrap align-top">
                            {cert.size_formatted}
                          </td>

                          <td data-label="Tanggal TTE" className="px-5 py-4 font-mono text-xs text-slate-700 whitespace-nowrap align-top">
                            {cert.ditandatangani_pada
                              ? new Date(cert.ditandatangani_pada).toLocaleString('id-ID')
                              : '-'}
                          </td>

                          <td data-label="Inspeksi" className="px-5 py-4 text-right whitespace-nowrap align-top">
                            <button
                              type="button"
                              onClick={() => handleDownloadSingleCert(cert)}
                              disabled={
                                cert.physical_status === 'missing' ||
                                downloadingCertId === cert.sertifikat_id
                              }
                              className="min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-teal-50 text-teal-800 border border-teal-300 transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-35"
                            >
                              <Download className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{downloadingCertId === cert.sertifikat_id ? 'Mengunduh...' : 'Unduh PDF'}</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Tab 2 */}
            {certPagination.total > 0 && (
              <div className="p-4 sm:p-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                <span>
                  Menampilkan{' '}
                  <strong className="text-slate-900">
                    {Math.min((certPagination.current_page - 1) * 15 + 1, certPagination.total)}
                  </strong>{' '}
                  s/d{' '}
                  <strong className="text-slate-900">
                    {Math.min(certPagination.current_page * 15, certPagination.total)}
                  </strong>{' '}
                  dari <strong className="text-slate-900">{certPagination.total}</strong> sertifikat ber-TTE
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setAuditFilters((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))
                    }
                    disabled={certPagination.current_page <= 1 || isLoadingCerts}
                    className="min-h-11 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-xs transition-colors disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </button>
                  <span className="px-3 py-2 bg-teal-700 text-white font-bold rounded-lg text-xs font-mono">
                    {certPagination.current_page} / {certPagination.last_page || 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAuditFilters((prev) => ({ ...prev, page: prev.page + 1 }))
                    }
                    disabled={certPagination.current_page >= certPagination.last_page || isLoadingCerts}
                    className="min-h-11 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-xs transition-colors disabled:opacity-40"
                  >
                    <span>Selanjutnya</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Native Dialog: Buat Backup Baru */}
      <CreateTteBackupModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleGenerateBackup}
        overview={overview}
        isGenerating={isGenerating}
      />

      {/* Modal Native Dialog: Detail Arsip Backup */}
      <TteBackupDetailModal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedBackup(null);
        }}
        backupItem={selectedBackup}
        onDownload={handleDownloadArchive}
        onDelete={handleDeleteArchive}
        onVerify={handleVerifyIntegrity}
        isVerifying={verifyingId !== null && verifyingId === selectedBackup?.backup_tte_id}
      />
    </div>
  );
};

export default RootBackupSertifikatTte;
