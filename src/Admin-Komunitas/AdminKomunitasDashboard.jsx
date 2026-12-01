import { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
  Users, BookOpen, Award, TrendingUp, TrendingDown,
  FileText, RotateCcw, Edit, Clock,
  ArrowUpRight, AlertCircle, RefreshCw,
  Sparkles
} from 'lucide-react';

import AdminKomunitasSidebar from '../components/layout/AdminKomunitasSidebar';
import AdminKomunitasHeader from '../components/layout/AdminKomunitasHeader';
import DashboardRequestAksesCard from './DashboardRequestAksesCard';

const StatPill = ({ title, value, subtitle, icon: Icon, trend, trendValue, accentColor = 'teal' }) => {
  const accentStyles = {
    teal: {
      dot: 'bg-teal-400 shadow-[0_0_12px_rgba(45,212,191,0.8)]',
      iconBg: 'bg-teal-500/20 text-teal-300 border border-teal-400/30',
      glow: 'group-hover:border-teal-400/50'
    },
    indigo: {
      dot: 'bg-indigo-400 shadow-[0_0_12px_rgba(129,140,248,0.8)]',
      iconBg: 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30',
      glow: 'group-hover:border-indigo-400/50'
    },
    amber: {
      dot: 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)]',
      iconBg: 'bg-amber-500/20 text-amber-300 border border-amber-400/30',
      glow: 'group-hover:border-amber-400/50'
    },
    emerald: {
      dot: 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]',
      iconBg: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30',
      glow: 'group-hover:border-emerald-400/50'
    }
  };

  const currentAccent = accentStyles[accentColor] || accentStyles.teal;

  return (
    <div className={`group relative backdrop-blur-3xl bg-white/[0.08] hover:bg-white/[0.12] border border-white/20 border-t-white/35 ${currentAccent.glow} p-5 sm:p-6 rounded-3xl transition-all duration-300 shadow-[0_16px_40px_rgba(0,0,0,0.35)] hover:-translate-y-1 flex flex-col justify-between overflow-hidden`}>
      <div className="absolute -right-8 -top-8 w-28 h-28 bg-white/[0.06] rounded-full blur-xl group-hover:bg-white/[0.12] transition-all pointer-events-none" />

      <div className="flex items-center justify-between gap-3 mb-4">
        <span className="text-[11px] font-bold tracking-wider text-slate-300 uppercase">
          {title}
        </span>
        <div className={`p-2.5 rounded-2xl ${currentAccent.iconBg} border transition-transform duration-300 group-hover:scale-110 shadow-md`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-auto">
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {value}
          </h3>
          <span className={`w-2.5 h-2.5 rounded-full ${currentAccent.dot} shrink-0`} />
        </div>

        {trend ? (
          <div className="flex items-center gap-1.5 mt-2">
            {trend === 'up' ? (
              <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
            )}
            <span className={`text-xs font-semibold ${trend === 'up' ? 'text-teal-300' : 'text-rose-300'}`}>
              {trendValue}
            </span>
          </div>
        ) : (
          <p className="text-xs text-slate-300 mt-2 font-medium truncate">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

const LineChartMockup = ({ data = [] }) => {
  const chartData = (Array.isArray(data) && data.length >= 2) ? data : [
    { month: 'Mei', percent: 25 },
    { month: 'Jun', percent: 45 },
    { month: 'Jul', percent: 65 },
    { month: 'Agu', percent: 40 },
    { month: 'Sep', percent: 85 },
    { month: 'Okt', percent: 100 }
  ];

  const [hoveredPoint, setHoveredPoint] = useState(null);

  const getCurvePath = () => {
    const len = chartData.length;
    if (len === 0) return '';
    if (len === 1) {
      const y = 100 - Math.min(100, Math.max(0, Number(chartData[0].percent) || 0));
      return `M 0,${y} L 100,${y}`;
    }

    const points = chartData.map((d, i) => {
      const x = (i / (len - 1)) * 100;
      const y = 100 - Math.min(100, Math.max(0, Number(d.percent) || 0));
      return { x, y };
    });

    let path = `M ${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cp1X = prev.x + (curr.x - prev.x) / 3;
      const cp2X = prev.x + 2 * (curr.x - prev.x) / 3;
      path += ` C ${cp1X},${prev.y} ${cp2X},${curr.y} ${curr.x},${curr.y}`;
    }
    return path;
  };

  const getAreaPath = () => {
    const curve = getCurvePath();
    if (!curve) return '';
    return `${curve} L 100,100 L 0,100 Z`;
  };

  return (
    <div className="relative w-full h-64 mt-6 select-none">
      <div className="absolute inset-0 flex flex-col justify-between pt-2 pb-7 pointer-events-none">
        {[100, 75, 50, 25, 0].map((val, i) => (
          <div key={i} className="flex items-center w-full">
            <span className="text-[10px] text-slate-300 w-8 text-right pr-2 font-mono font-semibold">
              {val}%
            </span>
            <div className="flex-1 border-t border-white/10 border-dashed" />
          </div>
        ))}
      </div>

      <div className="absolute inset-0 left-8 bottom-7 right-2">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.45" />
              <stop offset="70%" stopColor="#14b8a6" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="chartStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path d={getAreaPath()} fill="url(#chartGradient)" />

          <path
            d={getCurvePath()}
            fill="none"
            stroke="url(#chartStroke)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            filter="url(#glow)"
          />
        </svg>

        {/* HTML Data Points (Zero Distortion, Stable Pulse Animation) */}
        {chartData.map((d, i) => {
          const len = chartData.length;
          const x = (i / Math.max(1, len - 1)) * 100;
          const y = 100 - Math.min(100, Math.max(0, Number(d.percent) || 0));
          const isHovered = hoveredPoint === i;

          return (
            <div
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 p-2 group"
              style={{ left: `${x}%`, top: `${y}%` }}
              onMouseEnter={() => setHoveredPoint(i)}
              onMouseLeave={() => setHoveredPoint(null)}
            >
              <div className="relative flex items-center justify-center">
                {isHovered && (
                  <span className="absolute w-6 h-6 rounded-full opacity-70 animate-ping pointer-events-none bg-teal-400/30 border border-teal-400/60" />
                )}
                <span
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-200 block shadow-md ${
                    isHovered
                      ? 'scale-125 bg-slate-900 border-teal-300 shadow-teal-400/60'
                      : 'bg-[#1a1d24] border-teal-400'
                  }`}
                />
              </div>
            </div>
          );
        })}

        {hoveredPoint !== null && chartData[hoveredPoint] && (
          <div
            className="absolute -top-7 -translate-x-1/2 pointer-events-none transition-all duration-150 z-20"
            style={{
              left: `${(hoveredPoint / Math.max(1, chartData.length - 1)) * 100}%`
            }}
          >
            <div className="backdrop-blur-2xl bg-slate-900/95 text-white text-[11px] font-bold px-3 py-1 rounded-xl border border-teal-400/40 shadow-xl whitespace-nowrap flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-teal-400" />
              <span>{chartData[hoveredPoint].month}: {chartData[hoveredPoint].percent}%</span>
            </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-8 right-2 flex justify-between">
        {chartData.map((d, idx) => (
          <span
            key={idx}
            className={`text-[11px] font-semibold text-center w-8 -ml-4 first:ml-0 last:-ml-8 transition-colors ${
              hoveredPoint === idx ? 'text-teal-300 font-bold' : 'text-slate-300'
            }`}
          >
            {d.month}
          </span>
        ))}
      </div>
    </div>
  );
};

const AdminKomunitasDashboard = ({ onNavigate, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [courses, setCourses] = useState([]);
  const [activities, setActivities] = useState([]);
  const [trenPenyelesaian, setTrenPenyelesaian] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1d24] via-[#14161c] to-[#101217] text-slate-100 flex font-sans relative overflow-x-hidden selection:bg-teal-500/30 selection:text-teal-200">
      {/* Brighter and Modern Ambient Glow Backdrops (Warm Charcoal & Ambient Lights) */}
      <div className="fixed -top-24 left-1/4 w-[42rem] h-[42rem] bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed top-1/4 -right-12 w-[32rem] h-[32rem] bg-gradient-to-bl from-amber-400/[0.12] via-orange-400/[0.06] to-transparent rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed -bottom-16 left-1/3 w-[36rem] h-[36rem] bg-teal-500/[0.14] rounded-full blur-[180px] pointer-events-none -z-10" />

      {/* Interactive Floating Dock Sidebar */}
      <AdminKomunitasSidebar
        activeMenu="admin-komunitas"
        onNavigate={onNavigate}
        onLogout={onLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />
      
      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen w-full overflow-hidden transition-all duration-300 ease-out ${
        isSidebarCollapsed ? 'lg:ml-28' : 'lg:ml-72'
      }`}>
        <AdminKomunitasHeader setIsOpen={setIsSidebarOpen} onNavigate={onNavigate} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto space-y-8">
          
          {/* Top Hero Glass Banner with Warm Ambient Lighting */}
          <div className="relative overflow-hidden rounded-3xl backdrop-blur-3xl bg-gradient-to-r from-white/[0.10] via-amber-500/[0.06] to-white/[0.04] border border-white/20 border-t-white/35 p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
            <div className="absolute -right-10 -top-10 w-72 h-72 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute right-10 bottom-0 opacity-15 pointer-events-none hidden md:block">
              <Sparkles className="w-48 h-48 text-white" />
            </div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-400/30 mb-3 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                  Buleleng ASN Corpu
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Dashboard Admin Komunitas
                </h1>
                <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed font-medium">
                  Pantau perkembangan pembelajaran, validasi akses peserta, dan analisis performa materi komunitas Anda secara real-time.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('pelatihan-saya')}
                  className="px-4 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs tracking-wide shadow-lg shadow-teal-600/30 hover:shadow-teal-500/40 transition-all flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Kelola Pelatihan</span>
                </button>
                <button
                  type="button"
                  onClick={() => loadData(true)}
                  disabled={loading}
                  className="p-2.5 rounded-2xl backdrop-blur-2xl bg-white/[0.10] hover:bg-white/[0.16] border border-white/20 text-slate-200 hover:text-white transition-all cursor-pointer disabled:opacity-50 shadow-md hover:scale-105 active:scale-95"
                  title="Segarkan Data"
                  aria-label="Segarkan Data"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-teal-300' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Error Banner if API Fails */}
          {error && (
            <div className="p-4 rounded-2xl backdrop-blur-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-between gap-3 text-rose-200 text-sm shadow-md">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
              <button
                type="button"
                onClick={() => loadData(true)}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                Coba Lagi
              </button>
            </div>
          )}
          
          {/* Stat Cards in Brighter Frosted Glass */}
          <section aria-label="Statistik Utama">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <StatPill 
                title="TOTAL PESERTA" 
                value={stats.totalPeserta} 
                subtitle="Terdaftar di komunitas"
                icon={Users}
                accentColor="teal"
              />
              <StatPill 
                title="PEMBELAJARAN AKTIF" 
                value={stats.aktif} 
                subtitle="Telah dipublikasikan"
                icon={FileText}
                accentColor="indigo"
              />
              <StatPill 
                title="RATA-RATA PROGRES" 
                value={`${stats.rataProgres}%`} 
                subtitle="Dari seluruh peserta"
                icon={RotateCcw}
                accentColor="amber"
              />
              <StatPill 
                title="SERTIFIKAT TERBIT" 
                value={stats.sertifikat} 
                subtitle="Telah diverifikasi"
                icon={Award}
                accentColor="emerald"
              />
            </div>
          </section>

          {/* Pending Access Request Notification Banner */}
          {stats.pendingRequests > 0 && (
            <div className="p-4 sm:p-5 backdrop-blur-3xl bg-amber-500/15 border border-amber-400/35 border-t-white/30 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-[0_20px_50px_rgba(245,158,11,0.2)] animate-in fade-in duration-300">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/25 border border-amber-400/40 text-amber-200 flex items-center justify-center shrink-0 shadow-inner">
                  <Clock className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-amber-100">
                    Ada {stats.pendingRequests} Permintaan Akses Peserta Menunggu Persetujuan
                  </h2>
                  <p className="text-xs text-amber-200/90 mt-0.5 font-medium">
                    Peserta memerlukan validasi akses Anda agar dapat segera mulai membuka modul kursus.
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
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-extrabold rounded-2xl text-xs transition-all shadow-md shadow-amber-500/30 whitespace-nowrap cursor-pointer flex items-center gap-1.5 hover:scale-105 active:scale-95"
              >
                <span>Tinjau Permintaan</span>
                <span className="text-sm font-extrabold leading-none">↓</span>
              </button>
            </div>
          )}

          {/* Analytics & Activity Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart Section */}
            <div className="backdrop-blur-3xl bg-white/[0.08] border border-white/20 border-t-white/35 rounded-3xl p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.35)] lg:col-span-2 flex flex-col justify-between">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <span>Tren Penyelesaian Modul</span>
                    <span className="w-2 h-2 rounded-full bg-teal-400" />
                  </h2>
                  <p className="text-xs text-slate-300 mt-0.5 font-medium">Rasio tuntas pembelajaran peserta</p>
                </div>
                <span className="text-xs font-semibold text-teal-300 bg-teal-500/15 px-3 py-1 rounded-full border border-teal-400/30">
                  6 Bulan Terakhir
                </span>
              </div>
              <LineChartMockup data={trenPenyelesaian} />
            </div>

            {/* Recent Activity Section */}
            <div className="backdrop-blur-3xl bg-white/[0.08] border border-white/20 border-t-white/35 rounded-3xl p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.35)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-base sm:text-lg font-bold text-white">
                    Aktivitas Belajar Terkini
                  </h2>
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-500" />
                  </span>
                </div>

                <div className="space-y-3.5">
                  {activities.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs italic font-medium">
                      Belum ada aktivitas peserta terkini.
                    </div>
                  ) : (
                    activities.slice(0, 5).map((item, idx) => (
                      <div key={idx} className="flex gap-3.5 items-start p-3 rounded-2xl backdrop-blur-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-all">
                        <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/30 text-teal-300 font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                          {(item.name || 'P').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-slate-200 leading-snug">
                            <span className="font-bold text-white">{item.name}</span> {item.action}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1 font-mono">{item.time}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button 
                type="button"
                onClick={() => onNavigate && onNavigate('laporan-progress')}
                className="mt-6 py-2.5 px-4 rounded-2xl backdrop-blur-2xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/30 text-teal-300 font-bold text-xs transition-all w-full text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98] group"
              >
                <span>Lihat Laporan Progress Lengkap</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>

          {/* Section: Persetujuan Permintaan Akses Peserta (Request Akses) */}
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

          {/* Table Section: Daftar Pembelajaran */}
          <div className="backdrop-blur-3xl bg-white/[0.08] border border-white/20 border-t-white/35 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.35)] mb-8">
            <div className="p-5 sm:p-7 border-b border-white/15 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Daftar Pembelajaran di Komunitas
                </h2>
                <p className="text-xs text-slate-300 mt-0.5 font-medium">
                  5 Pembelajaran terbaru yang dikelola oleh komunitas Anda
                </p>
              </div>
              <button 
                type="button"
                onClick={() => onNavigate && onNavigate('pelatihan-saya')}
                className="flex items-center justify-center gap-2 text-xs text-teal-300 font-bold border border-teal-400/30 bg-teal-500/15 px-4 py-2.5 rounded-2xl hover:bg-teal-500/25 w-full sm:w-auto transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
              >
                <BookOpen className="w-4 h-4" />
                <span>Kelola Semua Pelatihan</span>
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-white/[0.04] border-b border-white/10 text-slate-300 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Judul Pembelajaran</th>
                    <th className="px-6 py-4">Kategori</th>
                    <th className="px-6 py-4 text-center">Total Peserta</th>
                    <th className="px-6 py-4">Progres Rata-Rata</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-slate-300">
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin text-teal-400" />
                          <span>Memuat data pembelajaran...</span>
                        </div>
                      </td>
                    </tr>
                  ) : courses.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-slate-300 font-medium">
                        Belum ada data pembelajaran di komunitas Anda.
                      </td>
                    </tr>
                  ) : (
                    courses.map((course) => {
                      const courseId = course.pembelajaran_id || course.id;
                      const status = course.status || 'draft';
                      const statusStyles = {
                        dipublikasikan: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35',
                        ditolak: 'bg-rose-500/20 text-rose-300 border-rose-400/35',
                        menunggu_approval: 'bg-amber-500/20 text-amber-300 border-amber-400/35',
                        draft: 'bg-slate-500/20 text-slate-300 border-slate-400/35'
                      };
                      const statusClass = statusStyles[status] || statusStyles.draft;
                      const progressVal = Math.min(100, Math.max(0, parseFloat(course.rata_rata_progres || 0)));

                      return (
                        <tr key={courseId} className="hover:bg-white/[0.04] transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3.5">
                              <div className="w-12 h-12 rounded-2xl bg-slate-800/90 overflow-hidden shrink-0 border border-white/20 shadow-md">
                                <img 
                                  src={course.thumbnail_url || fallbackCourseImage} 
                                  alt={course.judul_pembelajaran || 'Thumbnail Kursus'} 
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = fallbackCourseImage;
                                  }}
                                  className="w-full h-full object-cover" 
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-white text-sm truncate max-w-xs">
                                  {course.judul_pembelajaran}
                                </p>
                                <div className="flex gap-3 mt-1 text-xs text-slate-300 font-medium">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-teal-400" />
                                    Min. {course.nilai_kelulusan || 70}%
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <BookOpen className="w-3 h-3 text-indigo-400" />
                                    {course.modules_count ?? course.modules ?? course.modul?.length ?? 0} Modul
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-semibold text-slate-200 bg-white/[0.08] px-3 py-1 rounded-xl border border-white/15">
                              {course.kategori || '-'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="font-extrabold text-white">
                              {course.total_peserta || 0}
                            </span>
                            <span className="text-xs text-slate-300 ml-1">Peserta</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-28 bg-white/15 rounded-full h-2.5 overflow-hidden">
                                <div 
                                  className="h-2.5 rounded-full bg-gradient-to-r from-teal-400 to-cyan-300 transition-all duration-500 shadow-sm" 
                                  style={{ width: `${progressVal}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold text-teal-300 font-mono">
                                {progressVal}%
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold uppercase border ${statusClass}`}>
                              {status.replace('_', ' ')}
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
                              className="text-slate-200 hover:text-teal-300 p-2.5 rounded-2xl backdrop-blur-2xl bg-white/[0.06] hover:bg-teal-500/25 border border-white/20 hover:border-teal-400/40 transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AdminKomunitasDashboard;
