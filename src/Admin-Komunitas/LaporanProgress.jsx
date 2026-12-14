import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import Swal from 'sweetalert2';
import {
  Users, BookOpen, Award, RotateCcw, ChevronDown, CheckCircle2,
  ChevronLeft, ChevronRight, Search, Download, Star, MessageSquare,
  ThumbsUp
} from 'lucide-react';
import AdminKomunitasShell from '../components/layout/AdminKomunitasShell';
import AnimatedNumber from './components/AnimatedCounter';
import { GlassStatCardSkeleton, GlassTableRowsSkeleton } from './components/GlassSkeletons';

const StatCard = ({
  title,
  value,
  decimals = null,
  suffix = '',
  useLocale = false,
  subtitle,
  icon: Icon,
  iconBg = 'bg-[#EFF6FF]',
  iconColor = 'text-[#1D4ED8]',
}) => (
  <div className="ui-clean-card ios-glass p-5 sm:p-6 flex flex-col justify-between h-full">
    <div className="flex items-center gap-3">
      <div className={`w-10 h-10 rounded-full ${iconBg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-5 h-5 ${iconColor}`} aria-hidden="true" />
      </div>
      <h3 className="text-[11px] font-semibold text-[#475569] uppercase tracking-[0.05em]">{title}</h3>
    </div>
    <div className="mt-4 sm:mt-5">
      <h2 className="text-[26px] font-bold text-[#1E293B] leading-[1.2] tracking-[-0.02em]">
        <AnimatedNumber value={value} decimals={decimals} suffix={suffix} useLocale={useLocale} />
      </h2>
      <p className="text-xs text-[#475569] mt-1.5 sm:mt-2">{subtitle}</p>
    </div>
  </div>
);

