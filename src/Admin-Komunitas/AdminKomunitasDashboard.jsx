import { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Users, BookOpen, Award, TrendingUp, TrendingDown,
  FileText, RotateCcw, Edit, Clock,
  ArrowUpRight, AlertCircle, RefreshCw, SlidersHorizontal,
  Activity, BarChart2
} from 'lucide-react';

import AdminKomunitasShell from '../components/layout/AdminKomunitasShell';
import DashboardRequestAksesCard from './DashboardRequestAksesCard';
import AnimatedNumber from './components/AnimatedCounter';
import { GlassTableRowsSkeleton } from './components/GlassSkeletons';
import { useAdminKomunitasTheme } from './utils/adminKomunitasTheme';

const StatPill = ({ title, value, suffix = '', subtitle, icon: Icon, trend, trendValue, progressPercent = null, loading = false }) => {
  if (loading) {
    return (
      <div className="ui-clean-card ios-glass p-5 sm:p-6 flex flex-col justify-between animate-pulse" aria-busy="true">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-100/80 shrink-0" />
          <div className="h-3 bg-slate-200/80 rounded w-24" />
        </div>
        <div className="mt-4 sm:mt-5">
          <div className="h-7 bg-slate-200/90 rounded-md w-16" />
          {progressPercent !== null && <div className="h-1 bg-blue-100/75 rounded-full w-full mt-2" />}
          <div className="h-3 bg-slate-200/70 rounded w-28 mt-1.5 sm:mt-2" />
        </div>
      </div>
    );
  }

  return (
    <div className="ui-clean-card ios-glass p-5 sm:p-6 flex flex-col justify-between">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[#EFF6FF]/90 border border-white/80 text-[#1D4ED8] flex items-center justify-center shrink-0">
          <Icon className="w-4.5 h-4.5" aria-hidden="true" />
        </div>
        <span className="text-[11px] font-semibold tracking-[0.05em] text-[#475569] uppercase leading-tight">
          {title}
        </span>
      </div>

      <div className="mt-4 sm:mt-5">
        <h3 className="text-2xl sm:text-[26px] font-bold text-[#1E293B] leading-[1.15] tracking-[-0.02em]">
          <AnimatedNumber value={value} suffix={suffix} />
        </h3>

        {progressPercent !== null && (
          <div className="w-full h-1 bg-slate-200/80 rounded-full overflow-hidden mt-2" aria-hidden="true">
            <div
              className="h-1 bg-gradient-to-r from-[#2563EB] via-[#6366F1] to-[#A855F7] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, Number(progressPercent) || 0))}%` }}
            />
          </div>
        )}

        {trend ? (
          <div className="flex items-center gap-1.5 mt-1.5 sm:mt-2">
            {trend === 'up' ? (
              <TrendingUp className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-[#B91C1C]" aria-hidden="true" />
            )}
            <span className={`text-xs font-semibold ${trend === 'up' ? 'text-[#15803D]' : 'text-[#B91C1C]'}`}>
              {trendValue}
            </span>
          </div>
        ) : (
          <p className="text-xs text-[#475569] mt-1.5 sm:mt-2 font-medium truncate">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

const LineChartMockup = ({ data = [], loading = false, mode = 'area' }) => {
  const { isDark } = useAdminKomunitasTheme();
  const chartData = Array.isArray(data) ? data : [];
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [pinnedPoint, setPinnedPoint] = useState(null);

  const activePoint = hoveredPoint !== null ? hoveredPoint : pinnedPoint;

  if (loading && chartData.length === 0) {
    return (
      <div className="space-y-3 animate-pulse" aria-busy="true" aria-label="Memuat grafik tren penyelesaian modul">
        <div className="w-full h-48 sm:h-52 rounded-[14px] ui-glass-subcard p-4 flex flex-col justify-between">
          <div className="flex-1 flex items-end gap-4 px-4 pb-2">
            {[35, 58, 42, 74, 92, 65].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-[8px] bg-blue-100/80"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between px-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-2.5 w-8 bg-slate-200/80 rounded" />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/75">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="ui-glass-subcard rounded-[10px] px-3 py-2 space-y-1.5">
              <div className="h-2 w-16 bg-slate-200/80 rounded" />
              <div className="h-3.5 w-20 bg-blue-100/80 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="w-full h-48 rounded-[14px] ui-glass-subcard flex flex-col items-center justify-center px-4 text-center">
        <p className="text-sm font-semibold text-[#1E293B]">Belum ada data penyelesaian modul</p>
        <p className="text-xs text-[#475569] mt-1">
          Grafik tren 6 bulan terakhir akan muncul setelah ada peserta yang menyelesaikan pembelajaran.
        </p>
      </div>
    );
  }

  const clampPercent = (val) => Math.min(100, Math.max(0, Number(val) || 0));

  const getPoints = () => {
    const len = chartData.length;
    return chartData.map((d, i) => {
      const x = len > 1 ? (i / (len - 1)) * 100 : 50;
      const y = 100 - clampPercent(d.percent);
      return { x, y };
    });
  };

  const getCurvePath = () => {
    const points = getPoints();
    if (points.length === 0) return '';
    if (points.length === 1) {
      return `M 0,${points[0].y} L 100,${points[0].y}`;
    }

    let path = `M ${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cp1X = prev.x + (curr.x - prev.x) / 3;
      const cp2X = prev.x + (2 * (curr.x - prev.x)) / 3;
      path += ` C ${cp1X},${prev.y} ${cp2X},${curr.y} ${curr.x},${curr.y}`;
    }
    return path;
  };

  const getAreaPath = () => {
    const curve = getCurvePath();
    if (!curve) return '';
    return `${curve} L 100,100 L 0,100 Z`;
  };

  const totalCompleted = chartData.reduce((sum, item) => sum + (Number(item.count) || 0), 0);
  const peakPoint = chartData.reduce(
    (best, item) => (clampPercent(item.percent) >= clampPercent(best.percent) ? item : best),
    chartData[0]
  );
  const latestPoint = chartData[chartData.length - 1];
  const activeDatum = activePoint !== null ? chartData[activePoint] : null;
  const activeCoord = activePoint !== null ? getPoints()[activePoint] : null;

  return (
    <div className="space-y-3">
      <div className="relative w-full h-48 sm:h-52 pt-4 select-none">
        {/* Clean Y-axis ticks */}
        <div className="absolute inset-0 flex flex-col justify-between pt-4 pb-7 pointer-events-none">
          {[100, 50, 0].map((val) => (
            <div key={val} className="flex items-center w-full">
              <span className="text-[11px] text-[#475569] w-9 text-right pr-2 font-mono font-medium">
                {val}%
              </span>
              <div className="flex-1 border-t border-slate-200/75" />
            </div>
          ))}
        </div>

        {mode === 'area' ? (
          <div key="area-mode" className="absolute top-4 left-10 bottom-7 right-3">
            <svg
              className="w-full h-full overflow-visible komunitas-chart-wipe"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="komunitasChartStroke" x1="0" y1="0" x2="100" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={isDark ? '#2DD4BF' : '#2563EB'} />
                  <stop offset="55%" stopColor={isDark ? '#38BDF8' : '#6366F1'} />
                  <stop offset="100%" stopColor={isDark ? '#F59E0B' : '#A855F7'} />
                </linearGradient>
                <linearGradient id="komunitasChartFill" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={isDark ? '#14B8A6' : '#3B82F6'} stopOpacity={isDark ? '0.38' : '0.28'} />
                  <stop offset="60%" stopColor={isDark ? '#06B6D4' : '#8B5CF6'} stopOpacity="0.14" />
                  <stop offset="100%" stopColor={isDark ? '#06B6D4' : '#A855F7'} stopOpacity={isDark ? '0.0' : '0.02'} />
                </linearGradient>
              </defs>

              {activeCoord && (
                <line
                  x1={activeCoord.x}
                  y1={activeCoord.y}
                  x2={activeCoord.x}
                  y2="100"
                  stroke={isDark ? '#2DD4BF' : '#6366F1'}
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  vectorEffect="non-scaling-stroke"
                />
              )}

              <path
                d={getAreaPath()}
                fill="url(#komunitasChartFill)"
                className="komunitas-chart-area-reveal"
              />

              {/* Soft ambient glow stroke without SVG filter clipping */}
              <path
                d={getCurvePath()}
                fill="none"
                stroke="url(#komunitasChartStroke)"
                strokeOpacity="0.22"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />

              <path
                d={getCurvePath()}
                fill="none"
                stroke="url(#komunitasChartStroke)"
                strokeWidth="3.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Keyboard-focusable, hoverable, and clickable data points */}
            {chartData.map((d, i) => {
              const len = chartData.length;
              const x = len > 1 ? (i / (len - 1)) * 100 : 50;
              const y = 100 - clampPercent(d.percent);
              const isActive = activePoint === i;

              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`${d.month}: ${d.percent}% penyelesaian${d.count !== undefined ? ` (${d.count} peserta)` : ''}`}
                  aria-pressed={pinnedPoint === i}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 p-2 rounded-full focus:outline-none"
                  style={{ left: `${x}%`, top: `${y}%` }}
                  onMouseEnter={() => setHoveredPoint(i)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  onFocus={() => setHoveredPoint(i)}
                  onBlur={() => setHoveredPoint(null)}
                  onClick={() => setPinnedPoint((prev) => (prev === i ? null : i))}
                >
                  <span
                    className="relative flex items-center justify-center komunitas-chart-dot-pop"
                    style={{ animationDelay: `${120 + i * 85}ms` }}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className={`absolute inset-0 -m-1.5 rounded-full komunitas-chart-node-halo ${
                          isDark ? 'bg-teal-400/30' : 'bg-[#6366F1]/35'
                        }`}
                      />
                    )}
                    <span
                      className={`relative block w-3.5 h-3.5 rounded-full border-2 transition-all duration-200 ${isDark
                        ? (isActive
                          ? 'scale-125 bg-slate-900 border-teal-300 shadow-md ring-2 ring-teal-400/30'
                          : 'bg-[#0F172A] border-teal-400 hover:border-teal-300 hover:scale-110 shadow-xs')
                        : (isActive
                          ? 'scale-125 bg-gradient-to-tr from-[#2563EB] to-[#A855F7] border-white shadow-md ring-2 ring-[#6366F1]/30'
                          : 'bg-white border-[#4F46E5] hover:border-[#2563EB] hover:scale-110 shadow-xs')
                        }`}
                    />
                  </span>
                </button>
              );
            })}

            {activeDatum && (
              <div
                className="absolute -top-8 -translate-x-1/2 pointer-events-none z-20 transition-all duration-150"
                style={{
                  left: `${chartData.length > 1 ? (activePoint / (chartData.length - 1)) * 100 : 50}%`
                }}
              >
                <div className="bg-[#1E293B]/95 border border-white/25 text-white text-[11px] font-semibold px-3 py-1 rounded-[10px] shadow-lg whitespace-nowrap">
                  {activeDatum.month}: {activeDatum.percent}%
                  {activeDatum.count !== undefined ? ` (${activeDatum.count} selesai)` : ''}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div key="bar-mode" className="absolute top-4 left-10 bottom-7 right-3 flex items-end justify-between gap-2 sm:gap-4 px-1 sm:px-3">
            {chartData.map((d, i) => {
              const pct = clampPercent(d.percent);
              const isActive = activePoint === i;

              return (
                <div key={i} className="relative flex-1 h-full flex items-end justify-center">
                  <button
                    type="button"
                    aria-label={`${d.month}: ${d.percent}% penyelesaian${d.count !== undefined ? ` (${d.count} peserta)` : ''}`}
                    aria-pressed={pinnedPoint === i}
                    onMouseEnter={() => setHoveredPoint(i)}
                    onMouseLeave={() => setHoveredPoint(null)}
                    onFocus={() => setHoveredPoint(i)}
                    onBlur={() => setHoveredPoint(null)}
                    onClick={() => setPinnedPoint((prev) => (prev === i ? null : i))}
                    className="w-full max-w-[44px] h-full flex items-end justify-center cursor-pointer group focus:outline-none"
                  >
                    <div
                      className={`w-full rounded-t-[10px] komunitas-chart-bar-grow transition-all duration-200 relative overflow-hidden ${isActive
                        ? (isDark ? 'ring-2 ring-teal-400/50 brightness-110 shadow-md' : 'ring-2 ring-[#6366F1]/45 brightness-110 shadow-md')
                        : 'opacity-90 group-hover:opacity-100'
                        }`}
                      style={{
                        height: `${Math.max(pct, 4)}%`,
                        animationDelay: `${i * 75}ms`,
                        background: isDark
                          ? 'linear-gradient(180deg, #2DD4BF 0%, #38BDF8 58%, #F59E0B 100%)'
                          : 'linear-gradient(180deg, #3B82F6 0%, #6366F1 58%, #A855F7 100%)',
                      }}
                    >
                      <div className="absolute inset-x-0 top-0 h-1/3 bg-white/25 pointer-events-none" aria-hidden="true" />
                    </div>
                  </button>

                  {isActive && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 pointer-events-none z-20">
                      <div className="bg-[#1E293B]/95 border border-white/25 text-white text-[11px] font-semibold px-3 py-1 rounded-[10px] shadow-lg whitespace-nowrap">
                        {d.month}: {d.percent}%
                        {d.count !== undefined ? ` (${d.count} selesai)` : ''}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="absolute bottom-0 left-10 right-3 flex justify-between">
          {chartData.map((d, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPinnedPoint((prev) => (prev === idx ? null : idx))}
              onMouseEnter={() => setHoveredPoint(idx)}
              onMouseLeave={() => setHoveredPoint(null)}
              className={`text-[11px] font-semibold text-center px-1.5 py-0.5 rounded-[6px] transition-colors cursor-pointer ${activePoint === idx
                ? 'text-[#1D4ED8] bg-[#EFF6FF]/90'
                : 'text-[#475569] hover:text-[#1E293B]'
                }`}
            >
              {d.month}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Trend Highlight Strip */}
      <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/75 text-xs">
        <div className="ui-glass-subcard rounded-[10px] px-3 py-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#475569] block">
            Puncak Rasio
          </span>
          <span className="text-xs font-bold text-[#1E293B]">
            {peakPoint.month} · <AnimatedNumber value={peakPoint.percent} suffix="%" />
          </span>
        </div>
        <div className="ui-glass-subcard rounded-[10px] px-3 py-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#475569] block">
            Total Lulus (6 Bln)
          </span>
          <span className="text-xs font-bold text-[#1D4ED8]">
            <AnimatedNumber value={totalCompleted} useLocale /> Peserta
          </span>
        </div>
        <div className="ui-glass-subcard rounded-[10px] px-3 py-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#475569] block">
            Bulan Terakhir
          </span>
          <span className="text-xs font-bold text-[#6D28D9]">
            {latestPoint.month} · <AnimatedNumber value={latestPoint.percent} suffix="%" />
          </span>
        </div>
      </div>
    </div>
  );
};

const AdminKomunitasDashboard = ({ onNavigate, onLogout }) => {
  const [courses, setCourses] = useState([]);
  const [activities, setActivities] = useState([]);
  const [trenPenyelesaian, setTrenPenyelesaian] = useState([]);
  const [chartMode, setChartMode] = useState('area');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [headerSearchQuery, setHeaderSearchQuery] = useState('');
  const [courseStatusFilter, setCourseStatusFilter] = useState('all');
  const [stats, setStats] = useState({
    totalPeserta: 0,
    aktif: 0,
    rataProgres: 0,
    sertifikat: 0,
    pendingRequests: 0,
  });

  const loadData = async (showLoadingState = false) => {
    try {
      if (showLoadingState) setLoading(true);
      setError(null);
      const response = await api.get('/admin-komunitas/dashboard');
      const data = response.data?.data;

      if (data) {
        setStats(data.stats || {
          totalPeserta: 0,
          aktif: 0,
          rataProgres: 0,
          sertifikat: 0,
          pendingRequests: 0,
        });
        setCourses(data.kursus_terbaru || []);
        setActivities(data.aktivitas_terkini || []);
        setTrenPenyelesaian(data.tren_penyelesaian || []);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Gagal memuat data dashboard. Silakan periksa jaringan dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(false);
  }, []);

  const fallbackCourseImage = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200&auto=format&fit=crop';

  const normalizedQuery = headerSearchQuery.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => {
    const status = course.status || 'draft';
    const matchesStatus = courseStatusFilter === 'all' || status === courseStatusFilter;
    if (!matchesStatus) return false;
    if (!normalizedQuery) return true;
    const title = (course.judul_pembelajaran || '').toLowerCase();
    const category = (course.kategori || '').toLowerCase();
    return title.includes(normalizedQuery) || category.includes(normalizedQuery);
  });

  const filteredActivities = activities.filter((item) => {
    if (!normalizedQuery) return true;
    const name = (item.name || '').toLowerCase();
    const action = (item.action || '').toLowerCase();
    return name.includes(normalizedQuery) || action.includes(normalizedQuery);
  });

  const filterControl = (
    <div className="flex items-center gap-1">
      <SlidersHorizontal className="w-3.5 h-3.5 text-[#475569] shrink-0" aria-hidden="true" />
      <label htmlFor="header-course-status-filter" className="sr-only">
        Filter status pembelajaran
      </label>
      <select
        id="header-course-status-filter"
        value={courseStatusFilter}
        onChange={(e) => setCourseStatusFilter(e.target.value)}
        className="text-xs font-medium text-[#475569] bg-transparent py-1 pr-1 focus:outline-none cursor-pointer"
        title="Filter status pembelajaran"
      >
        <option value="all">Semua</option>
        <option value="dipublikasikan">Aktif</option>
        <option value="menunggu_approval">Menunggu</option>
        <option value="draft">Draf</option>
        <option value="ditolak">Ditolak</option>
      </select>
    </div>
  );

  return (
    <AdminKomunitasShell
      activeMenu="admin-komunitas"
      onNavigate={onNavigate}
      onLogout={onLogout}
      searchQuery={headerSearchQuery}
      setSearchQuery={setHeaderSearchQuery}
      searchPlaceholder="Cari pembelajaran atau aktivitas..."
      filterSlot={filterControl}
      mainClassName="max-w-7xl mx-auto space-y-5 sm:space-y-6"
    >
      {/* Top Page Title & Action Row */}
      <div className="ui-glass-banner ios-glass p-6 sm:py-7 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8] mb-0.5">
            Buleleng ASN Corpu
          </p>
          <h1 className="text-2xl sm:text-[26px] font-bold text-[#1E293B] leading-[1.2] tracking-[-0.02em]">
            Dashboard Admin Komunitas
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-2 max-w-2xl leading-snug">
            Pantau perkembangan pembelajaran, validasi akses peserta, dan evaluasi performa materi komunitas Anda.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('pelatihan-saya')}
            className="px-4 py-2 rounded-[12px] bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer min-h-[42px]"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Kelola Pelatihan</span>
          </button>
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={loading}
            className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center rounded-[12px] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] hover:text-[#1E293B] transition-colors cursor-pointer disabled:opacity-50"
            title="Segarkan Data"
            aria-label="Segarkan Data Dashboard"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#1D4ED8]' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div role="alert" className="ui-clean-card p-4 border-l-4 border-l-[#B91C1C] bg-[#FEE2E2]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-3 text-[#B91C1C]">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="font-medium">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => loadData(true)}
            className="px-4 py-2 rounded-[10px] bg-[#B91C1C] hover:bg-red-800 text-white text-xs font-semibold transition-colors cursor-pointer min-h-[38px]"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* KPI Summary Cards */}
      <section aria-label="Statistik Utama">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          <StatPill
            title="Total Peserta"
            value={stats.totalPeserta}
            subtitle="Terdaftar di komunitas"
            icon={Users}
            loading={loading}
          />
          <StatPill
            title="Pembelajaran Aktif"
            value={stats.aktif}
            subtitle="Telah dipublikasikan"
            icon={FileText}
            loading={loading}
          />
          <StatPill
            title="Rata-Rata Progres"
            value={stats.rataProgres}
            suffix="%"
            subtitle="Dari seluruh peserta"
            icon={RotateCcw}
            progressPercent={stats.rataProgres}
            loading={loading}
          />
          <StatPill
            title="Sertifikat Terbit"
            value={stats.sertifikat}
            subtitle="Telah diverifikasi"
            icon={Award}
            loading={loading}
          />
        </div>
      </section>

      {/* Analytics & Right Summary Panel (immediately visible above the fold) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6 items-start">
        {/* Interactive Smooth Trend Chart Card */}
        <section className="ui-clean-card ios-glass p-5 sm:p-6 lg:col-span-2 flex flex-col gap-3" aria-labelledby="chart-tren-heading">
          <div className="flex flex-wrap justify-between items-center gap-2.5">
            <div>
              <h2 id="chart-tren-heading" className="text-base sm:text-lg font-semibold text-[#1E293B] tracking-[-0.01em]">
                Tren Penyelesaian Modul
              </h2>
              <p className="text-xs sm:text-[13px] text-[#475569] mt-0.5">
                Rasio ketuntasan pembelajaran peserta selama 6 bulan terakhir
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Mode tampilan grafik"
                className="inline-flex items-center p-0.5 rounded-[10px] ui-glass-subcard border border-white/85"
              >
                <button
                  type="button"
                  onClick={() => setChartMode('area')}
                  aria-pressed={chartMode === 'area'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold transition-all cursor-pointer ${chartMode === 'area'
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#6366F1] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#1E293B]'
                    }`}
                >
                  <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kurva</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('bar')}
                  aria-pressed={chartMode === 'bar'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold transition-all cursor-pointer ${chartMode === 'bar'
                    ? 'bg-gradient-to-r from-[#6366F1] to-[#A855F7] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#1E293B]'
                    }`}
                >
                  <BarChart2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Batang</span>
                </button>
              </div>
              <span className="text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF]/90 border border-white/80 px-2.5 py-1 rounded-[8px]">
                6 Bulan Terakhir
              </span>
            </div>
          </div>
          <LineChartMockup data={trenPenyelesaian} loading={loading} mode={chartMode} />
        </section>

        {/* Right Summary & Recent Activity Card */}
        <section className="ui-clean-card ios-glass p-5 sm:p-6 flex flex-col justify-between gap-4" aria-labelledby="aktivitas-terkini-heading">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="aktivitas-terkini-heading" className="text-base sm:text-lg font-semibold text-[#1E293B] tracking-[-0.01em]">
                Aktivitas Belajar Terkini
              </h2>
            </div>

            {/* Compact Metric Boxes (Spec 5E) */}
            {loading ? (
              <div className="grid grid-cols-2 gap-3 animate-pulse" aria-busy="true">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="p-3.5 rounded-[16px] ui-glass-subcard space-y-2">
                    <div className="h-2.5 w-20 bg-slate-200/80 rounded" />
                    <div className="h-5 w-12 bg-slate-200/90 rounded" />
                    <div className="h-1 w-full bg-blue-100/75 rounded-full" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-[16px] ui-glass-subcard">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#475569]">
                    Rata-Rata Progres
                  </p>
                  <p className="text-lg font-bold text-[#1E293B] mt-1">
                    <AnimatedNumber value={stats.rataProgres} suffix="%" />
                  </p>
                  <div className="w-full h-1 bg-slate-200/80 rounded-full overflow-hidden mt-2" aria-hidden="true">
                    <div
                      className="h-1 bg-[#2563EB] rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(0, Number(stats.rataProgres) || 0))}%` }}
                    />
                  </div>
                </div>
                <div className="p-3.5 rounded-[16px] ui-glass-subcard">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#475569]">
                    Antrean Akses
                  </p>
                  <p className="text-lg font-bold text-[#1E293B] mt-1">
                    <AnimatedNumber value={stats.pendingRequests} />
                  </p>
                  <p className="text-[11px] text-[#475569] mt-1.5 truncate">
                    {stats.pendingRequests > 0 ? 'Perlu validasi' : 'Semua sudah ditinjau'}
                  </p>
                </div>
              </div>
            )}

            {/* Recent Activity List */}
            <div className="space-y-2 max-h-[215px] overflow-y-auto pr-1">
              {loading && activities.length === 0 ? (
                <div className="space-y-2" aria-busy="true" aria-label="Memuat aktivitas belajar peserta">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex gap-3 items-start p-2.5 rounded-[12px] ui-glass-subcard animate-pulse">
                      <div className="w-8 h-8 rounded-full bg-blue-100/80 shrink-0" />
                      <div className="flex-1 space-y-1.5 py-0.5">
                        <div className="h-3 bg-slate-200/85 rounded w-full" />
                        <div className="h-2.5 bg-slate-200/65 rounded w-20" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredActivities.length === 0 ? (
                <div className="py-8 px-4 text-center rounded-[12px] ui-glass-subcard">
                  <p className="text-xs font-semibold text-[#1E293B]">
                    {normalizedQuery ? 'Tidak ada aktivitas yang cocok' : 'Belum ada aktivitas peserta terkini'}
                  </p>
                  <p className="text-[11px] text-[#475569] mt-1">
                    {normalizedQuery
                      ? 'Ubah kata kunci pencarian di header untuk melihat aktivitas lain.'
                      : 'Aktivitas pendaftaran dan penyelesaian modul peserta akan tampil di sini.'}
                  </p>
                </div>
              ) : (
                filteredActivities.slice(0, 5).map((item, idx) => (
                  <div key={idx} className="flex gap-3 items-start p-2.5 rounded-[12px] ui-glass-subcard hover:bg-white/75 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-[#EFF6FF]/90 border border-white/80 text-[#1D4ED8] font-semibold text-xs flex items-center justify-center shrink-0">
                      {(item.name || 'P').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#475569] leading-snug">
                        <span className="font-semibold text-[#1E293B]">{item.name}</span> {item.action}
                      </p>
                      <p className="text-[11px] text-[#475569] mt-0.5 font-mono">{item.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate && onNavigate('laporan-progress')}
            className="w-full py-2 px-4 rounded-[12px] bg-white/65 hover:bg-white/90 border border-white/85 text-[#475569] hover:text-[#1D4ED8] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px]"
          >
            <span>Lihat Laporan Progres Lengkap</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </section>
      </div>

      {/* Pending Access Request Notification Banner */}
      {stats.pendingRequests > 0 && (
        <div className="ui-clean-card p-4 sm:p-5 bg-[#FFFBEB] border-amber-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[12px] bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1E293B]">
                Ada {stats.pendingRequests} Permintaan Akses Peserta Menunggu Persetujuan
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                Peserta memerlukan validasi akses Anda agar dapat mulai membuka modul kursus.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('persetujuan-akses');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold rounded-[12px] text-xs transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
          >
            Tinjau Permintaan
          </button>
        </div>
      )}

      {/* Section: Persetujuan Permintaan Akses Peserta */}
      <div id="persetujuan-akses">
        <DashboardRequestAksesCard
          onStatsUpdated={(newCounts) => {
            setStats(prev => ({
              ...prev,
              pendingRequests: newCounts?.menunggu ?? prev.pendingRequests
            }));
          }}
        />
      </div>

      {/* Table Section: Daftar Pembelajaran di Komunitas */}
      <section className="ui-clean-card overflow-hidden" aria-labelledby="daftar-pembelajaran-heading">
        <div className="p-5 sm:p-6 border-b border-white/75 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
          <div>
            <h2 id="daftar-pembelajaran-heading" className="text-base sm:text-lg font-semibold text-[#1E293B] tracking-[-0.01em]">
              Daftar Pembelajaran di Komunitas
            </h2>
            <p className="text-xs sm:text-[13px] text-[#475569] mt-0.5">
              Pembelajaran terbaru yang dikelola komunitas Anda
            </p>
          </div>
          {(normalizedQuery || courseStatusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setHeaderSearchQuery('');
                setCourseStatusFilter('all');
              }}
              className="text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF]/90 hover:bg-blue-100 px-3.5 py-2 rounded-[10px] transition-colors cursor-pointer self-start sm:self-auto min-h-[38px]"
            >
              Reset Filter ({filteredCourses.length} hasil)
            </button>
          )}
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Tabel Daftar Pembelajaran di Komunitas"
          className="overflow-x-auto"
        >
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-white/45 border-b border-white/75 text-[#475569] text-[11px] font-semibold uppercase tracking-[0.05em]">
                <th scope="col" className="px-6 py-3.5">Judul Pembelajaran</th>
                <th scope="col" className="px-6 py-3.5">Kategori</th>
                <th scope="col" className="px-6 py-3.5 text-center">Total Peserta</th>
                <th scope="col" className="px-6 py-3.5">Progres Rata-Rata</th>
                <th scope="col" className="px-6 py-3.5 text-center">Status</th>
                <th scope="col" className="px-6 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 text-[13px]">
              {loading ? (
                <GlassTableRowsSkeleton rows={4} cols={6} hasAvatar />
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <p className="text-sm font-semibold text-[#1E293B]">
                      {normalizedQuery || courseStatusFilter !== 'all'
                        ? 'Tidak ada pembelajaran yang cocok dengan filter.'
                        : 'Belum ada data pembelajaran di komunitas Anda.'}
                    </p>
                    <p className="text-xs text-[#475569] mt-1">
                      {normalizedQuery || courseStatusFilter !== 'all'
                        ? 'Coba reset filter pencarian atau pilih status lain.'
                        : 'Klik tombol "Kelola Semua Pelatihan" di bawah untuk membuat pelatihan pertama.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCourses.map((course) => {
                  const courseId = course.pembelajaran_id || course.id;
                  const status = course.status || 'draft';
                  const statusStyles = {
                    dipublikasikan: 'bg-[#DCFCE7] text-[#15803D]',
                    ditolak: 'bg-[#FEE2E2] text-[#B91C1C]',
                    menunggu_approval: 'bg-[#FEF3C7] text-[#B45309]',
                    draft: 'bg-white/75 text-[#475569] border border-white/90'
                  };
                  const statusClass = statusStyles[status] || statusStyles.draft;
                  const progressVal = Math.min(100, Math.max(0, parseFloat(course.rata_rata_progres || 0)));

                  return (
                    <tr key={courseId} className="hover:bg-white/60 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-[12px] bg-white/70 overflow-hidden shrink-0 border border-white/85">
                            <img
                              src={course.thumbnail_url || fallbackCourseImage}
                              alt={course.judul_pembelajaran || 'Thumbnail Kursus'}
                              width={48}
                              height={48}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = fallbackCourseImage;
                              }}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#1E293B] text-sm truncate max-w-xs">
                              {course.judul_pembelajaran}
                            </p>
                            <div className="flex gap-3 mt-1 text-xs text-[#475569] font-medium">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                                Min. {course.nilai_kelulusan || 70}%
                              </span>
                              <span className="flex items-center gap-1">
                                <BookOpen className="w-3.5 h-3.5 text-[#475569]" aria-hidden="true" />
                                {course.modules_count ?? course.modules ?? course.modul?.length ?? 0} Modul
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-[#475569] bg-white/70 border border-white/85 px-3 py-1 rounded-[8px]">
                          {course.kategori || '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-bold text-[#1E293B]">
                          {course.total_peserta || 0}
                        </span>
                        <span className="text-xs text-[#475569] ml-1">Peserta</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-28 bg-slate-200/80 rounded-full h-1 overflow-hidden">
                            <div
                              className="h-1 rounded-full bg-[#2563EB] transition-all duration-300"
                              style={{ width: `${progressVal}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-[#1D4ED8] font-mono">
                            {progressVal}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex px-3 py-1 rounded-[8px] text-xs font-medium ${statusClass}`}>
                          {({
                            dipublikasikan: 'Dipublikasikan',
                            menunggu_approval: 'Menunggu Persetujuan',
                            draft: 'Draf',
                            ditolak: 'Ditolak',
                          }[status] || status.replace('_', ' '))}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            localStorage.setItem('adminKomunitasCourseId', String(courseId));
                            if (onNavigate) onNavigate('detail-kursus');
                          }}
                          title="Kelola Kursus"
                          aria-label={`Kelola Kursus ${course.judul_pembelajaran || ''}`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#475569] hover:text-[#1D4ED8] rounded-[12px] bg-white/70 hover:bg-[#EFF6FF] border border-white/85 transition-colors cursor-pointer"
                        >
                          <Edit className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Full-Width Subtle Table Footer (Spec 5D) */}
        <div className="p-4 sm:px-6 border-t border-white/75 bg-white/40">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('pelatihan-saya')}
            className="w-full py-2.5 px-4 bg-white/70 hover:bg-white/95 border border-white/85 text-[#475569] hover:text-[#1D4ED8] font-semibold text-xs sm:text-[13px] rounded-[12px] transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Kelola Semua Pelatihan</span>
          </button>
        </div>
      </section>
    </AdminKomunitasShell>
  );
};

export default AdminKomunitasDashboard;
