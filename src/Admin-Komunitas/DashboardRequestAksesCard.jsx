import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axios';
import Swal from 'sweetalert2';
import {
  UserCheck, Check, X, Search, RefreshCw,
  CheckCheck, ChevronLeft, ChevronRight
} from 'lucide-react';
import AnimatedNumber from './components/AnimatedCounter';
import { GlassTableRowsSkeleton } from './components/GlassSkeletons';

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
        <div class="text-left text-sm space-y-2.5 text-slate-700">
          <p>Anda akan menyetujui permohonan akses untuk:</p>
          <div class="p-3 bg-blue-50 border border-blue-200 rounded-xl text-slate-800 text-xs font-medium">
            <p><b>Peserta:</b> ${nama} (${item.pengguna?.nip || '-'})</p>
            <p class="mt-1"><b>Kursus:</b> ${judul}</p>
          </div>
          <p class="text-xs text-slate-600">
            Setelah disetujui, peserta dapat langsung mengakses seluruh modul, materi, dan evaluasi pembelajaran ini.
          </p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Ya, Setujui Akses',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#1D4ED8',
      cancelButtonColor: '#475569',
      customClass: {
        container: 'system-swal-container',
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
        customClass: {
          container: 'system-swal-container',
          popup: 'system-swal-popup'
        }
      });

      fetchRequests(currentPage);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyetujui',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menyetujui akses.',
        confirmButtonColor: '#1D4ED8',
        customClass: {
          container: 'system-swal-container',
          popup: 'system-swal-popup'
        }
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
        <div class="text-left text-sm mb-2 text-slate-700">
          <p class="mb-2">Tolak permohonan akses dari <b>${nama}</b> untuk kursus <b>"${judul}"</b>.</p>
          <p class="text-xs text-slate-600 mb-2">Silakan tuliskan alasan penolakan yang akan ditampilkan kepada peserta:</p>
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
      confirmButtonColor: '#B91C1C',
      cancelButtonColor: '#475569',
      customClass: {
        container: 'system-swal-container',
        popup: 'system-swal-popup'
      },
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return 'Alasan penolakan wajib diisi agar peserta mengetahui penyebab penolakan.';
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
        customClass: {
          container: 'system-swal-container',
          popup: 'system-swal-popup'
        }
      });

      fetchRequests(currentPage);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menolak',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menolak akses.',
        confirmButtonColor: '#1D4ED8',
        customClass: {
          container: 'system-swal-container',
          popup: 'system-swal-popup'
        }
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
        <div class="text-left text-sm space-y-2 text-slate-700">
          <p>Apakah Anda yakin ingin menyetujui sekaligus <b>${pendingCount} peserta</b> yang sedang menunggu akses?</p>
          <p class="text-xs text-slate-600">
            Seluruh peserta yang berstatus <i>Menunggu</i> akan otomatis diberikan akses belajar ke masing-masing kursus yang dimohonkan.
          </p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: `Ya, Setujui Semua (${pendingCount})`,
      cancelButtonText: 'Batal',
      confirmButtonColor: '#1D4ED8',
      cancelButtonColor: '#475569',
      customClass: {
        container: 'system-swal-container',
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
        text: res.data?.message || 'Seluruh permohonan akses yang menunggu telah disetujui.',
        timer: 2000,
        showConfirmButton: false,
        customClass: {
          container: 'system-swal-container',
          popup: 'system-swal-popup'
        }
      });

      fetchRequests(1);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyetujui Semua',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menyetujui semua permohonan.',
        confirmButtonColor: '#1D4ED8',
        customClass: {
          container: 'system-swal-container',
          popup: 'system-swal-popup'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'disetujui':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-[8px] text-xs font-medium bg-[#DCFCE7] text-[#15803D]">
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Disetujui</span>
          </span>
        );
      case 'ditolak':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-[8px] text-xs font-medium bg-[#FEE2E2] text-[#B91C1C]">
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ditolak</span>
          </span>
        );
      case 'menunggu':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-[8px] text-xs font-medium bg-[#FEF3C7] text-[#B45309]">
            <span>Menunggu</span>
          </span>
        );
    }
  };

  return (
    <section className="ui-clean-card overflow-hidden" aria-labelledby="persetujuan-akses-heading">
      {/* Header Card */}
      <div className="p-5 sm:p-6 border-b border-white/75 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-[12px] bg-[#EFF6FF]/90 border border-white/80 text-[#1D4ED8] flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 id="persetujuan-akses-heading" className="text-base sm:text-lg font-semibold text-[#1E293B] tracking-[-0.01em]">
                Persetujuan Permintaan Akses Peserta
              </h2>
              {counts.menunggu > 0 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-[8px] text-xs font-semibold bg-[#FEF3C7] text-[#B45309]">
                  <AnimatedNumber value={counts.menunggu} /> Menunggu Validasi
                </span>
              )}
            </div>
            <p className="text-xs sm:text-[13px] text-[#475569] mt-0.5">
              Validasi permohonan akses peserta sebelum mereka dapat membuka modul pelatihan.
            </p>
          </div>
        </div>

        {/* Action Header Buttons */}
        <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end">
          <button
            type="button"
            onClick={() => fetchRequests(currentPage, true)}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/70 hover:bg-white/95 border border-white/85 text-[#475569] text-xs font-semibold rounded-[12px] transition-colors cursor-pointer disabled:opacity-50 min-h-[40px]"
            title="Muat ulang data permintaan akses"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#1D4ED8]' : ''}`} aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>

          {counts.menunggu > 0 && (
            <button
              type="button"
              onClick={handleApproveAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold rounded-[12px] transition-colors cursor-pointer disabled:opacity-50 min-h-[40px]"
            >
              <CheckCheck className="w-4 h-4" aria-hidden="true" />
              <span>Setujui Semua ({counts.menunggu})</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="p-4 sm:px-6 sm:py-3.5 bg-white/40 border-b border-white/75 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0" role="tablist" aria-label="Filter status permintaan akses">
          {[
            { id: 'menunggu', label: 'Menunggu', count: counts.menunggu },
            { id: 'disetujui', label: 'Disetujui', count: counts.disetujui },
            { id: 'ditolak', label: 'Ditolak', count: counts.ditolak },
            { id: 'all', label: 'Semua', count: counts.total },
          ].map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-2 rounded-[10px] text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer min-h-[38px] ${
                  isActive
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-white/75 text-[#475569] hover:text-[#1E293B] border border-white/90'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[#EFF6FF]/90 text-[#1D4ED8]'
                  }`}
                >
                  <AnimatedNumber value={tab.count} useLocale />
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {courseOptions.length > 0 && (
            <div className="relative">
              <label htmlFor="request-course-filter" className="sr-only">
                Filter berdasarkan pelatihan
              </label>
              <select
                id="request-course-filter"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="w-full sm:w-52 text-xs bg-white/80 border border-white/90 rounded-[12px] px-3.5 py-2 text-[#1E293B] focus:bg-white focus:outline-none focus:border-[#1D4ED8] truncate cursor-pointer min-h-[40px]"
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
            <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <label htmlFor="request-akses-search" className="sr-only">
              Cari peserta, NIP, atau kursus
            </label>
            <input
              id="request-akses-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari peserta, NIP, kursus..."
              className="w-full pl-10 pr-3.5 py-2 bg-white/80 border border-white/90 rounded-[12px] text-xs text-[#1E293B] placeholder-[#475569] focus:bg-white focus:outline-none focus:border-[#1D4ED8] min-h-[40px]"
            />
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Tabel Permintaan Akses Peserta"
        className="overflow-x-auto"
      >
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-white/45 border-b border-white/75 text-[#475569] text-[11px] font-semibold uppercase tracking-[0.05em]">
              <th scope="col" className="px-6 py-3.5">Peserta</th>
              <th scope="col" className="px-6 py-3.5">Pelatihan yang Diminta</th>
              <th scope="col" className="px-6 py-3.5">Keterangan</th>
              <th scope="col" className="px-6 py-3.5 text-center">Status</th>
              <th scope="col" className="px-6 py-3.5 text-center">Tanggal Diajukan</th>
              <th scope="col" className="px-6 py-3.5 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/50 text-[13px]">
            {loading ? (
              <GlassTableRowsSkeleton rows={4} cols={6} hasAvatar />
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center space-y-1.5">
                    <UserCheck className="w-8 h-8 text-[#475569]" aria-hidden="true" />
                    <p className="text-sm font-semibold text-[#1E293B]">Tidak ada data permintaan akses</p>
                    <p className="text-xs text-[#475569]">
                      {statusFilter === 'menunggu'
                        ? 'Seluruh permohonan akses yang masuk telah ditinjau.'
                        : 'Tidak ada data yang cocok dengan filter atau pencarian Anda.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              requests.map((item) => {
                const isItemProcessing = processingId === item.pendaftaran_id;
                const status = item.status_persetujuan || 'menunggu';

                return (
                  <tr key={item.pendaftaran_id} className="hover:bg-white/60 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#EFF6FF]/90 border border-white/80 text-[#1D4ED8] font-semibold text-xs flex items-center justify-center shrink-0">
                          {(item.pengguna?.nama_lengkap || 'P').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1E293B] text-[13px] truncate max-w-xs">
                            {item.pengguna?.nama_lengkap || 'Peserta ASN'}
                          </p>
                          <p className="text-xs text-[#475569] mt-0.5">
                            NIP: <span className="font-mono text-[#1E293B]">{item.pengguna?.nip || '-'}</span>
                          </p>
                          {item.pengguna?.unit_kerja && (
                            <p className="text-[11px] text-[#475569] truncate max-w-xs">
                              {item.pengguna.unit_kerja}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="min-w-0 max-w-xs">
                        <p className="font-semibold text-[#1E293B] text-[13px] leading-snug line-clamp-2">
                          {item.pembelajaran?.judul_pembelajaran || '-'}
                        </p>
                        {item.pembelajaran?.kategori && (
                          <span className="inline-block mt-1.5 text-[11px] font-medium text-[#475569] bg-white/75 border border-white/90 px-2.5 py-0.5 rounded-[8px]">
                            {item.pembelajaran.kategori}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 max-w-xs">
                      {status === 'ditolak' && item.catatan_persetujuan ? (
                        <div className="p-2.5 bg-[#FEE2E2]/80 text-[#B91C1C] rounded-[10px] text-xs font-medium" title={item.catatan_persetujuan}>
                          <span className="font-semibold">Alasan Ditolak:</span> {item.catatan_persetujuan}
                        </div>
                      ) : status === 'disetujui' && item.disetujui_oleh ? (
                        <div className="text-xs text-[#15803D] font-medium">
                          Disetujui oleh: <span className="font-semibold text-[#1E293B]">{item.disetujui_oleh.nama_lengkap}</span>
                        </div>
                      ) : item.catatan_request ? (
                        <div className="p-2.5 ui-glass-subcard rounded-[10px] text-xs text-[#475569] line-clamp-2" title={item.catatan_request}>
                          "{item.catatan_request}"
                        </div>
                      ) : (
                        <span className="text-xs text-[#475569]">-</span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-center">
                      {getStatusBadge(status)}
                    </td>

                    <td className="px-6 py-4 text-center text-xs text-[#475569] font-mono whitespace-nowrap">
                      {item.terdaftar_pada ? new Date(item.terdaftar_pada).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      }) : '-'}
                    </td>

                    <td className="px-6 py-4 text-center">
                      {status === 'menunggu' ? (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleApprove(item)}
                            disabled={isItemProcessing}
                            className="px-3 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[10px] text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50 min-h-[38px]"
                            title="Setujui akses peserta ini"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Setujui</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(item)}
                            disabled={isItemProcessing}
                            className="px-3 py-2 bg-white/75 border border-red-200 text-[#B91C1C] hover:bg-[#FEE2E2]/80 rounded-[10px] text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50 min-h-[38px]"
                            title="Tolak permohonan akses ini"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tolak</span>
                          </button>
                        </div>
                      ) : status === 'ditolak' ? (
                        <button
                          type="button"
                          onClick={() => handleApprove(item)}
                          disabled={isItemProcessing}
                          className="px-3 py-2 text-[#1D4ED8] bg-[#EFF6FF]/90 hover:bg-blue-100 rounded-[10px] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 min-h-[38px]"
                          title="Ubah keputusan dan setujui akses"
                        >
                          Beri Akses
                        </button>
                      ) : (
                        <span className="text-xs text-[#475569] font-medium">-</span>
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
      <div className="p-4 sm:px-6 border-t border-white/75 bg-white/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#475569]">
        <div>
          Menampilkan <span className="font-semibold text-[#1E293B]">{pagination.from || 0}</span> sampai{' '}
          <span className="font-semibold text-[#1E293B]">{pagination.to || 0}</span> dari{' '}
          <span className="font-semibold text-[#1E293B]">{pagination.total || 0}</span> permintaan akses
          <span className="ml-2 text-[#475569]">(Maks. 10 per halaman)</span>
        </div>

        {pagination.last_page > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1 || loading}
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-[10px] border border-white/90 bg-white/75 hover:bg-white text-[#475569] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              aria-label="Halaman Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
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
                    className={`min-w-[36px] min-h-[36px] px-2 rounded-[10px] text-xs font-semibold transition-colors cursor-pointer ${
                      currentPage === pageNumber
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-white/75 border border-white/90 hover:bg-white text-[#475569]'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              }
              if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                return <span key={pageNumber} className="text-[#475569] px-1">...</span>;
              }
              return null;
            })}

            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= pagination.last_page || loading}
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-[10px] border border-white/90 bg-white/75 hover:bg-white text-[#475569] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              aria-label="Halaman Selanjutnya"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default DashboardRequestAksesCard;