const TablePagination = ({
  currentPage,
  lastPage,
  total,
  from,
  to,
  itemLabel,
  loading,
  onPageChange
}) => {
  if (!total || total <= 0) return null;

  const safeLastPage = Math.max(1, Number(lastPage) || 1);
  const safeCurrentPage = Math.min(Math.max(1, Number(currentPage) || 1), safeLastPage);

  const buildPageNumbers = (current, last) => {
    if (last <= 7) {
      return Array.from({ length: last }, (_, i) => i + 1);
    }
    if (current <= 3) {
      return [1, 2, 3, 4, '...', last];
    }
    if (current >= last - 2) {
      return [1, '...', last - 3, last - 2, last - 1, last];
    }
    return [1, '...', current - 1, current, current + 1, '...', last];
  };

  const pages = buildPageNumbers(safeCurrentPage, safeLastPage);

  return (
    <div className="p-4 sm:px-6 border-t border-white/75 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/40">
      <p className="text-xs sm:text-sm text-[#475569]">
        Menampilkan <span className="font-semibold text-[#1E293B]">{from || 0}</span> -{' '}
        <span className="font-semibold text-[#1E293B]">{to || 0}</span> dari{' '}
        <span className="font-semibold text-[#1E293B]">{total.toLocaleString('id-ID')}</span> {itemLabel}
      </p>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(safeCurrentPage - 1, 1))}
          disabled={safeCurrentPage <= 1 || loading}
          className="px-3 py-1.5 border border-white/90 rounded-[10px] text-xs sm:text-sm font-medium text-[#475569] bg-white/75 hover:bg-white hover:text-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer min-h-[36px]"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        {pages.map((p, idx) =>
          p === '...' ? (
            <span key={`dots-${idx}`} className="px-2 py-1 text-[#475569] text-xs">...</span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              disabled={loading}
              className={`px-3 py-1.5 rounded-[10px] text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[36px] ${safeCurrentPage === p
                ? 'bg-[#1D4ED8] text-white'
                : 'text-[#475569] bg-white/75 hover:bg-white hover:text-[#1D4ED8] border border-white/90'
                }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(safeCurrentPage + 1, safeLastPage))}
          disabled={safeCurrentPage >= safeLastPage || loading}
          className="px-3 py-1.5 border border-white/90 rounded-[10px] text-xs sm:text-sm font-medium text-[#475569] bg-white/75 hover:bg-white hover:text-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer min-h-[36px]"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

const LaporanProgress = ({ onNavigate, onLogout }) => {
  const [activeTab, setActiveTab] = useState('peserta'); // 'peserta' | 'ulasan'
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [pembelajaranList, setPembelajaranList] = useState([]);

  // Stats
  const [stats, setStats] = useState({
    total_peserta: 0,
    rata_rata_progres: 0,
    lulus_post_test: 0,
    sertifikat_terbit: 0,
    total_ulasan: 0,
  });

  const [ulasanStats, setUlasanStats] = useState({
    total_ulasan: 0,
    rata_rata_rating: 0,
    persen_puas: 0,
    pelatihan_terulas: 0,
    distribusi: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });

  // State Tab Peserta
  const [pesertaList, setPesertaList] = useState([]);
  const [pesertaPage, setPesertaPage] = useState(1);
  const [pesertaPagination, setPesertaPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0,
  });
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // State Tab Ulasan
  const [ulasanList, setUlasanList] = useState([]);
  const [ulasanPage, setUlasanPage] = useState(1);
  const [ulasanPagination, setUlasanPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0,
  });
  const [selectedCourseUlasan, setSelectedCourseUlasan] = useState('all');
  const [selectedRating, setSelectedRating] = useState('all');
  const [searchQueryUlasan, setSearchQueryUlasan] = useState('');

  // Fetch data peserta (Tab Peserta)
  const fetchPesertaLaporan = async (pageToFetch = pesertaPage) => {
    try {
      setLoading(true);
      const params = {
        tab: 'peserta',
        page: pageToFetch,
        per_page: 10,
      };
      if (selectedCourse !== 'all') params.pembelajaran_id = selectedCourse;
      if (selectedStatus !== 'all') params.status = selectedStatus;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const response = await api.get('/admin-komunitas/laporan-progress', { params });
      const data = response.data?.data;

      if (data) {
        if (data.stats) {
          setStats(data.stats);
        }
        setPesertaList(data.peserta || []);
        if (data.pembelajaran_list) {
          setPembelajaranList(data.pembelajaran_list);
        }
        if (data.pagination) {
          setPesertaPagination(data.pagination);
        }
      }
    } catch (error) {
      console.error('Error fetching laporan peserta:', error);
      setPesertaList([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data ulasan (Tab Ulasan)
  const fetchUlasanLaporan = async (pageToFetch = ulasanPage) => {
    try {
      setLoading(true);
      const params = {
        tab: 'ulasan',
        page: pageToFetch,
        per_page: 10,
      };
      if (selectedCourseUlasan !== 'all') params.pembelajaran_id = selectedCourseUlasan;
      if (selectedRating !== 'all') params.rating = selectedRating;
      if (searchQueryUlasan.trim()) params.search = searchQueryUlasan.trim();

      const response = await api.get('/admin-komunitas/laporan-progress', { params });
      const data = response.data?.data;

      if (data) {
        if (data.stats) {
          setUlasanStats(data.stats);
        }
        if (data.stats_peserta) {
          setStats((prev) => ({ ...prev, ...data.stats_peserta }));
        }
        setUlasanList(data.ulasan || []);
        if (data.pembelajaran_list) {
          setPembelajaranList(data.pembelajaran_list);
        }
        if (data.pagination) {
          setUlasanPagination(data.pagination);
        }
      }
    } catch (error) {
      console.error('Error fetching laporan ulasan:', error);
      setUlasanList([]);
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch berdasarkan tab aktif dan halaman
  useEffect(() => {
    if (activeTab === 'peserta') {
      fetchPesertaLaporan(pesertaPage);
    } else {
      fetchUlasanLaporan(ulasanPage);
    }
  }, [activeTab, pesertaPage, ulasanPage]);

  // Efek filter tab peserta
  useEffect(() => {
    if (activeTab === 'peserta') {
      if (pesertaPage === 1) {
        fetchPesertaLaporan(1);
      } else {
        setPesertaPage(1);
      }
    }
  }, [selectedCourse, selectedStatus]);

  // Debounced search tab peserta
  useEffect(() => {
    if (activeTab === 'peserta') {
      const timer = setTimeout(() => {
        if (pesertaPage === 1) {
          fetchPesertaLaporan(1);
        } else {
          setPesertaPage(1);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [searchQuery]);

  // Efek filter tab ulasan
  useEffect(() => {
    if (activeTab === 'ulasan') {
      if (ulasanPage === 1) {
        fetchUlasanLaporan(1);
      } else {
        setUlasanPage(1);
      }
    }
  }, [selectedCourseUlasan, selectedRating]);

  // Debounced search tab ulasan
  useEffect(() => {
    if (activeTab === 'ulasan') {
      const timer = setTimeout(() => {
        if (ulasanPage === 1) {
          fetchUlasanLaporan(1);
        } else {
          setUlasanPage(1);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [searchQueryUlasan]);

  // Export CSV menyeluruh (per_page=all)
  const handleExportCSV = async () => {
    try {
      setIsExporting(true);

      if (activeTab === 'peserta') {
        const params = {
          tab: 'peserta',
          per_page: 'all',
          export: true,
        };
        if (selectedCourse !== 'all') params.pembelajaran_id = selectedCourse;
        if (selectedStatus !== 'all') params.status = selectedStatus;
        if (searchQuery.trim()) params.search = searchQuery.trim();

        const res = await api.get('/admin-komunitas/laporan-progress', { params });
        const items = res.data?.data?.peserta || [];

        if (items.length === 0) {
          Swal.fire({
            icon: 'info',
            title: 'Ekspor Kosong',
            text: 'Tidak ada data peserta yang cocok dengan filter saat ini.',
            confirmButtonColor: '#1D4ED8'
          });
          return;
        }

        const headers = ['No', 'Nama Peserta', 'NIP', 'Rumpun Jabatan', 'Unit Kerja', 'Judul Pelatihan', 'Progres (%)', 'Nilai Post Test', 'Status', 'Rating', 'Ulasan'];
        const rows = items.map((p, idx) => [
          idx + 1,
          `"${p.nama || ''}"`,
          `"${p.nip || ''}"`,
          `"${p.rumpun_jabatan || '-'}"`,
          `"${p.unit_kerja || ''}"`,
          `"${p.judul_pembelajaran || ''}"`,
          p.progres || 0,
          p.nilai_post_test !== null ? p.nilai_post_test : '-',
          p.status || '-',
          p.ulasan?.skor_rating ? `${p.ulasan.skor_rating}/5` : '-',
          `"${(p.ulasan?.teks_ulasan || '').replace(/"/g, '""')}"`
        ]);

        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `laporan_progres_peserta_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const params = {
          tab: 'ulasan',
          per_page: 'all',
          export: true,
        };
        if (selectedCourseUlasan !== 'all') params.pembelajaran_id = selectedCourseUlasan;
        if (selectedRating !== 'all') params.rating = selectedRating;
        if (searchQueryUlasan.trim()) params.search = searchQueryUlasan.trim();

        const res = await api.get('/admin-komunitas/laporan-progress', { params });
        const items = res.data?.data?.ulasan || [];

        if (items.length === 0) {
          Swal.fire({
            icon: 'info',
            title: 'Ekspor Kosong',
            text: 'Tidak ada data ulasan yang cocok dengan filter saat ini.',
            confirmButtonColor: '#1D4ED8'
          });
          return;
        }

        const headers = ['No', 'Nama Peserta', 'NIP', 'Rumpun Jabatan', 'Unit Kerja', 'Judul Pelatihan', 'Rating (1-5)', 'Teks Ulasan', 'Tanggal Dikirim'];
        const rows = items.map((u, idx) => [
          idx + 1,
          `"${u.nama || ''}"`,
          `"${u.nip || ''}"`,
          `"${u.rumpun_jabatan || '-'}"`,
          `"${u.unit_kerja || ''}"`,
          `"${u.judul_pembelajaran || ''}"`,
          u.skor_rating || 0,
          `"${(u.teks_ulasan || '').replace(/"/g, '""')}"`,
          `"${u.dikirim_pada ? new Date(u.dikirim_pada).toLocaleString('id-ID') : '-'}"`
        ]);

        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `laporan_ulasan_rating_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      console.error('Gagal ekspor CSV:', err);
      Swal.fire({
        icon: 'error',
        title: 'Ekspor Gagal',
        text: 'Terjadi kesalahan saat memproses ekspor data.',
        confirmButtonColor: '#1D4ED8'
      });
    } finally {
      setIsExporting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'lulus':
      case 'selesai':
        return 'bg-green-100 text-green-700';
      case 'sedang_berjalan':
        return 'bg-blue-100 text-blue-700';
      case 'menunggu_post_test':
        return 'bg-amber-100 text-amber-800';
      case 'tidak_lulus':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'menunggu_post_test':
        return 'Menunggu Post Test';
      case 'sedang_berjalan':
        return 'Sedang Berjalan';
      case 'lulus':
        return 'Lulus';
      case 'tidak_lulus':
        return 'Tidak Lulus';
      case 'selesai':
        return 'Selesai';
      case 'terdaftar':
        return 'Terdaftar';
      default:
        return (status || 'Terdaftar').replaceAll('_', ' ');
    }
  };

  return (
    <AdminKomunitasShell
      activeMenu="laporan-progress"
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="w-full">
        {/* Page Header */}
        <div className="ui-glass-banner ios-glass p-6 sm:py-7 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-[26px] font-bold text-[#1E293B] tracking-[-0.02em]">Laporan Progres</h1>
            <p className="text-sm text-[#475569] mt-2 max-w-2xl">Pantau detail perkembangan peserta dan evaluasi kepuasan pelatihan di komunitas Anda.</p>
          </div>
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={isExporting || loading}
            className="flex items-center gap-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white px-4 py-2.5 rounded-[12px] text-xs sm:text-sm font-semibold transition-colors w-full sm:w-auto justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer min-h-[44px] shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{isExporting ? 'Mengekspor...' : `Ekspor ${activeTab === 'peserta' ? 'Progres' : 'Ulasan'} (CSV)`}</span>
          </button>
        </div>

        {/* Switcher Tab: Progres Peserta vs Ulasan & Rating */}
        <div className="mb-6 overflow-x-auto pb-1">
          <div className="ui-glass-tabs p-1.5 inline-flex items-center gap-1.5 min-w-max">
            <button
              type="button"
              onClick={() => {
                setActiveTab('peserta');
              }}
              className={`py-2 px-4 rounded-[11px] border text-sm font-semibold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer min-h-[38px] ${activeTab === 'peserta'
                ? 'bg-white border-blue-100 text-[#1D4ED8] shadow-[0_2px_8px_rgba(29,78,216,0.08)]'
                : 'border-transparent text-[#475569] hover:text-[#1E293B] hover:bg-white/70'
                }`}
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Laporan Progres Peserta</span>
              <span className={`px-2 py-0.5 text-xs rounded-[8px] font-semibold ${activeTab === 'peserta' ? 'bg-[#EFF6FF] text-[#1D4ED8]' : 'bg-white/85 border border-slate-200/70 text-[#475569]'}`}>
                <AnimatedNumber value={stats.total_peserta} useLocale />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('ulasan');
              }}
              className={`py-2 px-4 rounded-[11px] border text-sm font-semibold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer min-h-[38px] ${activeTab === 'ulasan'
                ? 'bg-white border-blue-100 text-[#1D4ED8] shadow-[0_2px_8px_rgba(29,78,216,0.08)]'
                : 'border-transparent text-[#475569] hover:text-[#1E293B] hover:bg-white/70'
                }`}
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>Ulasan & Rating Pelatihan</span>
              <span className="px-2 py-0.5 text-xs rounded-[8px] bg-[#FEF3C7] text-[#B45309] font-semibold">
                <AnimatedNumber value={stats.total_ulasan || ulasanStats.total_ulasan || 0} useLocale />
              </span>
            </button>
          </div>
        </div>

        {/* Stat Cards - Tab Peserta */}
        {activeTab === 'peserta' && (
          loading ? (
            <GlassStatCardSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 mb-6 sm:mb-8">
              <StatCard
                title="TOTAL PESERTA"
                value={stats.total_peserta}
                useLocale
                subtitle="Terdaftar di komunitas"
                icon={Users}
                iconBg="bg-[#EFF6FF]"
                iconColor="text-[#1D4ED8]"
              />
              <StatCard
                title="RATA-RATA PROGRES"
                value={stats.rata_rata_progres}
                suffix="%"
                subtitle="Dari seluruh pelatihan"
                icon={RotateCcw}
                iconBg="bg-[#FEF3C7]"
                iconColor="text-[#B45309]"
              />
              <StatCard
                title="LULUS POST TEST"
                value={stats.lulus_post_test}
                useLocale
                subtitle="Peserta telah lulus"
                icon={CheckCircle2}
                iconBg="bg-[#DCFCE7]"
                iconColor="text-[#15803D]"
              />
              <StatCard
                title="SERTIFIKAT TERBIT"
                value={stats.sertifikat_terbit}
                useLocale
                subtitle="Telah diverifikasi"
                icon={Award}
                iconBg="bg-[#EFF6FF]"
                iconColor="text-[#1D4ED8]"
              />
            </div>
          )
        )}

        {/* Stat Cards - Tab Ulasan */}
        {activeTab === 'ulasan' && (
          loading ? (
            <GlassStatCardSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6 sm:mb-8">
              <StatCard
                title="TOTAL ULASAN MASUK"
                value={ulasanStats.total_ulasan}
                useLocale
                subtitle="Dari peserta pelatihan"
                icon={MessageSquare}
                iconBg="bg-[#EFF6FF]"
                iconColor="text-[#1D4ED8]"
              />
              <StatCard
                title="RATA-RATA RATING"
                value={ulasanStats.rata_rata_rating}
                decimals={1}
                suffix=" / 5"
                subtitle="Skor kepuasan pelatihan"
                icon={Star}
                iconBg="bg-[#FEF3C7]"
                iconColor="text-[#B45309]"
              />
              <StatCard
                title="KEPUASAN PESERTA"
                value={ulasanStats.persen_puas}
                suffix="%"
                subtitle="Rating bintang 4 & 5"
                icon={ThumbsUp}
                iconBg="bg-[#DCFCE7]"
                iconColor="text-[#15803D]"
              />
              <StatCard
                title="PELATIHAN TERULAS"
                value={ulasanStats.pelatihan_terulas}
                useLocale
                subtitle="Memiliki ulasan aktif"
                icon={BookOpen}
                iconBg="bg-[#EFF6FF]"
                iconColor="text-[#1D4ED8]"
              />
            </div>
          )
        )}

        {/* Content Table Container */}
        <div className="ui-clean-card overflow-hidden">
          {/* FILTERS - Tab Peserta */}
          {activeTab === 'peserta' && (
            <div className="p-4 sm:p-6 border-b border-white/75 bg-white/40 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <select
                  value={selectedCourse}
                  onChange={(e) => { setSelectedCourse(e.target.value); }}
                  aria-label="Filter pelatihan"
                  className="w-full appearance-none bg-white/80 border border-white/90 rounded-[12px] px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#1D4ED8] pr-10 text-[#1E293B] font-medium cursor-pointer"
                >
                  <option value="all">Semua Pelatihan Komunitas</option>
                  {pembelajaranList.map(c => (
                    <option key={c.pembelajaran_id} value={c.pembelajaran_id}>
                      {c.judul_pembelajaran}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#475569] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              </div>

              <div className="relative">
                <select
                  value={selectedStatus}
                  onChange={(e) => { setSelectedStatus(e.target.value); }}
                  aria-label="Filter status belajar"
                  className="w-full appearance-none bg-white/80 border border-white/90 rounded-[12px] px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#1D4ED8] pr-10 text-[#1E293B] font-medium cursor-pointer"
                >
                  <option value="all">Semua Status Belajar</option>
                  <option value="sedang_berjalan">Sedang Berjalan</option>
                  <option value="menunggu_post_test">Menunggu Post Test</option>
                  <option value="lulus">Lulus</option>
                  <option value="tidak_lulus">Tidak Lulus</option>
                  <option value="selesai">Selesai</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#475569] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); }}
                  placeholder="Cari nama atau NIP peserta..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white/80 border border-white/90 rounded-[12px] text-sm text-[#1E293B] placeholder-[#475569] focus:bg-white focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            </div>
          )}

          {/* FILTERS - Tab Ulasan */}
          {activeTab === 'ulasan' && (
            <div className="p-4 sm:p-6 border-b border-white/75 bg-white/40 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <select
                  value={selectedCourseUlasan}
                  onChange={(e) => { setSelectedCourseUlasan(e.target.value); }}
                  aria-label="Filter pelatihan ulasan"
                  className="w-full appearance-none bg-white/80 border border-white/90 rounded-[12px] px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#1D4ED8] pr-10 text-[#1E293B] font-medium cursor-pointer"
                >
                  <option value="all">Semua Pelatihan Komunitas</option>
                  {pembelajaranList.map(c => (
                    <option key={c.pembelajaran_id} value={c.pembelajaran_id}>
                      {c.judul_pembelajaran}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#475569] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              </div>

              <div className="relative">
                <select
                  value={selectedRating}
                  onChange={(e) => { setSelectedRating(e.target.value); }}
                  aria-label="Filter rating bintang"
                  className="w-full appearance-none bg-white/80 border border-white/90 rounded-[12px] px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#1D4ED8] pr-10 text-[#1E293B] font-medium cursor-pointer"
                >
                  <option value="all">Semua Rating Bintang</option>
                  <option value="5">Bintang 5</option>
                  <option value="4">Bintang 4</option>
                  <option value="3">Bintang 3</option>
                  <option value="2">Bintang 2</option>
                  <option value="1">Bintang 1</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#475569] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQueryUlasan}
                  onChange={(e) => { setSearchQueryUlasan(e.target.value); }}
                  placeholder="Cari peserta, pelatihan, atau ulasan..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white/80 border border-white/90 rounded-[12px] text-sm text-[#1E293B] placeholder-[#475569] focus:bg-white focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            </div>
          )}

          {/* TABEL - Tab Peserta */}
          {activeTab === 'peserta' && (
            <div tabIndex={0} role="region" aria-label="Tabel Progres Peserta" className="overflow-x-auto">
              <table className="w-full text-left text-[13px] text-[#475569] min-w-[850px]">
                <thead className="bg-white/45 text-[11px] uppercase font-semibold tracking-[0.05em] text-[#475569] border-b border-white/75">
                  <tr>
                    <th scope="col" className="px-6 py-4">NAMA PESERTA / NIP</th>
                    <th scope="col" className="px-6 py-4">RUMPUN JABATAN</th>
                    <th scope="col" className="px-6 py-4">JUDUL PELATIHAN</th>
                    <th scope="col" className="px-6 py-4">PROGRES BELAJAR</th>
                    <th scope="col" className="px-6 py-4 text-center">NILAI POST TEST</th>
                    <th scope="col" className="px-6 py-4 text-center">STATUS</th>
                    <th scope="col" className="px-6 py-4 text-center">ULASAN & RATING</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50">
                  {loading ? (
                    <GlassTableRowsSkeleton rows={5} cols={7} hasAvatar />
                  ) : pesertaList.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center text-[#475569]">
                        Tidak ada data peserta yang cocok dengan filter saat ini.
                      </td>
                    </tr>
                  ) : (
                    pesertaList.map((row) => (
                      <tr key={row.pendaftaran_id} className="hover:bg-white/60 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center font-semibold text-xs shrink-0">
                              {(row.nama || 'A').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-[#1E293B]">{row.nama}</p>
                              <p className="text-xs text-[#475569] mt-0.5">NIP. {row.nip} · {row.unit_kerja}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] text-xs font-medium bg-[#F4F6FA] text-[#475569]">
                            {row.rumpun_jabatan || '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[#1E293B] font-medium">{row.judul_pembelajaran}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-1 bg-[#E2E8F0] rounded-full overflow-hidden w-28">
                              <div
                                className="h-full rounded-full bg-[#2563EB]"
                                style={{ width: `${Math.min(100, Math.max(0, row.progres))}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-[#1D4ED8] w-10 font-mono">{row.progres}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center font-bold text-[#1E293B]">
                          {row.nilai_post_test !== null ? row.nilai_post_test : '-'}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-[8px] ${getStatusBadge(row.status)}`}>
                            {getStatusLabel(row.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {row.ulasan ? (
                            <button
                              type="button"
                              onClick={() => {
                                Swal.fire({
                                  title: 'Ulasan Peserta',
                                  html: `
                                    <div class="text-left space-y-3">
                                      <div class="p-3 bg-slate-50 rounded-lg text-xs space-y-1">
                                        <p><strong>Peserta:</strong> ${row.nama}</p>
                                        <p><strong>NIP:</strong> ${row.nip}</p>
                                        <p><strong>Pelatihan:</strong> ${row.judul_pembelajaran}</p>
                                        <p><strong>Rating:</strong> ${row.ulasan.skor_rating} / 5</p>
                                      </div>
                                      <div class="p-3.5 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-slate-800 italic">
                                        ${row.ulasan.teks_ulasan ? `"${row.ulasan.teks_ulasan}"` : 'Peserta memberi rating tanpa catatan tertulis.'}
                                      </div>
                                    </div>
                                  `,
                                  icon: 'info',
                                  confirmButtonColor: '#1D4ED8',
                                  confirmButtonText: 'Tutup'
                                });
                              }}
                              className="inline-flex flex-col items-center gap-1 group cursor-pointer"
                            >
                              <div className="flex items-center gap-1 px-2.5 py-1 bg-[#FEF3C7] rounded-[8px] text-xs font-semibold text-[#B45309]">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                                <span>{row.ulasan.skor_rating}.0</span>
                                <MessageSquare className="w-3 h-3 ml-0.5" aria-hidden="true" />
                              </div>
                              <span className="text-[11px] text-[#475569] group-hover:text-[#1D4ED8] transition-colors">Lihat Ulasan</span>
                            </button>
                          ) : (
                            <span className="text-xs text-[#475569] font-medium">-</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TABEL - Tab Ulasan */}
          {activeTab === 'ulasan' && (
            <div tabIndex={0} role="region" aria-label="Tabel Ulasan Peserta" className="overflow-x-auto">
              <table className="w-full text-left text-[13px] text-[#475569] min-w-[850px]">
                <thead className="bg-white/45 text-[11px] uppercase font-semibold tracking-[0.05em] text-[#475569] border-b border-white/75">
                  <tr>
                    <th scope="col" className="px-6 py-4">PESERTA</th>
                    <th scope="col" className="px-6 py-4">RUMPUN JABATAN</th>
                    <th scope="col" className="px-6 py-4">JUDUL PELATIHAN</th>
                    <th scope="col" className="px-6 py-4 text-center">RATING</th>
                    <th scope="col" className="px-6 py-4">KOMENTAR / ULASAN</th>
                    <th scope="col" className="px-6 py-4 text-center">TANGGAL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50">
                  {loading ? (
                    <GlassTableRowsSkeleton rows={5} cols={6} hasAvatar />
                  ) : ulasanList.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-[#475569]">
                        Belum ada ulasan yang sesuai dengan filter.
                      </td>
                    </tr>
                  ) : (
                    ulasanList.map((row) => (
                      <tr key={row.ulasan_id} className="hover:bg-white/60 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center font-semibold text-xs shrink-0">
                              {(row.nama || 'A').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-[#1E293B]">{row.nama}</p>
                              <p className="text-xs text-[#475569] mt-0.5">NIP. {row.nip} · {row.unit_kerja}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] text-xs font-medium bg-[#F4F6FA] text-[#475569]">
                            {row.rumpun_jabatan || '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[#1E293B] font-medium">
                          {row.judul_pembelajaran}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FEF3C7] rounded-[8px] text-xs font-semibold text-[#B45309]">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                            <span>{row.skor_rating}.0</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="max-w-md bg-[#F8FAFC] p-2.5 rounded-[10px] border border-[#F1F5F9] text-xs text-[#475569] italic">
                            {row.teks_ulasan ? `"${row.teks_ulasan}"` : 'Peserta memberi rating tanpa catatan tertulis.'}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center text-xs text-[#475569] whitespace-nowrap font-mono">
                          {row.dikirim_pada ? new Date(row.dikirim_pada).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }) : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION SERVER-SIDE */}
          {activeTab === 'peserta' ? (
            <TablePagination
              currentPage={pesertaPagination.current_page}
              lastPage={pesertaPagination.last_page}
              total={pesertaPagination.total}
              from={pesertaPagination.from}
              to={pesertaPagination.to}
              itemLabel="peserta"
              loading={loading}
              onPageChange={(p) => setPesertaPage(p)}
            />
          ) : (
            <TablePagination
              currentPage={ulasanPagination.current_page}
              lastPage={ulasanPagination.last_page}
              total={ulasanPagination.total}
              from={ulasanPagination.from}
              to={ulasanPagination.to}
              itemLabel="ulasan"
              loading={loading}
              onPageChange={(p) => setUlasanPage(p)}
            />
          )}
        </div>
      </div>
    </AdminKomunitasShell>
  );
};

export default LaporanProgress;
