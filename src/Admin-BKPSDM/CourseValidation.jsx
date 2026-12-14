import React, { useState, useEffect, useRef } from 'react';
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
  Users, LayoutDashboard, ShieldCheck, BarChart3, LogOut, Bell, Settings,
  Search, ChevronRight, ChevronLeft, Menu, X, CheckCircle, ClipboardList,
  FileWarning, Clock, Layers, HelpCircle
} from 'lucide-react';

const AdminSidebar = ({
  activeMenu = 'course-validation',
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
          title={isCollapsed ? 'Buka Sidebar' : 'Ciutkan Sidebar'}
          aria-label={isCollapsed ? 'Buka Sidebar' : 'Ciutkan Sidebar'}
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
              <ShieldCheck className="w-5 h-5" />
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
          <div className="p-3 border-t border-white/15 space-y-1.5 mt-auto">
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
    <header className="backdrop-blur-[16px] bg-slate-900/65 border-b border-white/[0.08] h-16 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 transition-all shadow-sm">
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => typeof setIsOpen === 'function' && setIsOpen(true)}
          className="p-2 -ml-2 text-slate-300 hover:text-white hover:bg-white/[0.1] rounded-2xl lg:hidden transition-colors cursor-pointer"
          aria-label="Buka Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2.5 sm:gap-3">
          <h1 className="text-xs sm:text-sm md:text-base font-bold text-white tracking-wider font-stretch-pro">
            Validasi Kursus
          </h1>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <img src={logoBuleleng} alt="Logo Pemkab Buleleng" className="w-6 h-6 sm:w-7 sm:h-7 object-contain drop-shadow" />
            <img src={asnCorpuLogo} alt="Logo ASN CORPU" className="w-6 h-6 sm:w-7 sm:h-7 object-contain drop-shadow" />
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <AdminBkpsdmThemeToggle />
        <AdminBkpsdmProfile onNavigate={onNavigate} variant="header" />
      </div>
    </header>
  );
};

      const AnimatedCounter = ({end, duration = 600, delay = 0, suffix = '', prefix = ''}) => {
  const [count, setCount] = useState(0);
      const target = Number(end) || 0;
      const prevCountRef = useRef(0);

  useEffect(() => {
        let startTime = null;
      let animationFrameId = null;
      let timeoutId = null;
      const startVal = prevCountRef.current;
      const diff = target - startVal;

      if (diff === 0) {
        setCount(target);
      return;
    }

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + diff * easeOut);
      setCount(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        prevCountRef.current = target;
      }
    };

    timeoutId = setTimeout(() => {
        animationFrameId = requestAnimationFrame(animate);
    }, delay);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [target, duration, delay]);

      return <>{prefix}{count.toLocaleString('id-ID')}{suffix}</>;
};

