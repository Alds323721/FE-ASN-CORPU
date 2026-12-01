import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axios';
import Swal from 'sweetalert2';
import {
  UserCheck, Check, X, Clock, AlertCircle, Search, RefreshCw,
  CheckCheck, ChevronLeft, ChevronRight, FileText, Filter, Users, BookOpen
} from 'lucide-react';

const DashboardRequestAksesCard = ({ onStatsUpdated }) => {
  const onStatsUpdatedRef = useRef(onStatsUpdated);
  useEffect(() => {
    onStatsUpdatedRef.current = onStatsUpdated;
  }, [onStatsUpdated]);

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('menunggu');
  const [courseFilter, setCourseFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [courseOptions, setCourseOptions] = useState([]);
  const [processingId, setProcessingId] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0,
  });

  const [counts, setCounts] = useState({
    total: 0,
    menunggu: 0,
    disetujui: 0,
    ditolak: 0,
  });

  const fetchRequests = useCallback(async (page = 1, isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);

      const params = {
        page: page,
      };

      if (statusFilter !== 'all') params.status = statusFilter;
      if (courseFilter !== 'all') params.pembelajaran_id = courseFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.get('/admin-komunitas/request-akses', { params });
      if (res.data) {
        setRequests(res.data.data || []);
        if (res.data.counts) {
          setCounts(res.data.counts);
          if (onStatsUpdatedRef.current) {
            onStatsUpdatedRef.current(res.data.counts);
          }
        }
        if (res.data.kursus_options) {
          setCourseOptions(res.data.kursus_options);
        }
        if (res.data.pagination) {
          setPagination(res.data.pagination);
          setCurrentPage(res.data.pagination.current_page || page);
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard request akses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, courseFilter, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
    fetchRequests(1);
  }, [statusFilter, courseFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchRequests(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.last_page || newPage === currentPage) return;
    setCurrentPage(newPage);
    fetchRequests(newPage);
  };

  const handleApprove = async (item) => {
    const nama = item.pengguna?.nama_lengkap || 'Peserta';
    const judul = item.pembelajaran?.judul_pembelajaran || 'Pelatihan';

    const result = await Swal.fire({
      icon: 'question',
      title: 'Setujui Akses Pelatihan?',
      html: `
        <div class="text-left text-sm space-y-2">
          <p>Anda akan menyetujui permohonan akses untuk:</p>
          <div class="p-3 bg-teal-500/15 border border-teal-400/30 rounded-xl text-teal-200 text-xs font-medium">
            <p><b>Peserta:</b> ${nama} (${item.pengguna?.nip || '-'})</p>
            <p class="mt-1"><b>Kursus:</b> ${judul}</p>
          </div>
          <p class="text-xs text-slate-300">
            Setelah disetujui, peserta dapat langsung mengakses seluruh modul, materi, dan evaluasi pembelajaran ini.
          </p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Ya, Setujui Akses',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#0F766E',
      cancelButtonColor: '#475569',
      customClass: {
        popup: 'system-swal-popup'
      }
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(item.pendaftaran_id);
      await api.post(`/admin-komunitas/request-akses/${item.pendaftaran_id}/approve`);

      Swal.fire({
        icon: 'success',
        title: 'Akses Berhasil Disetujui!',
        text: `Peserta ${nama} telah diberikan hak akses ke kursus.`,
        timer: 1800,
        showConfirmButton: false,
      });

      fetchRequests(currentPage);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyetujui',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menyetujui akses.',
        confirmButtonColor: '#0F766E',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (item) => {
    const nama = item.pengguna?.nama_lengkap || 'Peserta';
    const judul = item.pembelajaran?.judul_pembelajaran || 'Pelatihan';

    const { value: catatan, isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: 'Tolak Permintaan Akses?',
      html: `
        <div class="text-left text-sm mb-2">
          <p class="mb-2">Tolak permohonan akses dari <b>${nama}</b> untuk kursus <b>"${judul}"</b>.</p>
          <p class="text-xs text-slate-300 mb-2">Silakan tuliskan alasan penolakan yang akan terbaca oleh peserta:</p>
        </div>
      `,
      input: 'textarea',
      inputPlaceholder: 'Contoh: Kuota unit kerja telah terpenuhi, atau silakan ikuti batch berikutnya...',
      inputAttributes: {
        'aria-label': 'Alasan penolakan',
        rows: 3,
      },
      showCancelButton: true,
      confirmButtonText: 'Tolak Permintaan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#DC2626',
      cancelButtonColor: '#475569',
      customClass: {
        popup: 'system-swal-popup'
      },
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return 'Alasan penolakan wajib diisi agar peserta memahami alasannya!';
        }
      },
    });

    if (!isConfirmed) return;

    try {
      setProcessingId(item.pendaftaran_id);
      await api.post(`/admin-komunitas/request-akses/${item.pendaftaran_id}/reject`, {
        catatan: catatan.trim(),
      });

      Swal.fire({
        icon: 'info',
        title: 'Permintaan Ditolak',
        text: `Permintaan akses ${nama} telah ditolak beserta catatan alasan.`,
        timer: 1800,
        showConfirmButton: false,
      });

      fetchRequests(currentPage);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menolak',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menolak akses.',
        confirmButtonColor: '#0F766E',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleApproveAll = async () => {
    const pendingCount = counts.menunggu || 0;
    if (pendingCount === 0) return;

    const result = await Swal.fire({
      icon: 'question',
      title: 'Setujui Semua Permintaan Akses?',
      html: `
        <div class="text-left text-sm space-y-2">
          <p>Apakah Anda yakin ingin menyetujui sekaligus <b>${pendingCount} peserta</b> yang sedang menunggu akses?</p>
          <p class="text-xs text-slate-300">
            Seluruh peserta yang berstatus <i>Menunggu</i> akan otomatis diberikan akses belajar ke masing-masing kursus yang dimohonkan.
          </p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: `Ya, Setujui Semua (${pendingCount})`,
      cancelButtonText: 'Batal',
      confirmButtonColor: '#0F766E',
      cancelButtonColor: '#475569',
      customClass: {
        popup: 'system-swal-popup'
      }
    });

    if (!result.isConfirmed) return;

    try {
      setLoading(true);
      const res = await api.post('/admin-komunitas/request-akses/approve-all', {
        pembelajaran_id: courseFilter !== 'all' ? courseFilter : null,
      });

      Swal.fire({
        icon: 'success',
        title: 'Berhasil Disetujui Semua!',
        text: res.data?.message || 'Seluruh permohonan akses pending telah disetujui.',
        timer: 2000,
        showConfirmButton: false,
      });

      fetchRequests(1);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menyetujui semua permohonan.',
        confirmButtonColor: '#0F766E',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'disetujui':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 shadow-sm">
            <Check className="w-3 h-3" /> Disetujui
          </span>
        );
      case 'ditolak':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-400/35 shadow-sm">
            <X className="w-3 h-3" /> Ditolak
          </span>
        );
      case 'menunggu':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/35 shadow-sm animate-pulse">
            <Clock className="w-3 h-3" /> Menunggu
          </span>
        );
    }
  };

  return (
    <div className="backdrop-blur-3xl bg-white/[0.08] border border-white/20 border-t-white/35 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.35)] mb-8">
      {/* Header Card */}
      <div className="p-5 sm:p-7 border-b border-white/15 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-teal-500/[0.12] via-white/[0.04] to-transparent">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-teal-500/20 text-teal-300 border border-teal-400/30 flex items-center justify-center shrink-0 shadow-lg shadow-teal-500/10">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-white">
                Persetujuan Permintaan Akses Peserta
              </h2>
              {counts.menunggu > 0 && (
                <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold bg-amber-500/25 text-amber-200 border border-amber-400/40 animate-pulse shadow-sm">
                  {counts.menunggu} Perlu Approval
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-0.5 font-medium">
              Validasi dan setujui permohonan akses dari peserta sebelum mereka dapat mempelajari modul kursus.
            </p>
          </div>
        </div>

        {/* Action Header Buttons */}
        <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end">
          <button
            type="button"
            onClick={() => fetchRequests(currentPage, true)}
            disabled={loading || refreshing}
            className="flex items-center gap-1.5 px-3.5 py-2 backdrop-blur-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/20 text-slate-200 text-xs font-semibold rounded-2xl transition-all cursor-pointer disabled:opacity-50 shadow-sm hover:scale-105 active:scale-95"
            title="Muat ulang data permintaan akses"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-teal-300' : 'text-slate-300'}`} />
            <span>Refresh</span>
          </button>

          {counts.menunggu > 0 && (
            <button
              type="button"
              onClick={handleApproveAll}
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-2xl transition-all shadow-md shadow-teal-600/30 cursor-pointer disabled:opacity-50 hover:scale-105 active:scale-95"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Setujui Semua ({counts.menunggu})</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="p-4 sm:px-7 sm:py-3.5 bg-white/[0.04] border-b border-white/10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setStatusFilter('menunggu')}
            className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer shadow-sm ${
              statusFilter === 'menunggu'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25 scale-105'
                : 'backdrop-blur-2xl bg-white/[0.08] text-slate-300 hover:bg-white/[0.12] border border-white/15'
            }`}
          >
            <span>Menunggu</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusFilter === 'menunggu' ? 'bg-amber-700 text-amber-100 font-extrabold' : 'bg-white/15 text-slate-200'}`}>
              {counts.menunggu}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('disetujui')}
            className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer shadow-sm ${
              statusFilter === 'disetujui'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-500/25 scale-105'
                : 'backdrop-blur-2xl bg-white/[0.08] text-slate-300 hover:bg-white/[0.12] border border-white/15'
            }`}
          >
            <span>Disetujui</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusFilter === 'disetujui' ? 'bg-teal-800 text-teal-100' : 'bg-white/15 text-slate-200'}`}>
              {counts.disetujui}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('ditolak')}
            className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer shadow-sm ${
              statusFilter === 'ditolak'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-500/25 scale-105'
                : 'backdrop-blur-2xl bg-white/[0.08] text-slate-300 hover:bg-white/[0.12] border border-white/15'
            }`}
          >
            <span>Ditolak</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusFilter === 'ditolak' ? 'bg-rose-800 text-rose-100' : 'bg-white/15 text-slate-200'}`}>
              {counts.ditolak}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer shadow-sm ${
              statusFilter === 'all'
                ? 'bg-slate-700 text-white shadow-md scale-105'
                : 'backdrop-blur-2xl bg-white/[0.08] text-slate-300 hover:bg-white/[0.12] border border-white/15'
            }`}
          >
            <span>Semua</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusFilter === 'all' ? 'bg-slate-900 text-slate-200' : 'bg-white/15 text-slate-200'}`}>
              {counts.total}
            </span>
          </button>
        </div>

        {/* Search & Course Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {courseOptions.length > 0 && (
            <div className="relative">
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="w-full sm:w-48 text-xs bg-slate-900/95 border border-white/20 rounded-2xl px-3.5 py-2 text-slate-200 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 truncate cursor-pointer shadow-inner"
              >
                <option value="all">Semua Pelatihan</option>
                {courseOptions.map((c) => (
                  <option key={c.pembelajaran_id} value={c.pembelajaran_id}>
                    {c.judul_pembelajaran}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari peserta, NIP, kursus..."
              className="w-full pl-10 pr-3.5 py-2 backdrop-blur-2xl bg-white/[0.08] hover:bg-white/[0.12] focus:bg-white/[0.15] border border-white/20 rounded-2xl text-xs placeholder-slate-400 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 text-white shadow-inner transition-all"
            />
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-white/[0.04] border-b border-white/10 text-slate-300 text-xs font-bold uppercase tracking-wider">
              <th className="px-6 py-4">Peserta</th>
              <th className="px-6 py-4">Pelatihan yang Diminta</th>
              <th className="px-6 py-4">Keterangan</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-center">Tanggal Diajukan</th>
              <th className="px-6 py-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-sm">
            {loading ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-slate-300">
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-teal-400" />
                    <span className="text-xs font-semibold">Memuat data permintaan akses...</span>
                  </div>
                </td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <UserCheck className="w-8 h-8 text-slate-500" />
                    <p className="text-xs font-bold text-slate-200">Tidak ada data permintaan akses</p>
                    <p className="text-[11px] text-slate-400">
                      {statusFilter === 'menunggu'
                        ? 'Saat ini belum ada permohonan akses baru dari peserta.'
                        : 'Tidak ditemukan data sesuai filter yang dipilih.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              requests.map((item) => {
                const isItemProcessing = processingId === item.pendaftaran_id;
                const status = item.status_persetujuan || 'menunggu';

                return (
                  <tr key={item.pendaftaran_id} className="hover:bg-white/[0.04] transition-colors">
                    {/* Peserta Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-2xl bg-teal-500/20 text-teal-300 font-bold text-xs flex items-center justify-center shrink-0 border border-teal-400/35 shadow-sm">
                          {(item.pengguna?.nama_lengkap || 'P').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-white text-xs truncate max-w-xs">
                            {item.pengguna?.nama_lengkap || 'Peserta ASN'}
                          </p>
                          <p className="text-[11px] text-slate-300 mt-0.5">
                            NIP: <span className="font-mono text-slate-200">{item.pengguna?.nip || '-'}</span>
                          </p>
                          {item.pengguna?.unit_kerja && (
                            <p className="text-[10px] text-slate-400 truncate max-w-xs font-medium">
                              {item.pengguna.unit_kerja}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Pelatihan Info */}
                    <td className="px-6 py-4">
                      <div className="min-w-0 max-w-xs">
                        <p className="font-semibold text-slate-200 text-xs leading-snug line-clamp-2">
                          {item.pembelajaran?.judul_pembelajaran || '-'}
                        </p>
                        {item.pembelajaran?.kategori && (
                          <span className="inline-block mt-1 text-[10px] font-bold text-teal-300 bg-teal-500/20 px-2.5 py-0.5 rounded-lg border border-teal-400/30">
                            {item.pembelajaran.kategori}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Keterangan */}
                    <td className="px-6 py-4 max-w-xs">
                      {status === 'ditolak' && item.catatan_persetujuan ? (
                        <div className="p-2.5 bg-rose-500/20 text-rose-300 rounded-xl border border-rose-400/35 text-[11px] font-medium" title={item.catatan_persetujuan}>
                          <span className="font-bold">Alasan Ditolak:</span> {item.catatan_persetujuan}
                        </div>
                      ) : status === 'disetujui' && item.disetujui_oleh ? (
                        <div className="text-xs text-emerald-300 font-medium">
                          Disetujui oleh: <span className="font-bold text-white">{item.disetujui_oleh.nama_lengkap}</span>
                        </div>
                      ) : item.catatan_request ? (
                        <div className="p-2.5 backdrop-blur-2xl bg-white/[0.06] rounded-xl border border-white/15 text-[11px] text-slate-300 italic line-clamp-2" title={item.catatan_request}>
                          "{item.catatan_request}"
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">-</span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4 text-center">
                      {getStatusBadge(status)}
                    </td>

                    {/* Tanggal */}
                    <td className="px-6 py-4 text-center text-xs text-slate-300 font-mono whitespace-nowrap font-medium">
                      {item.terdaftar_pada ? new Date(item.terdaftar_pada).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      }) : '-'}
                    </td>

                    {/* Aksi */}
                    <td className="px-6 py-4 text-center">
                      {status === 'menunggu' ? (
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleApprove(item)}
                            disabled={isItemProcessing}
                            className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-teal-600/30 flex items-center gap-1 cursor-pointer disabled:opacity-50 hover:scale-105 active:scale-95"
                            title="Setujui akses peserta ini"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Setujui</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(item)}
                            disabled={isItemProcessing}
                            className="px-3 py-1.5 border border-rose-500/40 text-rose-300 hover:bg-rose-500/20 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 hover:scale-105 active:scale-95"
                            title="Tolak permohonan akses ini"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                        </div>
                      ) : status === 'ditolak' ? (
                        <button
                          type="button"
                          onClick={() => handleApprove(item)}
                          disabled={isItemProcessing}
                          className="px-3 py-1.5 text-teal-300 hover:bg-teal-500/20 border border-teal-400/40 rounded-xl text-[11px] font-bold transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-sm"
                          title="Ubah keputusan dan setujui akses"
                        >
                          Beri Akses
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 font-semibold">-</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <div className="p-4 sm:px-7 border-t border-white/10 bg-white/[0.02] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-300 font-medium">
        <div>
          Menampilkan <span className="font-bold text-white">{pagination.from || 0}</span> sampai{' '}
          <span className="font-bold text-white">{pagination.to || 0}</span> dari{' '}
          <span className="font-bold text-white">{pagination.total || 0}</span> permintaan akses
          <span className="ml-2 text-slate-400 font-normal">(Maks. 10 per halaman)</span>
        </div>

        {pagination.last_page > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1 || loading}
              className="p-1.5 rounded-xl border border-white/20 hover:bg-white/[0.12] text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-sm hover:scale-105"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {[...Array(pagination.last_page)].map((_, i) => {
              const pageNumber = i + 1;
              if (
                pageNumber === 1 ||
                pageNumber === pagination.last_page ||
                (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
              ) {
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => handlePageChange(pageNumber)}
                    disabled={loading}
                    className={`w-7 h-7 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm hover:scale-105 ${
                      currentPage === pageNumber
                        ? 'bg-teal-600 text-white shadow-md shadow-teal-500/30 scale-105'
                        : 'border border-white/20 hover:bg-white/[0.12] text-slate-200'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              }
              if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                return <span key={pageNumber} className="text-slate-500 px-0.5">...</span>;
              }
              return null;
            })}

            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= pagination.last_page || loading}
              className="p-1.5 rounded-xl border border-white/20 hover:bg-white/[0.12] text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-sm hover:scale-105"
              title="Halaman Selanjutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardRequestAksesCard;
