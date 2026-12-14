import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import AdminLoadingSkeleton from '../components/AdminLoadingSkeleton';
import AdminBkpsdmProfile from '../components/AdminBkpsdmProfile';
import AdminBkpsdmBackground from './components/AdminBkpsdmBackground';
import AdminBkpsdmThemeToggle from './components/AdminBkpsdmThemeToggle';
import { useAdminBkpsdmTheme } from './utils/adminBkpsdmTheme';
import logoBuleleng from '../assets/logo-removebg-preview 1.png';
import asnCorpuLogo from '../assets/ASN-CORPU.png';
import { logout } from '../utils/auth';
import { getCachedAdminData, setCachedAdminData } from './utils/adminPageCache';
import {
  Users, BookOpen, MessageSquare, Award, CheckCircle,
  TrendingUp, TrendingDown, ArrowRight, LayoutDashboard,
  ShieldCheck, BarChart3, HelpCircle, LogOut, Search, Clock,
  Menu, X, Layers, RefreshCw, ChevronLeft, ChevronRight
} from 'lucide-react';

const AdminSidebar = ({
  activeMenu = 'admin',
  onNavigate,
  onLogout,
  isOpen,
  setIsOpen,
  isCollapsed,
  setIsCollapsed
}) => {
  const menuItems = [
    { id: 'admin', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'user-management', label: 'Manajemen Pengguna', icon: Users },
    { id: 'community-management', label: 'Manajemen Komunitas', icon: Users },
    { id: 'category-management', label: 'Kategori Kursus', icon: Layers },
    { id: 'course-validation', label: 'Validasi Kursus', icon: ShieldCheck },
    { id: 'monitoring-reports', label: 'Monitoring & Laporan', icon: BarChart3 },
    { id: 'faq-management', label: 'Kelola FAQ', icon: HelpCircle },
  ];

  const handleClose = () => {
    if (typeof setIsOpen === 'function') {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-40 lg:hidden"
          onClick={handleClose}
        />
      )}

      {/* Floating Glass Dock Sidebar */}
      <aside
        className={`fixed left-0 top-0 lg:my-3 lg:ml-4 z-50 h-screen lg:h-[calc(100vh-1.5rem)] flex flex-col transition-all duration-300 ease-out backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/75 border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] ${isOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 ${isCollapsed ? 'w-64 lg:w-20 rounded-r-3xl lg:rounded-3xl' : 'w-64 rounded-r-3xl lg:rounded-3xl'
          }`}
      >
        {/* Desktop Collapse / Expand Toggle Button in vertical center of sidebar */}
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full backdrop-blur-xl bg-slate-900/80 border border-white/30 text-white hover:bg-slate-800 hover:border-teal-400/50 hover:text-teal-300 items-center justify-center shadow-2xl transition-all duration-200 hover:scale-115 cursor-pointer z-30"
          title={isCollapsed ? "Buka Sidebar" : "Ciutkan Sidebar"}
          aria-label={isCollapsed ? "Buka Sidebar" : "Ciutkan Sidebar"}
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Header / Profile & Collapse Toggle */}
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between gap-2 relative">
          <div className={`flex-1 min-w-0 ${isCollapsed ? 'lg:hidden' : 'block'}`}>
            <AdminBkpsdmProfile onNavigate={onNavigate} variant="sidebar" />
          </div>

          {/* Mini Logo Icon when collapsed on desktop */}
          {isCollapsed && (
            <div className="hidden lg:flex w-11 h-11 mx-auto rounded-2xl bg-teal-500/15 border border-teal-500/30 items-center justify-center text-teal-300 shadow-md">
              <LayoutDashboard className="w-5 h-5" />
            </div>
          )}

          {/* Mobile close button */}
          <button
            type="button"
            onClick={handleClose}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav
          className={`flex-1 py-4 px-3 space-y-2 scrollbar-none transition-all duration-200 ${isCollapsed ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden'
            }`}
          aria-label="Navigasi Menu Admin BKPSDM"
        >
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <div key={item.id} className="relative group">
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigate) onNavigate(item.id);
                    if (window.innerWidth < 1024) handleClose();
                  }}
                  className={`w-full flex items-center rounded-2xl text-xs font-semibold font-urbanist transition-all duration-200 cursor-pointer ${isCollapsed
                    ? 'justify-center p-3 hover:scale-105 active:scale-95'
                    : 'gap-3 px-3.5 py-3 hover:translate-x-1.5'
                    } ${isActive
                      ? 'bg-gradient-to-r from-teal-500/30 to-teal-500/15 text-white border border-teal-400/50 shadow-lg shadow-teal-500/25'
                      : 'text-slate-200 hover:text-white hover:bg-white/[0.14] hover:border-white/20 border border-transparent'
                    }`}
                  aria-label={item.label}
                >
                  <div
                    className={`p-1.5 rounded-xl transition-all duration-200 ${isActive
                      ? 'bg-teal-500/20 text-teal-300 group-hover:scale-110 group-hover:bg-teal-500/30 group-hover:shadow-[0_0_12px_rgba(45,212,191,0.4)]'
                      : 'text-slate-400 group-hover:text-teal-300 group-hover:bg-white/[0.1] group-hover:scale-115 group-hover:shadow-[0_0_12px_rgba(45,212,191,0.25)]'
                      }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:rotate-[6deg]" />
                  </div>

                  {/* Text Label (shown when not collapsed) */}
                  <span
                    className={`text-left truncate leading-tight tracking-wide transition-all duration-200 group-hover:translate-x-0.5 ${isCollapsed ? 'lg:hidden' : 'block'
                      }`}
                  >
                    {item.label}
                  </span>

                  {/* Active Indicator dot */}
                  {isActive && (
                    <span
                      className={`ml-auto w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.9)] ${isCollapsed ? 'hidden' : 'block'
                        }`}
                    />
                  )}

                  {/* Hover indicator arrow for inactive item when expanded */}
                  {!isCollapsed && !isActive && (
                    <ChevronRight className="w-3.5 h-3.5 ml-auto text-teal-400/80 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                  )}
                </button>

                {/* Floating Interactive Tooltip & Page Name in Collapsed Mode */}
                {isCollapsed && (
                  <div className="hidden lg:flex absolute left-full ml-3.5 top-1/2 -translate-y-1/2 items-center pointer-events-none z-[70] opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-200 ease-out">
                    {/* Pointer Arrow facing left */}
                    <div className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-slate-900/95 drop-shadow-md -mr-[1px] z-10" />

                    {/* Tooltip Card */}
                    <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl backdrop-blur-2xl bg-slate-900/95 border border-teal-500/40 text-white text-xs font-semibold font-urbanist whitespace-nowrap shadow-[0_10px_30px_rgba(0,0,0,0.55),0_0_15px_rgba(45,212,191,0.15)]">
                      <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,1)]' : 'bg-slate-400'}`} />
                      <span className="tracking-wide text-slate-100">{item.label}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-white/[0.08] space-y-1.5 mt-auto">
          <div className="relative group">
            <button
              type="button"
              onClick={() => {
                if (typeof onLogout === 'function') {
                  onLogout();
                } else {
                  logout(() => {
                    if (typeof onNavigate === 'function') {
                      onNavigate('portal');
                    } else {
                      window.location.assign('/');
                    }
                  });
                }
              }}
              className={`w-full flex items-center rounded-2xl text-xs font-semibold font-urbanist text-slate-200 hover:text-rose-200 hover:bg-rose-500/20 border border-transparent hover:border-rose-400/40 transition-all duration-200 cursor-pointer ${isCollapsed ? 'justify-center p-3 hover:scale-105 active:scale-95' : 'gap-3 px-3.5 py-2.5 hover:translate-x-1'
                }`}
              title="Keluar"
              aria-label="Keluar"
            >
              <div className="p-1.5 rounded-xl transition-all duration-200 group-hover:scale-115 group-hover:text-rose-300 group-hover:bg-rose-500/20">
                <LogOut className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
              </div>
              <span className={isCollapsed ? 'lg:hidden' : 'block'}>Keluar</span>
            </button>

            {/* Floating Interactive Tooltip in Collapsed Mode for Logout */}
            {isCollapsed && (
              <div className="hidden lg:flex absolute left-full ml-3.5 top-1/2 -translate-y-1/2 items-center pointer-events-none z-[70] opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-200 ease-out">
                <div className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-slate-900/95 drop-shadow-md -mr-[1px] z-10" />
                <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl backdrop-blur-2xl bg-slate-900/95 border border-rose-500/40 text-rose-300 text-xs font-semibold font-urbanist whitespace-nowrap shadow-[0_10px_30px_rgba(0,0,0,0.55),0_0_15px_rgba(244,63,94,0.15)]">
                  <span className="w-2 h-2 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,1)]" />
                  <span className="tracking-wide">Keluar Platform</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

const AdminHeader = ({ setIsOpen, onNavigate }) => {
  return (
    <header className="backdrop-blur-[16px] bg-slate-900/65 border-b border-white/[0.08] min-h-16 py-2 sm:py-0 sm:h-16 flex items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 sticky top-0 z-30 transition-all shadow-sm">
      <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => typeof setIsOpen === 'function' && setIsOpen(true)}
          className="min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 inline-flex items-center justify-center -ml-2 text-slate-300 hover:text-white hover:bg-white/[0.1] rounded-2xl lg:hidden transition-colors cursor-pointer shrink-0"
          aria-label="Buka Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 sm:order-2">
            <img src={logoBuleleng} alt="Logo Pemkab Buleleng" className="w-4 h-4 sm:w-7 sm:h-7 object-contain drop-shadow" />
            <img src={asnCorpuLogo} alt="Logo ASN CORPU" className="w-4 h-4 sm:w-7 sm:h-7 object-contain drop-shadow" />
          </div>
          <h1 className="text-[13px] sm:text-sm md:text-base font-bold text-white tracking-wide sm:tracking-wider font-stretch-pro leading-tight sm:order-1">
            Dashboard Admin BKPSDM
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <AdminBkpsdmThemeToggle />
        <AdminBkpsdmProfile onNavigate={onNavigate} variant="header" />
      </div>
    </header>
  );
};

const AnimatedCounter = ({ end, duration = 600, delay = 0, suffix = '', prefix = '' }) => {
  const [count, setCount] = useState(0);
  const target = Number(end) || 0;
  const prevCountRef = useRef(0);

  useEffect(() => {
    let startTime = null;
    let animationFrameId = null;
    let timeoutId = null;
    const startVal = prevCountRef.current;
    const diff = target - startVal;

    const startAnimation = () => {
      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);

        // easeOutCubic: 1 - (1 - progress)^3
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.round(startVal + easeProgress * diff);

        setCount(currentVal);
        prevCountRef.current = currentVal;

        if (progress < 1) {
          animationFrameId = requestAnimationFrame(step);
        }
      };
      animationFrameId = requestAnimationFrame(step);
    };

    if (delay > 0) {
      timeoutId = setTimeout(startAnimation, delay);
    } else {
      startAnimation();
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [target, duration, delay]);

  return (
    <span>
      {prefix}
      {count.toLocaleString('id-ID')}
      {suffix}
    </span>
  );
};

const StatCard = ({ title, value, subtitle, icon: Icon, trend, trendValue, accentColor = 'teal', delay = 0, isEntered = false }) => {
  const accentStyles = {
    teal: 'bg-teal-500/20 text-teal-300 border-teal-400/30 group-hover:border-teal-400/60',
    indigo: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30 group-hover:border-indigo-400/60',
    amber: 'bg-amber-500/20 text-amber-300 border-amber-400/30 group-hover:border-amber-400/60',
    emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30 group-hover:border-emerald-400/60'
  };

  const styleClass = accentStyles[accentColor] || accentStyles.teal;
  const numValue = typeof value === 'number' ? value : Number(String(value).replace(/[^0-9]/g, '')) || 0;

  return (
    <div
      style={{ '--enter-delay': `${delay}ms` }}
      className="admin-motion-enter group relative backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/75 border border-white/[0.08] p-4 sm:p-5 rounded-2xl sm:rounded-3xl transition-all duration-300 shadow-[0_16px_40px_rgba(0,0,0,0.4)] hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
    >
      {/* Soft glass reflection shine on hover */}
      <div className="absolute -right-8 -top-8 w-28 h-28 bg-white/[0.04] rounded-full blur-xl group-hover:bg-white/[0.08] transition-all pointer-events-none" />

      <div className="flex justify-between items-start mb-2.5">
        <h3 className="text-slate-300 text-[11px] font-bold uppercase tracking-wider font-urbanist">{title}</h3>
        <div className={`p-2 rounded-xl ${styleClass.split(' ').slice(0, 2).join(' ')} border border-white/[0.08] transition-transform duration-300 group-hover:scale-110 shadow-md`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
      </div>
      <div className="mt-auto">
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl sm:text-[28px] font-extrabold text-white tracking-tight leading-none font-urbanist">
            {isEntered ? <AnimatedCounter end={numValue} delay={delay + 40} duration={600} /> : numValue}
          </h2>
          <span className="w-2 h-2 rounded-full bg-teal-400 shadow-[0_0_12px_rgba(45,212,191,0.8)] animate-pulse" />
        </div>
        {trend ? (
          <div className="flex items-center gap-1.5 mt-2">
            {trend === 'up' ? <TrendingUp className="w-3 h-3 text-teal-400" /> : <TrendingDown className="w-3 h-3 text-rose-400" />}
            <span className={`text-[11px] font-semibold font-sk-modernist ${trend === 'up' ? 'text-teal-300' : 'text-rose-300'}`}>
              {trendValue}
            </span>
          </div>
        ) : (
          <p className="text-[11px] text-slate-300 mt-2 truncate font-normal font-sk-modernist">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

const DynamicChart = ({ data, isEntered = false }) => {
  const { isLight } = useAdminBkpsdmTheme();
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [lineDrawn, setLineDrawn] = useState(false);

  useEffect(() => {
    if (isEntered) {
      const timer = setTimeout(() => {
        setLineDrawn(true);
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [isEntered]);

  if (!data || data.length === 0) {
    return (
      <div className="h-56 sm:h-64 flex items-center justify-center text-slate-400 text-xs italic font-normal">
        Belum ada sertifikat yang diterbitkan dalam 6 bulan terakhir.
      </div>
    );
  }

  // Ensure items have proper structure
  const chartData = data.map(d => ({
    month: d.bulan || '',
    count: Number(d.jumlah) || 0
  }));

  const maxVal = Math.max(...chartData.map(d => d.count), 10);
  const peakIndex = chartData.reduce((maxIdx, d, idx, arr) => d.count > arr[maxIdx].count ? idx : maxIdx, 0);

  // Calculate points with clean padding inside 100x100 coordinate space
  const len = chartData.length;
  const points = chartData.map((d, i) => {
    const x = len > 1 ? (i / (len - 1)) * 100 : 50;
    const y = 86 - (d.count / maxVal) * 72;
    return { x, y, count: d.count, month: d.month };
  });

  const getCurvePath = () => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M 0,${points[0].y} L 100,${points[0].y}`;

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
    const lastX = points[points.length - 1].x;
    const firstX = points[0].x;
    return `${curve} L ${lastX},100 L ${firstX},100 Z`;
  };

  return (
    <div className="relative w-full h-44 sm:h-52 mt-3 select-none">
      {/* Y-Axis dashed guidelines & numbers */}
      <div className="absolute inset-0 flex flex-col justify-between pt-2 pb-7 pointer-events-none">
        {[maxVal, maxVal * 0.75, maxVal * 0.5, maxVal * 0.25, 0].map((val, i) => (
          <div key={i} className="flex items-center w-full">
            <span className="text-[10px] text-slate-400 w-8 sm:w-10 text-right pr-2 font-urbanist font-medium">
              {Math.round(val).toLocaleString()}
            </span>
            <div className={`flex-1 border-t border-dashed ${isLight ? 'border-slate-300/60' : 'border-white/10'}`} />
          </div>
        ))}
      </div>

      {/* SVG Canvas for Curve & Glowing Area */}
      <div className="absolute inset-0 left-8 sm:left-10 bottom-7 right-2">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="bkpsdmChartAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isLight ? '#2563EB' : '#14b8a6'} stopOpacity={isLight ? '0.20' : '0.4'} />
              <stop offset="60%" stopColor={isLight ? '#6366F1' : '#06b6d4'} stopOpacity={isLight ? '0.08' : '0.12'} />
              <stop offset="100%" stopColor={isLight ? '#A855F7' : '#06b6d4'} stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="bkpsdmChartStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={isLight ? '#2563EB' : '#2dd4bf'} />
              <stop offset="50%" stopColor={isLight ? '#6366F1' : '#38bdf8'} />
              <stop offset="100%" stopColor={isLight ? '#A855F7' : '#f59e0b'} />
            </linearGradient>
            <filter id="bkpsdmChartGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Area fill with smooth fade-in */}
          <path
            d={getAreaPath()}
            fill="url(#bkpsdmChartAreaGradient)"
            className={`transition-opacity duration-1000 ease-out ${lineDrawn ? 'opacity-100' : 'opacity-0'}`}
            style={{ transitionDelay: '350ms' }}
          />

          {/* Glowing Stroke Curve with smooth draw-in animation */}
          <path
            d={getCurvePath()}
            fill="none"
            stroke="url(#bkpsdmChartStroke)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            filter={isLight ? undefined : 'url(#bkpsdmChartGlow)'}
            strokeDasharray="1000"
            strokeDashoffset={lineDrawn ? "0" : "1000"}
            style={{
              transition: 'stroke-dashoffset 1.6s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          />
        </svg>

        {/* HTML Data Points (Popping into view sequentially) */}
        {points.map((pt, i) => {
          const isHovered = hoveredPoint === i;
          const isPeak = i === peakIndex && pt.count > 0;

          return (
            <div
              key={i}
              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 p-2 group transition-all duration-500 ease-out ${lineDrawn ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
                }`}
              style={{
                left: `${pt.x}%`,
                top: `${pt.y}%`,
                transitionDelay: `${400 + i * 140}ms`
              }}
              onMouseEnter={() => setHoveredPoint(i)}
              onMouseLeave={() => setHoveredPoint(null)}
            >
              <div className="relative flex items-center justify-center">
                {/* Glowing Ping Ring for Peak or Hovered Point */}
                {(isHovered || isPeak) && (
                  <span
                    className={`absolute w-6 h-6 rounded-full opacity-70 animate-ping pointer-events-none ${isLight
                      ? (isPeak && !isHovered ? 'bg-amber-500/20 border border-amber-500/45' : 'bg-blue-500/20 border border-blue-500/50')
                      : (isPeak && !isHovered ? 'bg-amber-400/30 border border-amber-400/60' : 'bg-teal-400/30 border border-teal-400/60')
                      }`}
                  />
                )}
                {/* Circular Core Node */}
                <span
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-200 block shadow-md ${isLight
                    ? (isHovered
                      ? 'scale-125 bg-white border-[#1D4ED8] shadow-blue-500/30'
                      : (isPeak ? 'bg-white border-[#B45309]' : 'bg-white border-[#1D4ED8]'))
                    : (isHovered
                      ? 'scale-125 bg-slate-900 border-teal-300 shadow-teal-400/60'
                      : (isPeak ? 'bg-slate-900 border-amber-400' : 'bg-[#1a1d24] border-teal-400'))
                    }`}
                />
              </div>
            </div>
          );
        })}

        {/* Floating Tooltip */}
        {hoveredPoint !== null && points[hoveredPoint] && (
          <div
            className="absolute -top-8 -translate-x-1/2 pointer-events-none transition-all duration-150 z-20"
            style={{
              left: `${points[hoveredPoint].x}%`
            }}
          >
            <div className={`admin-chart-tooltip text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-xl whitespace-nowrap flex items-center gap-1.5 ${isLight
              ? 'backdrop-blur-md bg-[#1E293B]/95 text-white border border-slate-700/60'
              : 'backdrop-blur-2xl bg-slate-900/95 text-white border border-teal-400/40'
              }`}>
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              <span>{points[hoveredPoint].month}: {points[hoveredPoint].count.toLocaleString()} Sertifikat</span>
            </div>
          </div>
        )}
      </div>

      {/* X-Axis Labels with smooth appearance */}
      <div className="absolute bottom-0 left-8 sm:left-10 right-2 flex justify-between">
        {chartData.map((d, idx) => {
          const isHovered = hoveredPoint === idx;
          const isPeak = idx === peakIndex && d.count > 0;
          return (
            <span
              key={idx}
              className={`text-[11px] text-center w-8 -ml-4 first:ml-0 last:-ml-8 transition-all duration-500 cursor-pointer font-urbanist ${lineDrawn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                } ${isLight
                  ? (isHovered
                    ? 'text-[#1D4ED8] font-bold'
                    : (isPeak ? 'text-[#B45309] font-semibold' : 'text-[#475569] font-medium'))
                  : (isHovered
                    ? 'text-teal-300 font-bold'
                    : (isPeak ? 'text-amber-300 font-semibold' : 'text-slate-400 font-medium'))
                }`}
              style={{ transitionDelay: `${300 + idx * 80}ms` }}
              onMouseEnter={() => setHoveredPoint(idx)}
              onMouseLeave={() => setHoveredPoint(null)}
            >
              {d.month}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const AdminDashboard = ({ onNavigate, onLogout }) => {
  const { theme } = useAdminBkpsdmTheme();
  const [cachedDashboard] = useState(() => getCachedAdminData('admin-dashboard'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [stats, setStats] = useState(cachedDashboard?.stats ?? null);
  const [trendData, setTrendData] = useState(cachedDashboard?.trendData ?? []);
  const [recentCourses, setRecentCourses] = useState(cachedDashboard?.recentCourses ?? []);
  const [pendingCoursesCount, setPendingCoursesCount] = useState(cachedDashboard?.pendingCoursesCount ?? 0);
  const [communities, setCommunities] = useState(cachedDashboard?.communities ?? []);
  const [loading, setLoading] = useState(!cachedDashboard);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchDashboard = async (isManual = false) => {
    try {
      if (isManual) setIsRefreshing(true);
      const [dashboardRes, approvalRes, komunitasRes] = await Promise.all([
        api.get('/admin-bkpsdm/dashboard'),
        api.get('/admin-bkpsdm/approval'),
        api.get('/admin-bkpsdm/komunitas')
      ]);

      const approvalList = approvalRes.data?.data || [];
      const nextStats = dashboardRes.data?.data?.statistik || {};
      const nextTrendData = dashboardRes.data?.data?.trend_sertifikat || [];
      const nextPendingCount = approvalList.length;
      const nextRecentCourses = approvalList.slice(0, 5);
      const nextCommunities = (komunitasRes.data?.data || []).slice(0, 3);

      setStats(nextStats);
      setTrendData(nextTrendData);
      setPendingCoursesCount(nextPendingCount);
      setRecentCourses(nextRecentCourses);
      setCommunities(nextCommunities);
      setCachedAdminData('admin-dashboard', {
        stats: nextStats,
        trendData: nextTrendData,
        pendingCoursesCount: nextPendingCount,
        recentCourses: nextRecentCourses,
        communities: nextCommunities,
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
      if (isManual) setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard(false);

    const interval = setInterval(() => {
      fetchDashboard(false);
    }, 15000);

    const handleFocus = () => {
      fetchDashboard(false);
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      const raf = requestAnimationFrame(() => {
        setHasEntered(true);
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [loading]);

  if (loading) return <AdminLoadingSkeleton />;

  return (
    <div
      data-admin-theme={theme}
      className="min-h-screen text-slate-100 flex font-sk-modernist admin-dashboard-container relative overflow-x-hidden selection:bg-teal-500/30 selection:text-teal-200"
    >
      <AdminBkpsdmBackground />

      {/* Interactive Floating Dock Sidebar */}
      <AdminSidebar
        activeMenu="admin"
        onNavigate={onNavigate}
        onLogout={onLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Content Area: dynamically adjusts margin to match dock width */}
      <div className={`relative z-10 flex-1 flex flex-col min-h-screen w-full overflow-hidden transition-all duration-300 ease-out ${isSidebarCollapsed ? 'lg:ml-28' : 'lg:ml-72'
        }`}>
        <AdminHeader setIsOpen={setIsSidebarOpen} onNavigate={onNavigate} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6 w-full max-w-7xl mx-auto space-y-4 sm:space-y-5">

          {/* Subheader & Search Bar Row diposisi banner nama halaman yang sekarang */}
          <div style={{ '--enter-delay': '0ms' }} className="admin-motion-enter relative overflow-hidden rounded-2xl sm:rounded-3xl backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] px-4 py-3 sm:px-6 sm:py-3.5 shadow-[0_16px_36px_rgba(0,0,0,0.4)]">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-slate-200 font-normal leading-relaxed">
                  Ringkasan peserta, komunitas belajar, tren penerbitan sertifikat, dan antrean validasi kursus ASN Corporate University.
                </p>
              </div>

              {/* Kolom Pencarian diposisikan pada pojok kanan di posisi nama halaman yang sekarang */}
              <div className="flex items-center gap-2.5 shrink-0 self-stretch sm:self-auto justify-end">
                <div className="relative w-full sm:w-64 md:w-80">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-300" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2 backdrop-blur-[16px] bg-slate-950/55 hover:bg-slate-950/70 focus:bg-slate-950/85 border border-white/[0.08] rounded-full text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 transition-all shadow-inner"
                    placeholder="Cari data, pegawai, atau kursus..."
                  />
                </div>

                <button
                  type="button"
                  onClick={() => fetchDashboard(true)}
                  disabled={isRefreshing}
                  className="px-3.5 py-2 rounded-xl sm:rounded-2xl backdrop-blur-[16px] bg-slate-950/55 hover:bg-slate-900/80 border border-white/[0.08] text-white font-semibold text-xs tracking-wide transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 shadow-md hover:scale-105 active:scale-95 shrink-0"
                  title="Segarkan Data"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-teal-300' : ''}`} />
                  <span className="hidden sm:inline">Segarkan</span>
                </button>
              </div>
            </div>
          </div>

          {/* Stat Cards in Brighter Frosted Glass */}
          <section aria-label="Statistik Dashboard">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 lg:gap-5">
              <StatCard
                title="Total Peserta"
                value={stats?.total_peserta || 0}
                subtitle="Peserta terdaftar"
                icon={Users}
                accentColor="teal"
                delay={35}
                isEntered={hasEntered}
              />
              <StatCard
                title="Pengguna Aktif"
                value={stats?.user_aktif || 0}
                subtitle="Baru saja masuk"
                icon={BookOpen}
                accentColor="indigo"
                delay={70}
                isEntered={hasEntered}
              />
              <StatCard
                title="Total Komunitas"
                value={stats?.total_komunitas || 0}
                subtitle="Komunitas belajar terdaftar"
                icon={MessageSquare}
                accentColor="amber"
                delay={105}
                isEntered={hasEntered}
              />
              <StatCard
                title="Sertifikat Diterbitkan"
                value={stats?.sertifikat_terverifikasi || 0}
                subtitle="Penyelesaian terverifikasi"
                icon={Award}
                accentColor="emerald"
                delay={140}
                isEntered={hasEntered}
              />
            </div>
          </section>

          {/* Charts & Community Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
            {/* Certificate Trend Chart */}
            <div
              style={{ '--enter-delay': '140ms' }}
              className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-2xl sm:rounded-3xl p-4 sm:p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] lg:col-span-2 flex flex-col justify-between min-w-0"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-1 sm:mb-2 gap-3 sm:gap-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white tracking-tight font-urbanist flex items-center gap-2">
                    <span>Tren Penerbitan Sertifikat</span>
                    <span className="w-2 h-2 rounded-full bg-teal-400" />
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 font-normal">Jumlah sertifikat ASN yang berhasil diterbitkan</p>
                </div>
                <span className="text-xs font-semibold text-teal-300 bg-teal-500/15 px-3 py-1 rounded-full border border-teal-400/30 font-sk-modernist">
                  6 Bulan Terakhir
                </span>
              </div>
              <DynamicChart data={trendData} isEntered={hasEntered} />
            </div>

            {/* Community Activity Card */}
            <div
              style={{ '--enter-delay': '180ms' }}
              className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-2xl sm:rounded-3xl p-4 sm:p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col justify-between min-w-0"
            >
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white mb-3 sm:mb-4 tracking-tight font-urbanist flex items-center justify-between">
                  <span>Aktivitas Komunitas</span>
                  <span className="text-[11px] font-semibold text-slate-300 bg-slate-950/50 border border-white/[0.08] px-2.5 py-0.5 rounded-full font-sk-modernist">
                    Top 3
                  </span>
                </h2>
                <div className="space-y-2.5">
                  {communities.length > 0 ? communities.map((comm, idx) => {
                    const activityStyles = [
                      {
                        bg: 'bg-emerald-500/15',
                        text: 'text-emerald-300',
                        border: 'border-emerald-400/30',
                        dot: 'bg-emerald-400',
                        badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
                        label: 'Interaksi Tinggi'
                      },
                      {
                        bg: 'bg-amber-500/15',
                        text: 'text-amber-300',
                        border: 'border-amber-400/30',
                        dot: 'bg-amber-400',
                        badge: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
                        label: 'Interaksi Sedang'
                      },
                      {
                        bg: 'bg-rose-500/15',
                        text: 'text-rose-300',
                        border: 'border-rose-400/30',
                        dot: 'bg-rose-400',
                        badge: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
                        label: 'Interaksi Rendah'
                      }
                    ];
                    const currentStyle = activityStyles[idx % activityStyles.length];
                    const Icon = idx === 0 ? TrendingUp : (idx === 1 ? ArrowRight : TrendingDown);
                    const percentages = [98, 65, 24];
                    const p = percentages[idx % percentages.length];

                    return (
                      <div
                        key={comm.komunitas_id || idx}
                        style={{ '--enter-delay': `${210 + idx * 45}ms` }}
                        className="admin-motion-enter flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-white/[0.08] hover:border-white/20 backdrop-blur-[16px] bg-slate-950/45 hover:bg-slate-950/65 transition-all duration-300 shadow-sm min-w-0"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl ${currentStyle.bg} border ${currentStyle.border} flex items-center justify-center shrink-0 shadow-sm`}>
                            <Icon className={`w-3.5 h-3.5 ${currentStyle.text}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="font-semibold text-white text-xs sm:text-sm truncate tracking-tight font-urbanist" title={comm.nama_komunitas}>
                              {comm.nama_komunitas}
                            </h4>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className={`w-1.5 h-1.5 rounded-full ${currentStyle.dot} shrink-0`} />
                              <p className="text-[11px] text-slate-300 truncate font-normal font-sk-modernist">{currentStyle.label}</p>
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 flex items-center pl-1">
                          <span className={`px-2.5 py-1 rounded-xl font-bold text-xs font-urbanist border backdrop-blur-md shadow-sm ${currentStyle.badge}`}>
                            {hasEntered ? (
                              <AnimatedCounter end={p} delay={240 + idx * 45} duration={600} suffix="%" />
                            ) : (
                              '0%'
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  }) : (
                    <p className="text-xs text-slate-400 py-6 text-center italic font-normal">Belum ada komunitas belajar yang terdaftar.</p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate && onNavigate('community-management')}
                className="mt-3.5 sm:mt-4 w-full py-2.5 px-4 rounded-xl sm:rounded-2xl backdrop-blur-2xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/40 hover:border-teal-400/60 text-teal-200 hover:text-white font-semibold text-xs sm:text-sm font-urbanist transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-teal-500/10 hover:shadow-teal-500/25 hover:scale-[1.01] active:scale-[0.99] group"
              >
                <span>Kelola Seluruh Komunitas</span>
                <ArrowRight className="w-4 h-4 text-teal-300 group-hover:text-white transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          {/* Pengajuan Kursus Terbaru Table in Darkened Glass */}
          <div
            style={{ '--enter-delay': '220ms' }}
            className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] overflow-hidden mb-8"
          >
            <div className="p-5 sm:p-7 border-b border-white/[0.08] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight font-urbanist">Pengajuan Kursus Terbaru</h2>
                <p className="text-xs text-slate-300 mt-0.5 font-normal font-sk-modernist">Daftar kursus dari komunitas yang menunggu validasi admin</p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fetchDashboard(true)}
                  disabled={isRefreshing}
                  title="Segarkan data pengajuan"
                  className="p-2 text-slate-300 hover:text-teal-300 backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-950/75 border border-white/[0.08] rounded-2xl transition-all cursor-pointer shadow-sm"
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-teal-300' : ''}`} />
                </button>
                <div className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm font-urbanist ${pendingCoursesCount > 0
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/35'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                  }`}>
                  {pendingCoursesCount > 0 ? (
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>{pendingCoursesCount} Menunggu Tinjauan</span>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-950/45 border-b border-white/[0.08] text-slate-300 text-[11px] font-bold uppercase tracking-wider font-urbanist">
                    <th className="px-6 py-4 font-urbanist">Judul Kursus</th>
                    <th className="px-6 py-4 font-urbanist">Komunitas</th>
                    <th className="px-6 py-4 font-urbanist">Tanggal Diajukan</th>
                    <th className="px-6 py-4 font-urbanist">JPL / Modul</th>
                    <th className="px-6 py-4 text-center font-urbanist">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-sm">
                  {recentCourses.length > 0 ? recentCourses.map((course) => (
                    <tr key={course.pembelajaran_id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-white text-xs sm:text-sm tracking-tight leading-snug font-urbanist">{course.judul_pembelajaran}</p>
                        {course.kategori && (
                          <span className="inline-block mt-1 text-[10px] font-semibold text-teal-300 bg-teal-500/20 border border-teal-400/30 px-2.5 py-0.5 rounded-lg uppercase tracking-wider font-urbanist">
                            {course.kategori}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs sm:text-sm text-slate-300 font-normal font-sk-modernist">
                          {course.komunitas?.nama_komunitas || `Komunitas #${course.komunitas_id}`}
                        </p>
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-400 text-xs sm:text-sm font-medium">
                        {course.dibuat_pada || course.created_at
                          ? new Date(course.dibuat_pada || course.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })
                          : '-'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl backdrop-blur-md bg-slate-950/50 border border-white/[0.08] text-slate-200 text-xs font-medium font-sk-modernist">
                            <Clock className="w-3 h-3 text-teal-400" /> {course.total_jp || 0} JPL
                          </span>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-medium font-sk-modernist">
                            {course.moduls?.length ?? 0} Modul
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            localStorage.setItem('reviewCourseId', course.pembelajaran_id);
                            localStorage.setItem('reviewCourseData', JSON.stringify(course));
                            if (onNavigate) onNavigate('course-review');
                          }}
                          className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all shadow-md shadow-teal-600/30 hover:scale-105 active:scale-95 cursor-pointer font-urbanist"
                        >
                          Validasi
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-xs text-slate-300">
                        <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-90" />
                        <p className="font-bold text-white text-sm">Tidak ada pengajuan kursus yang menunggu tinjauan</p>
                        <p className="text-slate-400 mt-1 font-normal">Semua kursus yang diajukan telah selesai divalidasi.</p>
                      </td>
                    </tr>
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

export default AdminDashboard;