const StatCard = ({title, value, subtitle, subtitleColor, icon: Icon, colorClass, iconColorClass, delay = 0 }) => (
  <div
    className="admin-motion-enter group relative backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/75 border border-white/[0.08] p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-[0_16px_40px_rgba(0,0,0,0.4)] transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between overflow-hidden"
    style={{ '--enter-delay': `${delay}ms` }}
  >
    <div className="flex justify-between items-start mb-3">
      <span className="text-[11px] sm:text-xs font-bold text-slate-300 tracking-wide font-urbanist uppercase">
        {title}
      </span>
      <div className={`p-2.5 rounded-2xl ${colorClass} backdrop-blur-[16px] border border-white/[0.08] shadow-md transition-transform duration-300 group-hover:scale-110 flex items-center justify-center shrink-0`}>
        <Icon className={`w-5 h-5 ${iconColorClass}`} />
      </div>
    </div>
    <div>
      <div className="flex items-baseline gap-2 mb-1">
        <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-urbanist">
          <AnimatedCounter end={value} delay={delay + 100} />
        </h3>
        <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse shadow-[0_0_8px_rgba(45,212,191,0.8)]" />
      </div>
      <p className={`text-xs font-sk-modernist font-medium ${subtitleColor ? subtitleColor : 'text-slate-300'}`}>
        {subtitle}
      </p>
    </div>
  </div>
);

        const CourseValidation = ({onNavigate, onLogout}) => {
  const { theme } = useAdminBkpsdmTheme();
  const [cachedCourses] = useState(() => getCachedAdminData('course-validation'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
        const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
        const [hasEntered, setHasEntered] = useState(false);

        const [courses, setCourses] = useState(cachedCourses || []);
        const [loading, setLoading] = useState(!cachedCourses);
        const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!loading) {
      const raf = requestAnimationFrame(() => setHasEntered(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [loading]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get('/admin-bkpsdm/approval');
        const list = response.data.data || [];
        setCourses(list);
        setCachedAdminData('course-validation', list);
      } catch (error) {
          console.error('Failed to fetch approval courses:', error);
      } finally {
          setLoading(false);
      }
    };
        fetchCourses();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'menunggu_approval':
        return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-urbanist bg-amber-500/25 border border-amber-400/40 text-amber-200 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
          Menunggu
        </span>
        );
        case 'ditolak':
        case 'draft':
        return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-urbanist bg-rose-500/25 border border-rose-400/40 text-rose-200 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
          Revisi
        </span>
        );
        case 'dipublikasikan':
        return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-urbanist bg-teal-500/25 border border-teal-400/40 text-teal-200 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
          Divalidasi
        </span>
        );
        default:
        return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-urbanist bg-white/[0.08] border border-white/15 text-slate-300">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
          {status}
        </span>
        );
    }
  };

  const filteredCourses = courses.filter(c =>
        (c.judul_pembelajaran && c.judul_pembelajaran.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.kategori && c.kategori.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.komunitas?.nama_komunitas && c.komunitas.nama_komunitas.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.perancang?.nama_lengkap && c.perancang.nama_lengkap.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.komunitas_id && c.komunitas_id.toString().includes(searchTerm)) ||
        (c.dirancang_oleh_pengguna_id && c.dirancang_oleh_pengguna_id.toString().includes(searchTerm))
        );

        if (loading) return <AdminLoadingSkeleton />;

        return (
        <div
          data-admin-theme={theme}
          className="min-h-screen text-slate-100 flex font-sk-modernist admin-dashboard-container relative overflow-x-hidden selection:bg-teal-500/30 selection:text-teal-200"
        >
          <AdminBkpsdmBackground />

          <AdminSidebar
            activeMenu="course-validation"
            onNavigate={onNavigate}
            onLogout={onLogout}
            isOpen={isSidebarOpen}
            setIsOpen={setIsSidebarOpen}
            isCollapsed={isSidebarCollapsed}
            setIsCollapsed={setIsSidebarCollapsed}
          />

          <div className={`relative z-10 flex-1 flex flex-col min-h-screen w-full overflow-hidden transition-all duration-300 ease-out ${isSidebarCollapsed ? 'lg:ml-28' : 'lg:ml-72'
            }`}>
            <AdminHeader setIsOpen={setIsSidebarOpen} onNavigate={onNavigate} />

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 w-full">

              {/* Subheader glass bar */}
              <div style={{ '--enter-delay': '0ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-3xl p-5 sm:p-6 mb-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-xs sm:text-sm text-slate-200 font-sk-modernist max-w-xl leading-relaxed">
                    Tinjau dan validasi konten pembelajaran yang diajukan oleh Admin Komunitas.
                  </p>
                </div>
              </div>

              {/* Stats section */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <StatCard
                  title="MENUNGGU TINJAUAN"
                  value={courses.filter(c => c.status === 'menunggu_approval').length}
                  subtitle="Menunggu aksi admin"
                  icon={Clock}
                  colorClass="bg-amber-500/20 border-amber-400/30 text-amber-300"
                  iconColorClass="text-amber-300"
                  delay={40}
                  isEntered={hasEntered}
                />
                <StatCard
                  title="TELAH DIVALIDASI"
                  value={courses.filter(c => c.status === 'dipublikasikan').length}
                  subtitle="Sepanjang waktu"
                  subtitleColor="text-teal-300 font-medium"
                  icon={CheckCircle}
                  colorClass="bg-teal-500/20 border-teal-400/30 text-teal-300"
                  iconColorClass="text-teal-300"
                  delay={80}
                  isEntered={hasEntered}
                />
                <StatCard
                  title="PERLU REVISI"
                  value={courses.filter(c => c.status === 'draft' || c.status === 'ditolak').length}
                  subtitle="Dikembalikan ke pengaju"
                  icon={FileWarning}
                  colorClass="bg-rose-500/20 border-rose-400/30 text-rose-300"
                  iconColorClass="text-rose-300"
                  delay={120}
                  isEntered={hasEntered}
                />
              </div>

              {/* Table section */}
              <div className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] overflow-hidden mb-8" style={{ '--enter-delay': '160ms' }}>
                <div className="p-4 sm:p-5 border-b border-white/[0.08] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="font-bold text-white text-base font-urbanist">Pengajuan Kursus</h3>
                    <p className="text-xs text-slate-300 font-sk-modernist mt-0.5">
                      Menampilkan {filteredCourses.length} kursus yang masuk dalam antrean
                    </p>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-slate-300" />
                      </div>
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Cari judul, kategori, atau komunitas..."
                        className="backdrop-blur-[16px] bg-slate-950/55 hover:bg-slate-950/70 focus:bg-slate-950/85 border border-white/[0.08] rounded-2xl pl-10 pr-4 py-2 min-h-[40px] text-xs font-sk-modernist text-white placeholder-slate-400 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 w-full transition-all"
                      />
                    </div>

                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => setSearchTerm('')}
                        className="text-xs font-semibold font-urbanist text-teal-300 hover:text-white flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead>
                      <tr className="bg-slate-950/45 border-b border-white/[0.08] text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">
                        <th className="px-6 py-4">JUDUL KURSUS</th>
                        <th className="px-6 py-4">KOMUNITAS</th>
                        <th className="px-6 py-4">PENGAJU</th>
                        <th className="px-6 py-4">TANGGAL DIAJUKAN</th>
                        <th className="px-6 py-4">STATUS</th>
                        <th className="px-6 py-4 text-right">AKSI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.08] text-sm">
                          {filteredCourses.map((course) => (
                            <tr key={course.pembelajaran_id} className="hover:bg-white/[0.05] transition-colors">
                              <td className="px-6 py-4">
                                <p className="font-bold text-white text-sm font-urbanist mb-1">{course.judul_pembelajaran}</p>
                                <div className="flex items-center gap-2">
                                  <span className="bg-teal-500/20 text-teal-300 border border-teal-400/30 px-2.5 py-0.5 rounded-xl text-xs font-semibold font-urbanist">
                                    {course.kategori || 'Pengembangan Kompetensi'}
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-sm font-semibold text-slate-200 font-sk-modernist">
                                  {course.komunitas?.nama_komunitas || (course.komunitas_id ? `Komunitas #${course.komunitas_id}` : '-')}
                                </p>
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-sm font-semibold text-white font-urbanist">
                                  {course.perancang?.nama_lengkap || (course.dirancang_oleh_pengguna_id ? `Pengguna #${course.dirancang_oleh_pengguna_id}` : '-')}
                                </p>
                                {course.perancang?.nip && (
                                  <p className="text-xs text-slate-400 font-mono font-sk-modernist">NIP: {course.perancang.nip}</p>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-sm font-medium text-slate-300 font-sk-modernist">
                                  {new Date(course.dibuat_pada).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric'
                                  })}
                                </p>
                              </td>
                              <td className="px-6 py-4">
                                {getStatusBadge(course.status)}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    localStorage.setItem('reviewCourseId', course.pembelajaran_id);
                                    localStorage.setItem('reviewCourseData', JSON.stringify(course));
                                    if (onNavigate) onNavigate('course-review');
                                  }}
                                  className="backdrop-blur-2xl bg-teal-500/30 hover:bg-teal-500/40 border border-teal-400/50 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold font-urbanist transition-all shadow-lg shadow-teal-500/20 cursor-pointer"
                                >
                                  Tinjau
                                </button>
                              </td>
                            </tr>
                          ))}
                          {filteredCourses.length === 0 && (
                            <tr>
                              <td colSpan="6" className="px-6 py-12 text-center text-slate-300">
                                <ShieldCheck className="w-10 h-10 mx-auto text-slate-500 mb-2" />
                                <p className="font-semibold text-white font-urbanist">
                                  {searchTerm ? 'Tidak ada kursus yang sesuai dengan pencarian.' : 'Belum ada kursus yang menunggu validasi.'}
                                </p>
                                <p className="text-xs text-slate-400 mt-0.5 font-sk-modernist">
                                  {searchTerm
                                    ? 'Ubah kata kunci atau klik Reset untuk melihat semua pengajuan.'
                                    : 'Pengajuan baru dari Admin Komunitas akan tampil di sini.'}
                                </p>
                              </td>
                            </tr>
                          )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        </div>
  );
};

export default CourseValidation;
