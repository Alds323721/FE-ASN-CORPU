import React, { useState, useEffect, useMemo, useRef } from 'react';
import api from '../api/axios';
import { adminSwalFire } from './utils/adminAlerts';
import JSZip from 'jszip';
import AdminLoadingSkeleton from '../components/AdminLoadingSkeleton';
import AdminBkpsdmProfile from '../components/AdminBkpsdmProfile';
import AdminBkpsdmBackground from './components/AdminBkpsdmBackground';
import AdminBkpsdmThemeToggle from './components/AdminBkpsdmThemeToggle';
import { useAdminBkpsdmTheme } from './utils/adminBkpsdmTheme';
import logoBuleleng from '../assets/logo-removebg-preview 1.png';
import asnCorpuLogo from '../assets/ASN-CORPU.png';
import { logout } from '../utils/auth';
import { useModalEscape } from '../utils/useModalEscape';
import { getCachedAdminData, setCachedAdminData } from './utils/adminPageCache';
import {
  Users, LayoutDashboard, ShieldCheck, BarChart3, LogOut, Bell, Settings,
  Search, ChevronRight, Menu, X, Download, TrendingUp, Award, CheckCircle,
  Calendar, ChevronLeft, Layers, Star, MessageSquare, ThumbsUp, BookOpen, Filter,
  QrCode, ExternalLink, Smartphone, Laptop, Tablet, FileArchive, Check,
  Upload, AlertCircle, FileCheck, RefreshCw, FileText, Send, UserCheck, UserX,
  Eye, EyeOff, Headphones, Clock, HelpCircle
} from 'lucide-react';

const EXPORT_KPK_BATCH_SIZE = 20;
const MAX_IMPORT_CERTIFICATES = 60;
const IMPORT_UPLOAD_CHUNK_SIZE = 15; // Aman di bawah batas PHP max_file_uploads (20)
const REVIEW_AND_AUDIT_PER_PAGE = 15;

const buildPageNumbers = (currentPage, totalPages) => {
  const safeTotal = Math.max(1, Number(totalPages) || 1);
  const delta = 2;
  const range = [];
  const rangeWithDots = [];
  let previousPage;

  for (let i = 1; i <= safeTotal; i++) {
    if (i === 1 || i === safeTotal || (i >= currentPage - delta && i <= currentPage + delta)) {
      range.push(i);
    }
  }

  for (const page of range) {
    if (previousPage) {
      if (page - previousPage === 2) {
        rangeWithDots.push(previousPage + 1);
      } else if (page - previousPage !== 1) {
        rangeWithDots.push('...');
      }
    }
    rangeWithDots.push(page);
    previousPage = page;
  }

  return rangeWithDots;
};

const TablePagination = ({
  currentPage,
  lastPage,
  total,
  from,
  to,
  itemLabel,
  loading,
  onPageChange,
}) => {
  if (!total || total <= 0) return null;

  const safeLastPage = Math.max(1, Number(lastPage) || 1);
  const safeCurrentPage = Math.min(Math.max(1, Number(currentPage) || 1), safeLastPage);
  const pages = buildPageNumbers(safeCurrentPage, safeLastPage);

  return (
    <nav
      aria-label={`Navigasi halaman ${itemLabel}`}
      className="px-4 sm:px-6 py-4 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-950/35"
    >
      <div className="text-xs sm:text-sm text-slate-300 font-sk-modernist text-center md:text-left">
        Menampilkan <span className="font-semibold text-white font-urbanist">{from || 0}</span> -{' '}
        <span className="font-semibold text-white font-urbanist">{to || 0}</span> dari{' '}
        <span className="font-semibold text-white font-urbanist">{total.toLocaleString('id-ID')}</span> {itemLabel}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(safeCurrentPage - 1, 1))}
          disabled={safeCurrentPage <= 1 || loading}
          aria-label={`Halaman ${itemLabel} sebelumnya`}
          className="min-h-11 lg:min-h-8 px-3 py-1.5 backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border border-white/[0.08] rounded-xl text-xs sm:text-sm font-semibold font-urbanist text-slate-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        {pages.map((pageItem, idx) =>
          pageItem === '...' ? (
            <span key={`dots-${idx}`} className="px-2 py-1 text-slate-400 text-xs sm:text-sm select-none">
              ...
            </span>
          ) : (
            <button
              key={pageItem}
              type="button"
              onClick={() => onPageChange(pageItem)}
              disabled={loading}
              aria-label={`Halaman ${pageItem}`}
              aria-current={safeCurrentPage === pageItem ? 'page' : undefined}
              className={`min-h-11 min-w-11 lg:min-h-8 lg:min-w-8 px-2.5 rounded-xl text-xs sm:text-sm font-semibold font-urbanist transition-all cursor-pointer ${safeCurrentPage === pageItem
                ? 'bg-teal-500/30 text-teal-200 border border-teal-400/50 shadow-md shadow-teal-500/20'
                : 'text-slate-300 hover:bg-slate-900/70 hover:text-white border border-white/[0.08]'
                }`}
            >
              {pageItem}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(safeCurrentPage + 1, safeLastPage))}
          disabled={safeCurrentPage >= safeLastPage || loading}
          aria-label={`Halaman ${itemLabel} berikutnya`}
          className="min-h-11 lg:min-h-8 px-3 py-1.5 backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border border-white/[0.08] rounded-xl text-xs sm:text-sm font-semibold font-urbanist text-slate-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 transition-all cursor-pointer"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};

const AdminSidebar = ({
  activeMenu = 'monitoring-reports',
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
              <BarChart3 className="w-5 h-5" />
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
            Monitoring & Laporan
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

const StatCard = ({ title, value, icon: Icon, colorClass, iconColorClass, delay = 0 }) => {
  const isNumeric = typeof value === 'number';

  return (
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
            {isNumeric ? (
              <AnimatedCounter end={value} delay={delay + 100} />
            ) : (
              value
            )}
          </h3>
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse shadow-[0_0_8px_rgba(45,212,191,0.8)]" />
        </div>
      </div>
    </div>
  );
};

const MonitoringReports = ({ onNavigate, onLogout }) => {
  const { theme } = useAdminBkpsdmTheme();
  const [cachedReports] = useState(() => getCachedAdminData('monitoring-reports'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);

  const [activeTabReport, setActiveTabReport] = useState('peserta'); // 'peserta' | 'ulasan' | 'validasi'
  const [reports, setReports] = useState(cachedReports?.reports || []);
  const [loading, setLoading] = useState(!cachedReports);
  const [tableLoading, setTableLoading] = useState(false);
  const [komunitasList, setKomunitasList] = useState([]);
  const [selectedKomunitas, setSelectedKomunitas] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!loading) {
      const raf = requestAnimationFrame(() => setHasEntered(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [loading]);

  // State Ekspor Sertifikat Khusus Kursus Ber-TTE (KPK, Perbendaharaan, BLUD)
  const [isExportKpkModalOpen, setIsExportKpkModalOpen] = useState(false);
  const [kpkCoursesList, setKpkCoursesList] = useState([]);
  const [selectedExportKomunitas, setSelectedExportKomunitas] = useState('all');
  const [selectedKpkCourse, setSelectedKpkCourse] = useState('all');
  const [exportKpkFormat, setExportKpkFormat] = useState('nip'); // 'nip' | 'nip_sign'
  const [exportKpkScope, setExportKpkScope] = useState('pending_tte'); // 'pending_tte' | 'all'
  const [exportKpkBatchMode, setExportKpkBatchMode] = useState('batch'); // 'batch' (per 20) | 'all'
  const [exportKpkBatchNumber, setExportKpkBatchNumber] = useState(1);
  const [isExportingKpkZip, setIsExportingKpkZip] = useState(false);
  const [loadingKpkCourses, setLoadingKpkCourses] = useState(false);

  // Pagination Peserta State (10 data per halaman)
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationMeta, setPaginationMeta] = useState(cachedReports?.meta || {
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
    from: 0,
    to: 0,
  });
  const [pesertaStats, setPesertaStats] = useState(cachedReports?.stats || {
    total_peserta: 0,
    progres_rata_rata: 0,
    sertifikat_terbit: 0,
    tingkat_kelulusan: 0,
  });

  // Ulasan State
  const [ulasanList, setUlasanList] = useState([]);
  const [ulasanStats, setUlasanStats] = useState({
    total_ulasan: 0,
    rata_rata_rating: 0,
    persen_puas: 0,
    pelatihan_terulas: 0,
    distribusi: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [selectedRatingFilter, setSelectedRatingFilter] = useState('');
  const [loadingUlasan, setLoadingUlasan] = useState(false);
  const [exportingUlasan, setExportingUlasan] = useState(false);
  const [ulasanError, setUlasanError] = useState('');
  const [ulasanPagination, setUlasanPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: REVIEW_AND_AUDIT_PER_PAGE,
    total: 0,
    from: 0,
    to: 0,
  });

  // Validasi QR State
  const [validasiList, setValidasiList] = useState([]);
  const [validasiStats, setValidasiStats] = useState({
    total_validasi: 0,
    sertifikat_unik: 0,
    validasi_hari_ini: 0
  });
  const [loadingValidasi, setLoadingValidasi] = useState(false);
  const [validasiError, setValidasiError] = useState('');
  const [validasiPagination, setValidasiPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: REVIEW_AND_AUDIT_PER_PAGE,
    total: 0,
    from: 0,
    to: 0,
  });

  // Laporan Teknis State
  const [teknisList, setTeknisList] = useState([]);
  const [teknisStats, setTeknisStats] = useState({
    total_aduan: 0,
    terbuka: 0,
    diproses: 0,
    selesai: 0,
    dari_peserta: 0,
    dari_admin_komunitas: 0,
  });
  const [loadingTeknis, setLoadingTeknis] = useState(false);
  const [teknisError, setTeknisError] = useState('');
  const [teknisPagination, setTeknisPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0,
  });
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('');
  const [selectedTiketDetail, setSelectedTiketDetail] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const fetchKomunitas = async () => {
    try {
      const res = await api.get('/admin-bkpsdm/komunitas');
      setKomunitasList(res.data.data || []);
    } catch (e) {
      console.error('Failed to fetch communities:', e);
    }
  };

  const fetchReports = async (page = currentPage) => {
    try {
      setTableLoading(true);
      const params = {
        page: page,
        per_page: 10,
      };
      if (selectedKomunitas) params.komunitas_id = selectedKomunitas;
      if (searchTerm && searchTerm.trim()) params.search = searchTerm.trim();

      const response = await api.get('/admin-bkpsdm/laporan/peserta', { params });
      const rawData = response.data.data || [];

      const mappedReports = rawData.map((user, idx) => ({
        id: user.pendaftaran_id
          ? `pendaftaran-${user.pendaftaran_id}`
          : (user.pengguna_id ? `pengguna-${user.pengguna_id}-${idx}` : `row-${idx}`),
        pendaftaranId: user.pendaftaran_id,
        penggunaId: user.pengguna_id,
        pembelajaranId: user.pembelajaran_id || user.pembelajaran?.pembelajaran_id,
        name: user.nama_lengkap,
        nip: user.nip || '-',
        unitKerja: user.unit_kerja || user.instansi || '-',
        course: user.judul_pembelajaran || 'Belum terdaftar',
        community: (!user.nama_komunitas || user.nama_komunitas === 'BKPSDM' || user.nama_komunitas === '-') ? '-' : user.nama_komunitas,
        progress: user.progres ?? 0,
        status: user.status_pendaftaran === 'lulus' || user.status_pendaftaran === 'selesai'
          ? 'Lulus'
          : (user.status_pendaftaran === 'menunggu_post_test'
            ? 'Menunggu Post Test'
            : (user.progres > 0 ? 'Sedang Berjalan' : 'Belum Mulai')),
        hasCertificate: !!user.has_sertifikat,
        certificateId: user.sertifikat?.sertifikat_id,
        certificateUrl: user.sertifikat?.download_url,
        statusTte: user.sertifikat?.status_tte || 'draft_ready',
        isKpk: !!user.is_kpk,
        isTte: !!(user.is_tte || user.is_kpk),
        isPerbendaharaanBlud: !!user.is_perbendaharaan_blud,
        ulasan: user.ulasan || null
      }));
      setReports(mappedReports);

      if (response.data?.meta) {
        setPaginationMeta(response.data.meta);
      }
      if (response.data?.stats) {
        setPesertaStats(response.data.stats);
      }
      if (page === 1 && !selectedKomunitas && (!searchTerm || !searchTerm.trim())) {
        setCachedAdminData('monitoring-reports', {
          reports: mappedReports,
          meta: response.data?.meta || paginationMeta,
          stats: response.data?.stats || pesertaStats,
        });
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
      setReports([]);
    } finally {
      setLoading(false);
      setTableLoading(false);
    }
  };

  const fetchUlasanReports = async (page = 1) => {
    try {
      setLoadingUlasan(true);
      setUlasanError('');
      const params = {
        page,
        per_page: REVIEW_AND_AUDIT_PER_PAGE,
      };
      if (selectedKomunitas) params.komunitas_id = selectedKomunitas;
      if (selectedRatingFilter) params.skor_rating = selectedRatingFilter;
      if (searchTerm && searchTerm.trim()) params.search = searchTerm.trim();

      const res = await api.get('/admin-bkpsdm/laporan/ulasan', { params });
      const payload = res.data?.data;
      if (payload) {
        const rows = payload.ulasan || [];
        const meta = payload.meta;
        setUlasanList(rows);
        setUlasanStats(payload.stats || {
          total_ulasan: 0,
          rata_rata_rating: 0,
          persen_puas: 0,
          pelatihan_terulas: 0,
          distribusi: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        });
        if (meta) {
          setUlasanPagination({
            current_page: Number(meta.current_page || 1),
            last_page: Number(meta.last_page || 1),
            per_page: Number(meta.per_page || REVIEW_AND_AUDIT_PER_PAGE),
            total: Number(meta.total || 0),
            from: Number(meta.from || 0),
            to: Number(meta.to || 0),
          });
        } else {
          setUlasanPagination({
            current_page: 1,
            last_page: 1,
            per_page: REVIEW_AND_AUDIT_PER_PAGE,
            total: rows.length,
            from: rows.length > 0 ? 1 : 0,
            to: rows.length,
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch ulasan reports:', err);
      setUlasanError(err?.response?.data?.message || 'Gagal memuat data ulasan mutu pelatihan.');
    } finally {
      setLoadingUlasan(false);
    }
  };

  const fetchValidasiReports = async (page = 1) => {
    try {
      setLoadingValidasi(true);
      setValidasiError('');
      const params = { page, per_page: REVIEW_AND_AUDIT_PER_PAGE };
      if (searchTerm && searchTerm.trim()) params.search = searchTerm.trim();

      const res = await api.get('/admin-bkpsdm/riwayat-validasi-sertifikat', { params });
      const payload = res.data?.data;
      if (payload) {
        const rows = payload.data || [];
        const curPage = Number(payload.current_page || 1);
        const perPage = Number(payload.per_page || REVIEW_AND_AUDIT_PER_PAGE);
        const total = Number(payload.total || 0);
        const computedFrom = total > 0 && rows.length > 0 ? (curPage - 1) * perPage + 1 : 0;
        const computedTo = total > 0 && rows.length > 0 ? (curPage - 1) * perPage + rows.length : 0;

        setValidasiList(rows);
        setValidasiPagination({
          current_page: curPage,
          last_page: Number(payload.last_page || 1),
          per_page: perPage,
          total,
          from: payload.from ?? computedFrom,
          to: payload.to ?? computedTo,
        });
      }
      if (res.data?.stats) {
        setValidasiStats(res.data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch validasi reports:', err);
      setValidasiError(err?.response?.data?.message || 'Gagal memuat riwayat validasi & scan QR.');
    } finally {
      setLoadingValidasi(false);
    }
  };

  const fetchTeknisReports = async (page = 1) => {
    try {
      setLoadingTeknis(true);
      setTeknisError('');
      const params = {
        page,
        per_page: 10,
      };
      if (searchTerm && searchTerm.trim()) params.search = searchTerm.trim();
      if (selectedStatusFilter) params.status = selectedStatusFilter;
      if (selectedRoleFilter) params.role = selectedRoleFilter;

      const res = await api.get('/admin-bkpsdm/laporan/teknis', { params });
      const payload = res.data?.data;
      if (payload) {
        const rows = payload.data || [];
        const curPage = Number(payload.current_page || 1);
        const perPage = Number(payload.per_page || 10);
        const total = Number(payload.total || 0);
        const computedFrom = total > 0 && rows.length > 0 ? (curPage - 1) * perPage + 1 : 0;
        const computedTo = total > 0 && rows.length > 0 ? (curPage - 1) * perPage + rows.length : 0;

        setTeknisList(rows);
        setTeknisPagination({
          current_page: curPage,
          last_page: Number(payload.last_page || 1),
          per_page: perPage,
          total,
          from: payload.from ?? computedFrom,
          to: payload.to ?? computedTo,
        });
      }
      if (res.data?.stats) {
        setTeknisStats(res.data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch teknis reports:', err);
      setTeknisError(err?.response?.data?.message || 'Gagal memuat laporan aduan teknis.');
    } finally {
      setLoadingTeknis(false);
    }
  };

  const handleUpdateStatusTiket = async (tiketId, newStatus) => {
    try {
      setUpdatingStatusId(tiketId);
      await api.put(`/admin-bkpsdm/laporan/teknis/${tiketId}/status`, {
        status: newStatus,
      });

      // Update state lokal seketika
      setTeknisList((prev) =>
        prev.map((t) =>
          t.help_tiket_id === tiketId
            ? {
              ...t,
              status: newStatus,
              diselesaikan_pada: newStatus === 'selesai' ? new Date().toISOString() : null,
            }
            : t
        )
      );

      if (selectedTiketDetail && selectedTiketDetail.help_tiket_id === tiketId) {
        setSelectedTiketDetail((prev) => ({
          ...prev,
          status: newStatus,
          diselesaikan_pada: newStatus === 'selesai' ? new Date().toISOString() : null,
        }));
      }

      adminSwalFire({
        icon: 'success',
        title: 'Status Berhasil Diperbarui',
        text: `Status tiket aduan berhasil diubah menjadi ${newStatus}.`,
        timer: 1800,
        showConfirmButton: false,
      });

      fetchTeknisReports(teknisPagination.current_page);
    } catch (err) {
      console.error('Failed to update ticket status:', err);
      adminSwalFire({
        icon: 'error',
        title: 'Gagal Memperbarui Status',
        text: err?.response?.data?.message || 'Terjadi kesalahan sistem saat memperbarui status tiket.',
      });
    } finally {
      setUpdatingStatusId(null);
    }
  };

  useEffect(() => {
    fetchKomunitas();
    fetchValidasiReports(1);
    fetchTeknisReports(1);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selectedTiketDetail) {
        setSelectedTiketDetail(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTiketDetail]);

  useEffect(() => {
    if (activeTabReport === 'peserta') {
      fetchReports(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (activeTabReport === 'peserta') {
      if (currentPage === 1) {
        fetchReports(1);
      } else {
        setCurrentPage(1);
      }
    } else if (activeTabReport === 'ulasan') {
      fetchUlasanReports(1);
    } else if (activeTabReport === 'validasi') {
      fetchValidasiReports(1);
    } else if (activeTabReport === 'teknis') {
      fetchTeknisReports(1);
    }
  }, [activeTabReport, selectedKomunitas]);

  useEffect(() => {
    if (activeTabReport === 'ulasan') {
      fetchUlasanReports(1);
    }
  }, [selectedRatingFilter]);

  useEffect(() => {
    if (activeTabReport === 'teknis') {
      fetchTeknisReports(1);
    }
  }, [selectedStatusFilter, selectedRoleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (activeTabReport === 'peserta') {
      if (currentPage === 1) {
        fetchReports(1);
      } else {
        setCurrentPage(1);
      }
    } else if (activeTabReport === 'ulasan') {
      fetchUlasanReports(1);
    } else if (activeTabReport === 'validasi') {
      fetchValidasiReports(1);
    } else if (activeTabReport === 'teknis') {
      fetchTeknisReports(1);
    }
  };

  const handleExport = async () => {
    try {
      const params = {};
      if (selectedKomunitas) params.komunitas_id = selectedKomunitas;
      if (searchTerm) params.search = searchTerm;

      const response = await api.get('/admin-bkpsdm/laporan/peserta/export', {
        params,
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'laporan_peserta.csv');
      document.body.appendChild(link);
      link.click();
    } catch (e) {
      console.error(e);
      alert('Gagal mengekspor laporan');
    }
  };

  const handleExportUlasan = async () => {
    if (exportingUlasan) return;
    try {
      setExportingUlasan(true);
      const params = {};
      if (selectedKomunitas) params.komunitas_id = selectedKomunitas;
      if (selectedRatingFilter) params.skor_rating = selectedRatingFilter;
      if (searchTerm && searchTerm.trim()) params.search = searchTerm.trim();

      const response = await api.get('/admin-bkpsdm/laporan/ulasan/export', {
        params,
        responseType: 'blob'
      });

      let filename = `laporan_ulasan_${new Date().toISOString().slice(0, 10)}.csv`;
      const disposition = response.headers?.['content-disposition'];
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (match && match[1]) {
          filename = match[1].replace(/['"]/g, '');
        }
      }

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.error('Failed to export ulasan:', e);
      adminSwalFire({
        title: 'Gagal Mengekspor Ulasan',
        text: 'Terjadi kesalahan saat mengekspor data ulasan ke CSV.',
        icon: 'error',
      });
    } finally {
      setExportingUlasan(false);
    }
  };

  const handleViewCertificate = async (report) => {
    const certId = report?.certificateId || report?.sertifikat_id || report;
    if (!certId) return;
    try {
      const params = {
        _t: Date.now()
      };
      if (report?.pembelajaranId) {
        params.pembelajaran_id = report.pembelajaranId;
      }
      if (report?.pendaftaranId) {
        params.pendaftaran_id = report.pendaftaranId;
      }

      const response = await api.get(`/admin-bkpsdm/sertifikat/${certId}/download`, {
        params,
        responseType: 'blob'
      });

      let filename = '';
      const disposition = response.headers['content-disposition'];
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (match && match[1]) {
          filename = match[1].replace(/['"]/g, '');
        }
      }

      if (!filename) {
        if ((report?.isKpk || report?.isTte) && report?.nip && report.nip !== '-') {
          filename = `${report.nip}.pdf`;
        } else {
          const cleanName = (report?.name || 'Peserta').replace(/\s+/g, '_');
          filename = `Sertifikat_${cleanName}.pdf`;
        }
      }

      const fileUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = fileUrl;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(fileUrl), 1000);
    } catch (err) {
      console.error('Failed to download certificate:', err);
      adminSwalFire({
        title: 'Gagal Mengunduh',
        text: 'Terjadi kesalahan saat mengunduh sertifikat.',
        icon: 'error',
      });
    }
  };

  const handleOpenPreviewCertificate = async (report) => {
    const certId = report?.certificateId || report?.sertifikat_id;
    if (!certId) return;

    let initialFilename = '';
    if ((report?.isKpk || report?.isTte) && report?.nip && report.nip !== '-') {
      initialFilename = `${report.nip}.pdf`;
    } else {
      const cleanName = (report?.name || 'Peserta').replace(/\s+/g, '_');
      initialFilename = `Sertifikat_${cleanName}.pdf`;
    }

    setIsPreviewCertModalOpen(true);
    setPreviewCertData({
      report,
      filename: initialFilename,
      blobUrl: null,
      loading: true,
      error: null,
    });

    try {
      const params = {
        preview: 1,
        disposition: 'inline',
        _t: Date.now()
      };
      if (report?.pembelajaranId) {
        params.pembelajaran_id = report.pembelajaranId;
      }
      if (report?.pendaftaranId) {
        params.pendaftaran_id = report.pendaftaranId;
      }

      const response = await api.get(`/admin-bkpsdm/sertifikat/${certId}/download`, {
        params,
        responseType: 'blob'
      });

      let filename = initialFilename;
      const disposition = response.headers['content-disposition'];
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (match && match[1]) {
          filename = match[1].replace(/['"]/g, '');
        }
      }

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const blobUrl = window.URL.createObjectURL(blob);

      setPreviewCertData(prev => ({
        ...prev,
        blobUrl,
        filename,
        loading: false,
      }));
    } catch (err) {
      console.error('Failed to load certificate preview:', err);
      setPreviewCertData(prev => ({
        ...prev,
        loading: false,
        error: 'Gagal memuat berkas sertifikat dari server. Pastikan berkas sertifikat tersedia di storage.',
      }));
    }
  };

  const handleClosePreviewModal = () => {
    if (previewCertData?.blobUrl) {
      window.URL.revokeObjectURL(previewCertData.blobUrl);
    }
    setIsPreviewCertModalOpen(false);
    setPreviewCertData(null);
  };

  const handleDownloadFromPreview = () => {
    if (!previewCertData?.blobUrl) return;
    const link = document.createElement('a');
    link.href = previewCertData.blobUrl;
    link.setAttribute('download', previewCertData.filename || 'Sertifikat.pdf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fetchKpkCourses = async () => {
    try {
      setLoadingKpkCourses(true);
      const res = await api.get('/admin-bkpsdm/laporan/sertifikat/kpk-courses');
      setKpkCoursesList(res.data?.data || []);
    } catch (err) {
      console.error('Gagal mengambil daftar kursus KPK:', err);
    } finally {
      setLoadingKpkCourses(false);
    }
  };

  // Helper daftar komunitas unik yang memiliki kursus ber-TTE
  const exportKomunitasOptions = useMemo(() => {
    const map = new Map();
    kpkCoursesList.forEach((c) => {
      const kId = c.komunitas_id || c.nama_komunitas;
      if (kId && !map.has(kId)) {
        map.set(kId, {
          komunitas_id: c.komunitas_id,
          nama_komunitas: c.nama_komunitas,
        });
      }
    });
    return Array.from(map.values());
  }, [kpkCoursesList]);

  // Daftar kursus yang disaring berdasarkan pilihan Komunitas di modal ekspor
  const filteredExportCoursesList = useMemo(() => {
    if (!selectedExportKomunitas || selectedExportKomunitas === 'all') {
      return kpkCoursesList;
    }
    return kpkCoursesList.filter((c) =>
      String(c.komunitas_id) === String(selectedExportKomunitas) ||
      String(c.nama_komunitas) === String(selectedExportKomunitas)
    );
  }, [kpkCoursesList, selectedExportKomunitas]);

  // Helper kalkulasi status kuota TTE dan pembagian batch ekspor TTE
  const selectedKpkCourseData = useMemo(() => {
    if (selectedKpkCourse !== 'all') {
      return filteredExportCoursesList.find((c) => String(c.pembelajaran_id) === String(selectedKpkCourse)) || {
        total_lulus: 0,
        total_pending_tte: 0,
        total_signed_tte: 0,
      };
    }
    return {
      total_lulus: filteredExportCoursesList.reduce((acc, c) => acc + (c.total_lulus || 0), 0),
      total_pending_tte: filteredExportCoursesList.reduce((acc, c) => acc + (c.total_pending_tte || 0), 0),
      total_signed_tte: filteredExportCoursesList.reduce((acc, c) => acc + (c.total_signed_tte || 0), 0),
    };
  }, [selectedKpkCourse, filteredExportCoursesList]);

  const isKpkPendingEmpty = (selectedKpkCourseData.total_pending_tte || 0) === 0;

  const targetExportCount = exportKpkScope === 'pending_tte'
    ? (selectedKpkCourseData.total_pending_tte || 0)
    : (selectedKpkCourseData.total_lulus || 0);

  const totalBatches = Math.max(1, Math.ceil(targetExportCount / EXPORT_KPK_BATCH_SIZE));
  const safeBatchNumber = Math.min(Math.max(1, exportKpkBatchNumber), totalBatches);
  const selectedBatchCount = Math.min(
    EXPORT_KPK_BATCH_SIZE,
    Math.max(0, targetExportCount - (safeBatchNumber - 1) * EXPORT_KPK_BATCH_SIZE)
  );

  useEffect(() => {
    if (!isExportKpkModalOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isExportingKpkZip) {
        setIsExportKpkModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExportKpkModalOpen, isExportingKpkZip]);

  const handleOpenExportKpkModal = () => {
    setIsExportKpkModalOpen(true);
    setExportKpkScope('pending_tte');
    setExportKpkBatchMode('batch');
    setExportKpkBatchNumber(1);
    setSelectedExportKomunitas(selectedKomunitas || 'all');
    setSelectedKpkCourse('all');
    fetchKpkCourses();
  };

  const handleDownloadKpkZip = async () => {
    try {
      setIsExportingKpkZip(true);
      const isBatchMode = totalBatches > 1 && exportKpkBatchMode === 'batch';
      const params = {
        format: exportKpkFormat,
        scope: exportKpkScope,
        batch_size: EXPORT_KPK_BATCH_SIZE,
        batch_number: isBatchMode ? safeBatchNumber : 'all',
      };
      if (selectedExportKomunitas && selectedExportKomunitas !== 'all') {
        params.komunitas_id = selectedExportKomunitas;
      }
      if (selectedKpkCourse && selectedKpkCourse !== 'all') {
        params.pembelajaran_id = selectedKpkCourse;
      }

      const response = await api.get('/admin-bkpsdm/laporan/sertifikat/export-kpk-zip', {
        params,
        responseType: 'blob',
        timeout: 300000
      });

      let filename = '';
      const disposition = response.headers['content-disposition'];
      if (disposition) {
        const utf8Match = disposition.match(/filename\*\s*=\s*UTF-8''([^;\n]+)/i);
        if (utf8Match && utf8Match[1]) {
          try {
            filename = decodeURIComponent(utf8Match[1].trim().replace(/['"]/g, ''));
          } catch {
            filename = utf8Match[1].trim().replace(/['"]/g, '');
          }
        } else {
          const match = disposition.match(/filename\s*=\s*((['"]).*?\2|[^;\n]*)/i);
          if (match && match[1]) {
            filename = match[1].trim().replace(/['"]/g, '');
          }
        }
      }
      if (!filename) {
        filename = isBatchMode
          ? `Sertifikat_KPK_Batch_${safeBatchNumber}_dari_${totalBatches}_${new Date().toISOString().slice(0, 10)}.zip`
          : `Sertifikat_KPK_${new Date().toISOString().slice(0, 10)}.zip`;
      }

      const fileUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/zip' }));
      const link = document.createElement('a');
      link.href = fileUrl;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(fileUrl), 1000);

      setIsExportKpkModalOpen(false);
      fetchReports(currentPage);

      const exportedCountHeader = response.headers['x-total-exported'];
      const batchNumberHeader = response.headers['x-batch-number'];
      const totalBatchesHeader = response.headers['x-total-batches'];
      const batchLabel = isBatchMode
        ? ` (Batch ${batchNumberHeader || safeBatchNumber} dari ${totalBatchesHeader || totalBatches})`
        : '';
      const countLabel = exportedCountHeader ? ` Sebanyak ${exportedCountHeader} berkas PDF dikemas` : ' Berkas PDF di dalamnya dinamai';

      adminSwalFire({
        title: 'Ekspor Berhasil',
        text: `Arsip ZIP sertifikat ber-TTE${batchLabel} (${filename}) berhasil diunduh.${countLabel} sesuai NIP peserta.`,
        icon: 'success',
      });
    } catch (err) {
      console.error('Gagal mengunduh ZIP sertifikat KPK:', err);
      let errorMsg = err.code === 'ECONNABORTED'
        ? 'Waktu pengemasan arsip ZIP melebihi batas tunggu. Silakan coba unduh ulang atau gunakan mode per batch.'
        : 'Terjadi kesalahan saat memproses arsip ZIP sertifikat ber-TTE.';
      if (err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const json = JSON.parse(text);
          if (json.message) errorMsg = json.message;
        } catch { }
      } else if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      }

      adminSwalFire({
        title: 'Ekspor Gagal',
        text: errorMsg,
        icon: 'error',
      });
    } finally {
      setIsExportingKpkZip(false);
    }
  };

  // State Import Sertifikat TTE B-Sign
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [coursesForImport, setCoursesForImport] = useState([]);
  const [loadingImportCourses, setLoadingImportCourses] = useState(false);
  const [selectedImportCourse, setSelectedImportCourse] = useState('');
  const [selectedUploadFiles, setSelectedUploadFiles] = useState([]);
  const [isUploadingImport, setIsUploadingImport] = useState(false);
  const [importUploadProgress, setImportUploadProgress] = useState({ current: 0, total: 0, chunk: 0, totalChunks: 0 });

  // State Ekstraksi ZIP & Pencocokan NIP Peserta di Sisi Peramban (Browser)
  const [courseParticipants, setCourseParticipants] = useState([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);
  const [isExtractingZip, setIsExtractingZip] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState({ current: 0, total: 0 });
  const [extractedPdfList, setExtractedPdfList] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);

  // State Summary Report Hasil Import
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [importSummaryResult, setImportSummaryResult] = useState(null);

  // State Modal Preview Sertifikat Ber-TTE
  const [isPreviewCertModalOpen, setIsPreviewCertModalOpen] = useState(false);
  const [previewCertData, setPreviewCertData] = useState(null);

  useModalEscape(isImportModalOpen, () => setIsImportModalOpen(false), {
    disabled: isUploadingImport || isExtractingZip,
  });
  useModalEscape(isSummaryModalOpen && Boolean(importSummaryResult), () => setIsSummaryModalOpen(false));

  const fetchCourseParticipants = async (courseId) => {
    if (!courseId) {
      setCourseParticipants([]);
      return [];
    }
    try {
      setLoadingParticipants(true);
      const res = await api.get(`/admin-bkpsdm/laporan/sertifikat/courses/${courseId}/participants`);
      const participants = res.data?.data?.participants || [];
      setCourseParticipants(participants);
      return participants;
    } catch (err) {
      console.error('Gagal mengambil daftar peserta pelatihan:', err);
      setCourseParticipants([]);
      return [];
    } finally {
      setLoadingParticipants(false);
    }
  };

  const fetchCoursesForImport = async (preferredCourseId = null) => {
    try {
      setLoadingImportCourses(true);
      const res = await api.get('/admin-bkpsdm/laporan/sertifikat/courses-for-import');
      const list = (res.data?.data || []).filter((c) => c.is_tte !== false);
      setCoursesForImport(list);
      if (list.length > 0) {
        const matched = preferredCourseId ? list.find(c => String(c.pembelajaran_id) === String(preferredCourseId)) : null;
        const initialCourseId = matched ? matched.pembelajaran_id : list[0].pembelajaran_id;
        setSelectedImportCourse(initialCourseId);
        await fetchCourseParticipants(initialCourseId);
      }
    } catch (err) {
      console.error('Gagal mengambil daftar kursus untuk impor:', err);
    } finally {
      setLoadingImportCourses(false);
    }
  };

  const handleSelectImportCourse = async (courseId) => {
    setSelectedImportCourse(courseId);
    const newParticipants = await fetchCourseParticipants(courseId);
    if (extractedPdfList.length > 0) {
      const updated = matchFilesWithParticipants(extractedPdfList, newParticipants);
      setExtractedPdfList(updated);
    }
  };

  const extractNipFromFilename = (filename) => {
    const cleanName = filename.replace(/\.[^/.]+$/, '').trim();
    // 1. Pola standar: [NIP] atau [NIP]_sign (8 sampai 21 digit, kompatibel mundur dengan _signed)
    const matchStrict = cleanName.match(/^([0-9]{8,21})(?:_(?:sign|signed))*\s*(?:\(\d+\)|_\d+)?$/i);
    if (matchStrict) return matchStrict[1];

    // 2. Pola batas digit numerik (aman terhadap pemisah underscore '_')
    const matchBoundary = cleanName.match(/(?:^|\D)([0-9]{8,21})(?!\d)/);
    if (matchBoundary) return matchBoundary[1];

    // 3. Fallback digit berurutan
    const matchDigits = cleanName.match(/([0-9]{8,21})/);
    return matchDigits ? matchDigits[1] : null;
  };

  const matchFilesWithParticipants = (pdfEntries, participants) => {
    const participantMap = new Map();
    participants.forEach((p) => {
      const clean = (p.clean_nip || p.nip || '').replace(/[^0-9]/g, '');
      if (clean) participantMap.set(clean, p);
    });

    return pdfEntries.map((entry) => {
      const detectedNip = entry.extracted_nip || extractNipFromFilename(entry.filename);
      const cleanDetectedNip = detectedNip ? detectedNip.replace(/[^0-9]/g, '') : null;
      const matched = cleanDetectedNip ? participantMap.get(cleanDetectedNip) : null;

      return {
        ...entry,
        extracted_nip: detectedNip,
        is_matched: !!matched,
        participant: matched || null,
        error_reason: !matched
          ? (detectedNip ? 'NIP tidak terdaftar pada peserta pelatihan ini' : 'Nomor NIP tidak terdeteksi dari nama berkas')
          : null,
      };
    });
  };

  const handleProcessFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const zipFile = files.find((f) => f.name.toLowerCase().endsWith('.zip'));

    if (zipFile) {
      try {
        setIsExtractingZip(true);
        setExtractedPdfList([]);
        const zip = new JSZip();
        const loadedZip = await zip.loadAsync(zipFile);

        const pdfKeys = Object.keys(loadedZip.files).filter((path) => {
          const item = loadedZip.files[path];
          const lower = path.toLowerCase();
          const basename = lower.split('/').pop().split('\\').pop();
          return !item.dir && lower.endsWith('.pdf') && !lower.includes('__macosx') && !basename.startsWith('.');
        });

        if (pdfKeys.length === 0) {
          adminSwalFire({
            title: 'Tidak Ada Berkas PDF',
            text: 'Arsip ZIP yang dipilih tidak memuat berkas berekstensi .pdf di dalamnya.',
            icon: 'warning',
          });
          return;
        }

        if (pdfKeys.length > MAX_IMPORT_CERTIFICATES) {
          adminSwalFire({
            title: `Maksimal ${MAX_IMPORT_CERTIFICATES} File Sertifikat`,
            text: `Arsip ZIP berisi ${pdfKeys.length} berkas sertifikat PDF. Batas impor maksimal ${MAX_IMPORT_CERTIFICATES} berkas per ZIP agar seluruh sertifikat dapat diproses.`,
            icon: 'warning',
          });
          return;
        }

        setExtractionProgress({ current: 0, total: pdfKeys.length });
        const extracted = [];

        for (let i = 0; i < pdfKeys.length; i++) {
          const key = pdfKeys[i];
          const zipEntry = loadedZip.files[key];
          const blob = await zipEntry.async('blob');
          const rawFilename = key.split('/').pop().split('\\').pop();
          const cleanFilename = rawFilename.trim().replace(/[\r\n"']/g, '');
          const pdfFile = new File([blob], cleanFilename, { type: 'application/pdf' });
          const detectedNip = extractNipFromFilename(cleanFilename);

          extracted.push({
            file: pdfFile,
            filename: cleanFilename,
            extracted_nip: detectedNip,
          });

          if ((i + 1) % 5 === 0 || i + 1 === pdfKeys.length) {
            setExtractionProgress({ current: i + 1, total: pdfKeys.length });
          }
        }

        const matchedResults = matchFilesWithParticipants(extracted, courseParticipants);
        setExtractedPdfList(matchedResults);
      } catch (err) {
        console.error('Gagal mengekstrak berkas ZIP di browser:', err);
        adminSwalFire({
          title: 'Ekstraksi ZIP Gagal',
          text: 'Gagal mengekstrak berkas ZIP di peramban. Pastikan berkas arsip valid atau gunakan berkas PDF langsung.',
          icon: 'error',
        });
      } finally {
        setIsExtractingZip(false);
      }
    } else {
      const pdfFiles = files.filter((f) => f.name.toLowerCase().endsWith('.pdf'));
      if (pdfFiles.length === 0) {
        adminSwalFire({
          title: 'Format Berkas Tidak Sesuai',
          text: 'Silakan pilih berkas arsip .ZIP atau kumpulan berkas .PDF.',
          icon: 'warning',
        });
        return;
      }

      if (pdfFiles.length > MAX_IMPORT_CERTIFICATES) {
        setExtractedPdfList([]);
        adminSwalFire({
          title: `Maksimal ${MAX_IMPORT_CERTIFICATES} File Sertifikat`,
          text: `Anda memilih ${pdfFiles.length} berkas sertifikat PDF. Batas impor maksimal ${MAX_IMPORT_CERTIFICATES} berkas dalam satu kali unggahan.`,
          icon: 'warning',
        });
        return;
      }

      const pdfEntries = pdfFiles.map((f) => ({
        file: f,
        filename: f.name,
        extracted_nip: extractNipFromFilename(f.name),
      }));

      const matchedResults = matchFilesWithParticipants(pdfEntries, courseParticipants);
      setExtractedPdfList(matchedResults);
    }
  };

  const handleOpenImportModal = () => {
    setIsImportModalOpen(true);
    setSelectedUploadFiles([]);
    setExtractedPdfList([]);
    const preferredId = (selectedKpkCourse && selectedKpkCourse !== 'all') ? selectedKpkCourse : null;
    fetchCoursesForImport(preferredId);
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleProcessFiles(files);
    }
    // Reset file input agar memilih ulang berkas yang sama tetap memicu event onChange
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleProcessFiles(files);
    }
  };

  const handleSubmitImport = async (e) => {
    e.preventDefault();
    if (!selectedImportCourse) {
      adminSwalFire({
        title: 'Pilih Pelatihan',
        text: 'Silakan pilih pelatihan target terlebih dahulu.',
        icon: 'warning',
      });
      return;
    }

    const matchedItems = extractedPdfList.filter((item) => item.is_matched);

    if (matchedItems.length === 0) {
      adminSwalFire({
        title: 'Tidak Ada Berkas yang Cocok',
        text: 'Tidak ada berkas PDF yang sesuai dengan NIP peserta terdaftar pada pelatihan ini.',
        icon: 'warning',
      });
      return;
    }

    if (matchedItems.length > MAX_IMPORT_CERTIFICATES) {
      adminSwalFire({
        title: `Maksimal ${MAX_IMPORT_CERTIFICATES} File Sertifikat`,
        text: `Jumlah berkas siap kirim (${matchedItems.length}) melebihi batas maksimal ${MAX_IMPORT_CERTIFICATES} file per proses impor.`,
        icon: 'warning',
      });
      return;
    }

    const confirmResult = await adminSwalFire({
      title: 'Kirim Sertifikat ke Peserta?',
      text: `Sistem akan mengirimkan ${matchedItems.length} berkas sertifikat yang cocok dengan NIP peserta langsung ke akun masing-masing peserta.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: `Kirim ke ${matchedItems.length} Peserta`,
      cancelButtonText: 'Batal',
    });

    if (!confirmResult.isConfirmed) return;

    const chunks = [];
    for (let i = 0; i < matchedItems.length; i += IMPORT_UPLOAD_CHUNK_SIZE) {
      chunks.push(matchedItems.slice(i, i + IMPORT_UPLOAD_CHUNK_SIZE));
    }

    let aggregatedTotal = 0;
    let aggregatedSuccess = 0;
    let aggregatedFailed = 0;
    let aggregatedBaru = 0;
    let aggregatedDiperbarui = 0;
    const aggregatedSuccesses = [];
    const aggregatedFailures = [];
    let lastSummaryTitle = '';
    let completedChunks = 0;

    try {
      setIsUploadingImport(true);
      setImportUploadProgress({ current: 0, total: matchedItems.length, chunk: 0, totalChunks: chunks.length });

      for (let chunkIdx = 0; chunkIdx < chunks.length; chunkIdx++) {
        const chunk = chunks[chunkIdx];
        setImportUploadProgress({
          current: Math.min(chunkIdx * IMPORT_UPLOAD_CHUNK_SIZE, matchedItems.length),
          total: matchedItems.length,
          chunk: chunkIdx + 1,
          totalChunks: chunks.length,
        });

        const formData = new FormData();
        formData.append('pembelajaran_id', selectedImportCourse);

        chunk.forEach((item) => {
          formData.append('files[]', item.file, item.filename);
        });

        const res = await api.post('/admin-bkpsdm/laporan/sertifikat/import-tte', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        const data = res.data || {};
        completedChunks++;

        aggregatedTotal += data.total_files ?? data.summary?.total_diproses ?? chunk.length;
        aggregatedSuccess += data.success_count ?? data.summary?.total_berhasil ?? 0;
        aggregatedFailed += data.failed_count ?? data.summary?.total_gagal ?? (data.failures?.length || 0);
        aggregatedBaru += data.summary?.berhasil_baru ?? 0;
        aggregatedDiperbarui += data.summary?.berhasil_diperbarui ?? 0;
        if (data.summary?.judul_pembelajaran) {
          lastSummaryTitle = data.summary.judul_pembelajaran;
        }
        if (Array.isArray(data.successes)) {
          aggregatedSuccesses.push(...data.successes);
        }
        if (Array.isArray(data.failures)) {
          aggregatedFailures.push(...data.failures);
        }

        setImportUploadProgress({
          current: Math.min((chunkIdx + 1) * IMPORT_UPLOAD_CHUNK_SIZE, matchedItems.length),
          total: matchedItems.length,
          chunk: chunkIdx + 1,
          totalChunks: chunks.length,
        });
      }

      const mergedResult = {
        status: aggregatedFailed === 0 ? 'success' : (aggregatedSuccess > 0 ? 'completed_with_warnings' : 'failed'),
        message: `Proses impor selesai: ${aggregatedSuccess} berkas berhasil diproses, ${aggregatedFailed} gagal.`,
        total_files: aggregatedTotal,
        success_count: aggregatedSuccess,
        failed_count: aggregatedFailed,
        summary: {
          pembelajaran_id: selectedImportCourse,
          judul_pembelajaran: lastSummaryTitle,
          total_diproses: aggregatedTotal,
          berhasil_baru: aggregatedBaru,
          berhasil_diperbarui: aggregatedDiperbarui,
          total_berhasil: aggregatedSuccess,
          total_gagal: aggregatedFailed,
        },
        successes: aggregatedSuccesses,
        failures: aggregatedFailures,
      };

      setIsImportModalOpen(false);
      setExtractedPdfList([]);
      setImportSummaryResult(mergedResult);
      setIsSummaryModalOpen(true);

      // Refresh data tabel laporan peserta
      fetchReports(currentPage);
    } catch (err) {
      console.error('Gagal mengirim berkas sertifikat TTE:', err);
      if (completedChunks > 0) {
        fetchReports(currentPage);
      }
      const msg = err.response?.data?.message || 'Terjadi kesalahan saat mengunggah berkas TTE.';
      adminSwalFire({
        title: 'Pengiriman Gagal',
        text: completedChunks > 0
          ? `${completedChunks} dari ${chunks.length} batch sudah terkirim, namun proses terhenti: ${msg}`
          : msg,
        icon: 'error',
      });
    } finally {
      setIsUploadingImport(false);
      setImportUploadProgress({ current: 0, total: 0, chunk: 0, totalChunks: 0 });
    }
  };

  const handleDownloadFailureCsv = () => {
    if (!importSummaryResult?.failures || importSummaryResult.failures.length === 0) return;

    const headers = ['Nama Berkas', 'NIP Terdeteksi', 'Kode Kesalahan', 'Alasan'];
    const rows = importSummaryResult.failures.map(f => [
      `"${(f.filename || '').replace(/"/g, '""')}"`,
      `"${(f.extracted_nip || '-').replace(/"/g, '""')}"`,
      `"${(f.error_code || '').replace(/"/g, '""')}"`,
      `"${(f.reason || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Daftar_Gagal_Import_TTE_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleShowReviewModal = (personName, nip, course, ulasan) => {
    if (!ulasan) return;
    adminSwalFire({
      title: 'Ulasan & Evaluasi Peserta',
      html: `
        <div class="text-left space-y-3.5">
          <div class="p-3.5 bg-white/[0.06] rounded-2xl text-xs text-slate-200 space-y-1.5 border border-white/[0.12]">
            <p><strong class="text-white">Nama Peserta:</strong> ${personName}</p>
            <p><strong class="text-white">NIP:</strong> <span class="font-mono">${nip}</span></p>
            <p><strong class="text-white">Pelatihan:</strong> ${course}</p>
            <div class="flex items-center gap-1.5 pt-1">
              <strong class="text-white">Penilaian:</strong>
              <span class="px-2 py-0.5 bg-amber-400/20 text-amber-200 border border-amber-300/35 rounded-lg font-bold">Skor: ${ulasan.skor_rating || 5} / 5</span>
            </div>
          </div>
          <div class="p-4 bg-amber-400/15 border border-amber-300/30 rounded-2xl text-xs text-amber-100 italic leading-relaxed">
            ${ulasan.teks_ulasan ? `"${ulasan.teks_ulasan}"` : 'Peserta memberi rating tanpa catatan tertulis.'}
          </div>
        </div>
      `,
      icon: 'info',
      confirmButtonText: 'Tutup'
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Lulus':
      case 'Selesai':
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-50 border border-green-200 text-green-700">Lulus</span>;
      case 'Menunggu Post Test':
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800">Menunggu Post Test</span>;
      case 'Sedang Berjalan':
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-orange-50 border border-orange-200 text-orange-700">Sedang Berjalan</span>;
      case 'Belum Mulai':
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-50 border border-red-200 text-red-700">Belum Mulai</span>;
      default:
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gray-50 border border-gray-200 text-gray-700">{status}</span>;
    }
  };

  const getProgressBarColor = (progress) => {
    if (progress === 100) return 'bg-emerald-500';
    if (progress >= 50) return 'bg-orange-400';
    return 'bg-red-500';
  };

  // Dynamic calculations
  const totalPesertaAktif = (pesertaStats.total_peserta ?? paginationMeta.total) || reports.length;
  const avgProgres = pesertaStats.progres_rata_rata !== undefined
    ? `${pesertaStats.progres_rata_rata}%`
    : (reports.length > 0 ? `${Math.round(reports.reduce((acc, r) => acc + (r.progress || 0), 0) / reports.length)}%` : '0%');
  const sertifikatTerbitCount = pesertaStats.sertifikat_terbit ?? reports.filter(r => r.hasCertificate).length;
  const tingkatKelulusan = pesertaStats.tingkat_kelulusan !== undefined
    ? `${pesertaStats.tingkat_kelulusan}%`
    : (reports.length > 0 ? `${Math.round((reports.filter(r => r.status === 'Lulus').length / reports.length) * 100)}%` : '0%');

  if (loading && reports.length === 0) return <AdminLoadingSkeleton />;

  return (
    <div
      data-admin-theme={theme}
      className="min-h-screen text-slate-100 flex font-sk-modernist admin-dashboard-container relative overflow-x-hidden selection:bg-teal-500/30 selection:text-teal-200"
    >
      <AdminBkpsdmBackground />

      <AdminSidebar
        activeMenu="monitoring-reports"
        onNavigate={onNavigate}
        onLogout={onLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      <div className={`flex-1 flex flex-col min-h-screen w-full relative z-10 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'lg:ml-28' : 'lg:ml-72'}`}>
        <AdminHeader setIsOpen={setIsSidebarOpen} onNavigate={onNavigate} />

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto">

          {/* Subheader Hero Card */}
          <div style={{ '--enter-delay': '0ms' }} className="admin-motion-enter mb-6 sm:mb-8 backdrop-blur-[16px] bg-slate-900/65 rounded-3xl p-5 sm:p-6 border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm text-slate-200 font-sk-modernist leading-relaxed">
                Pantau aktivitas belajar, progres peserta, evaluasi mutu, dan ulasan kepuasan pelatihan ASN.
              </p>
            </div>
          </div>

          {/* Switcher Tab: Peserta vs Ulasan vs Validasi QR vs Teknis */}
          <div style={{ '--enter-delay': '45ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-2xl p-2 border border-white/[0.08] shadow-lg mb-6 flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTabReport('peserta')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-urbanist transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTabReport === 'peserta'
                ? 'bg-teal-500 text-slate-950 shadow-[0_0_20px_rgba(20,184,166,0.5)] border border-teal-300'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
            >
              <Users className="w-4 h-4" />
              <span>Laporan Progres Peserta</span>
              <span className={`px-2 py-0.5 text-xs rounded-full font-bold ${activeTabReport === 'peserta' ? 'bg-slate-950/20 text-slate-950' : 'bg-white/10 text-slate-300'
                }`}>
                {totalPesertaAktif}
              </span>
            </button>
            <button
              onClick={() => setActiveTabReport('ulasan')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-urbanist transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTabReport === 'ulasan'
                ? 'bg-teal-500 text-slate-950 shadow-[0_0_20px_rgba(20,184,166,0.5)] border border-teal-300'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
            >
              <Star className={`w-4 h-4 ${activeTabReport === 'ulasan' ? 'fill-slate-950 text-slate-950' : 'fill-amber-400 text-amber-400'}`} />
              <span>Ulasan & Evaluasi Mutu Pelatihan</span>
              <span className={`px-2 py-0.5 text-xs rounded-full font-bold ${activeTabReport === 'ulasan' ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                {ulasanStats.total_ulasan || 0}
              </span>
            </button>
            <button
              onClick={() => setActiveTabReport('validasi')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-urbanist transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTabReport === 'validasi'
                ? 'bg-teal-500 text-slate-950 shadow-[0_0_20px_rgba(20,184,166,0.5)] border border-teal-300'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
            >
              <QrCode className="w-4 h-4" />
              <span>Audit Validasi & Scan QR</span>
              <span className={`px-2 py-0.5 text-xs rounded-full font-bold ${activeTabReport === 'validasi' ? 'bg-slate-950/20 text-slate-950' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}>
                {validasiStats.total_validasi || 0}
              </span>
            </button>
            <button
              onClick={() => setActiveTabReport('teknis')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-urbanist transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${activeTabReport === 'teknis'
                ? 'bg-teal-500 text-slate-950 shadow-[0_0_20px_rgba(20,184,166,0.5)] border border-teal-300'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
            >
              <Headphones className="w-4 h-4" />
              <span>Laporan Teknis</span>
              <span className={`px-2 py-0.5 text-xs rounded-full font-bold ${activeTabReport === 'teknis' ? 'bg-slate-950/20 text-slate-950' : 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                }`}>
                {teknisStats.total_aduan || 0}
              </span>
            </button>
          </div>

          {/* Stat Cards - Peserta Tab */}
          {activeTabReport === 'peserta' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <StatCard
                title="TOTAL PESERTA AKTIF"
                value={totalPesertaAktif}
                icon={Users}
                delay={70}
              />
              <StatCard
                title="PROGRES RATA-RATA"
                value={avgProgres}
                icon={TrendingUp}
                delay={105}
              />
              <StatCard
                title="SERTIFIKAT TERBIT"
                value={sertifikatTerbitCount}
                icon={Award}
                delay={140}
              />
              <StatCard
                title="TINGKAT KELULUSAN (%)"
                value={tingkatKelulusan}
                icon={CheckCircle}
                delay={175}
              />
            </div>
          )}

          {/* Stat Cards - Ulasan Tab */}
          {activeTabReport === 'ulasan' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <StatCard
                title="TOTAL ULASAN MASUK"
                value={ulasanStats.total_ulasan}
                icon={MessageSquare}
                delay={40}
              />
              <StatCard
                title="RATA-RATA KEPUASAN"
                value={ulasanStats.rata_rata_rating ? `${ulasanStats.rata_rata_rating} / 5` : '0.0'}
                icon={Star}
                delay={75}
              />
              <StatCard
                title="INDEKS PUAS (>= Skor 4)"
                value={`${ulasanStats.persen_puas || 0}%`}
                icon={ThumbsUp}
                delay={110}
              />
              <StatCard
                title="PELATIHAN TERULAS"
                value={ulasanStats.pelatihan_terulas ?? new Set(ulasanList.map(u => u.pembelajaran?.pembelajaran_id).filter(Boolean)).size}
                icon={BookOpen}
                delay={145}
              />
            </div>
          )}

          {/* Stat Cards - Validasi Tab */}
          {activeTabReport === 'validasi' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <StatCard
                title="TOTAL PEMINDAIAN (SCAN)"
                value={validasiStats.total_validasi}
                icon={QrCode}
                delay={40}
              />
              <StatCard
                title="SERTIFIKAT TERVALIDASI"
                value={validasiStats.sertifikat_unik}
                icon={ShieldCheck}
                delay={75}
              />
              <StatCard
                title="VERIFIKASI HARI INI"
                value={validasiStats.validasi_hari_ini}
                icon={Calendar}
                delay={110}
              />
              <StatCard
                title="STATUS ARSIP"
                value="Terverifikasi QR"
                icon={CheckCircle}
                delay={145}
              />
            </div>
          )}

          {/* Stat Cards - Teknis Tab */}
          {activeTabReport === 'teknis' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <StatCard
                title="TOTAL ADUAN TEKNIS"
                value={teknisStats.total_aduan || 0}
                icon={Headphones}
                delay={40}
              />
              <StatCard
                title="ADUAN TERBUKA"
                value={teknisStats.terbuka || 0}
                icon={AlertCircle}
                delay={75}
              />
              <StatCard
                title="SEDANG DIPROSES"
                value={teknisStats.diproses || 0}
                icon={RefreshCw}
                delay={110}
              />
              <StatCard
                title="SELESAI DITANGANI"
                value={teknisStats.selesai || 0}
                icon={CheckCircle}
                delay={145}
              />
            </div>
          )}

          {/* Main Card Container */}
          <div style={{ '--enter-delay': '180ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] overflow-hidden mb-8">
            <div className="p-4 sm:p-5 border-b border-white/[0.08] flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-slate-950/35">
              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                {activeTabReport !== 'validasi' && activeTabReport !== 'teknis' && (
                  <select
                    value={selectedKomunitas}
                    onChange={(e) => setSelectedKomunitas(e.target.value)}
                    className="bg-[#1e293b]/90 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-400/50 backdrop-blur-md w-full sm:w-auto cursor-pointer"
                  >
                    <option value="" className="bg-[#1e293b] text-white">Semua Komunitas</option>
                    {komunitasList.map(k => (
                      <option key={k.komunitas_id} value={k.komunitas_id} className="bg-[#1e293b] text-white">{k.nama_komunitas}</option>
                    ))}
                  </select>
                )}

                {activeTabReport === 'ulasan' && (
                  <select
                    value={selectedRatingFilter}
                    onChange={(e) => setSelectedRatingFilter(e.target.value)}
                    className="bg-[#1e293b]/90 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-400/50 backdrop-blur-md w-full sm:w-auto cursor-pointer"
                  >
                    <option value="" className="bg-[#1e293b] text-white">Semua Rating</option>
                    <option value="5" className="bg-[#1e293b] text-white">5 Bintang</option>
                    <option value="4" className="bg-[#1e293b] text-white">4 Bintang</option>
                    <option value="3" className="bg-[#1e293b] text-white">3 Bintang</option>
                    <option value="2" className="bg-[#1e293b] text-white">2 Bintang</option>
                    <option value="1" className="bg-[#1e293b] text-white">1 Bintang</option>
                  </select>
                )}

                {activeTabReport === 'teknis' && (
                  <>
                    <select
                      value={selectedRoleFilter}
                      onChange={(e) => setSelectedRoleFilter(e.target.value)}
                      className="bg-[#1e293b]/90 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-400/50 backdrop-blur-md w-full sm:w-auto cursor-pointer"
                    >
                      <option value="" className="bg-[#1e293b] text-white">Semua Pelapor</option>
                      <option value="peserta" className="bg-[#1e293b] text-white">Peserta</option>
                      <option value="admin_komunitas" className="bg-[#1e293b] text-white">Admin Komunitas</option>
                    </select>

                    <select
                      value={selectedStatusFilter}
                      onChange={(e) => setSelectedStatusFilter(e.target.value)}
                      className="bg-[#1e293b]/90 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-400/50 backdrop-blur-md w-full sm:w-auto cursor-pointer"
                    >
                      <option value="" className="bg-[#1e293b] text-white">Semua Status</option>
                      <option value="terbuka" className="bg-[#1e293b] text-white">Terbuka (Menunggu)</option>
                      <option value="diproses" className="bg-[#1e293b] text-white">Sedang Diproses</option>
                      <option value="selesai" className="bg-[#1e293b] text-white">Selesai</option>
                    </select>
                  </>
                )}

                <div className="relative w-full sm:w-72">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={
                      activeTabReport === 'peserta'
                        ? "Cari Nama / NIP..."
                        : activeTabReport === 'ulasan'
                          ? "Cari Peserta / Pelatihan / Kata Kunci..."
                          : activeTabReport === 'validasi'
                            ? "Cari No. Sertifikat / Nama / NIP / IP..."
                            : "Cari Subjek / Aduan / Nama / NIP..."
                    }
                    className="w-full bg-[#1e293b]/80 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400/50 backdrop-blur-md"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm font-urbanist transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] shrink-0 w-full sm:w-auto cursor-pointer"
                >
                  Cari
                </button>
              </form>

              {activeTabReport === 'teknis' && (
                <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedStatusFilter('');
                      setSelectedRoleFilter('');
                      fetchTeknisReports(1);
                    }}
                    className="bg-white/10 hover:bg-white/20 text-slate-200 border border-white/20 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer"
                    title="Reset Filter & Muat Ulang"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Reset Filter</span>
                  </button>
                </div>
              )}

              {activeTabReport === 'ulasan' && (
                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
                  <button
                    type="button"
                    onClick={handleExportUlasan}
                    disabled={exportingUlasan || loadingUlasan}
                    className="bg-white/10 hover:bg-white/20 text-teal-300 border border-teal-400/40 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-urbanist transition-all flex items-center gap-2 shrink-0 justify-center w-full sm:w-auto cursor-pointer shadow-sm"
                    title="Ekspor data ulasan peserta sesuai filter aktif ke berkas CSV"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{exportingUlasan ? 'Mengekspor...' : 'Ekspor CSV'}</span>
                  </button>
                </div>
              )}

              {activeTabReport === 'peserta' && (
                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                  <button
                    onClick={handleExport}
                    className="bg-white/10 hover:bg-white/20 text-teal-300 border border-teal-400/40 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-urbanist transition-all flex items-center gap-2 shrink-0 justify-center flex-1 sm:flex-initial cursor-pointer shadow-sm"
                    title="Ekspor rekap tabular seluruh data peserta ke berkas CSV"
                  >
                    <Download className="w-4 h-4" />
                    Ekspor CSV
                  </button>
                  <button
                    onClick={handleOpenExportKpkModal}
                    className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm font-urbanist transition-all flex items-center gap-2 shrink-0 justify-center shadow-[0_0_20px_rgba(20,184,166,0.35)] flex-1 sm:flex-initial cursor-pointer"
                    title="Ekspor seluruh berkas sertifikat khusus kursus ber-TTE (KPK, Perbendaharaan, BLUD) dalam arsip ZIP berbasis NIP"
                  >
                    <FileArchive className="w-4 h-4 text-slate-950" />
                    Ekspor Sertifikat Ber-TTE (.ZIP)
                  </button>
                  <button
                    onClick={handleOpenImportModal}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm font-urbanist transition-all flex items-center gap-2 shrink-0 justify-center shadow-[0_0_20px_rgba(16,185,129,0.35)] flex-1 sm:flex-initial cursor-pointer"
                    title="Impor kumpulan berkas sertifikat ber-TTE B-Sign (ZIP atau Multi-PDF)"
                  >
                    <Upload className="w-4 h-4 text-slate-950" />
                    Import Sertifikat TTE
                  </button>
                </div>
              )}
            </div>

            {/* Table: Laporan Peserta */}
            {activeTabReport === 'peserta' && (
              <>
                <div className="overflow-x-auto relative">
                  {tableLoading && (
                    <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-10 transition-opacity">
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 border border-white/20 rounded-xl shadow-lg text-sm font-medium text-teal-300">
                        <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                        Memuat data...
                      </div>
                    </div>
                  )}
                <table className="w-full text-left border-collapse min-w-[1240px]">
                  <thead>
                    <tr className="bg-slate-950/45 border-b border-white/[0.08]">
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">NAMA PESERTA / NIP</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PEMBELAJARAN</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">KOMUNITAS</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PROGRES (%)</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">STATUS POST TEST</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">SERTIFIKAT</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider text-center font-urbanist">RATING & ULASAN</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider text-center font-urbanist">PRATINJAU SERTIFIKAT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {reports.map((report) => (
                      <tr key={report.id} className="hover:bg-white/[0.05] transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-white font-urbanist mb-0.5">{report.name}</p>
                          <p className="text-xs text-slate-300">{report.nip} • {report.unitKerja}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {report.isKpk && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0" title="Kategori Kursus Antikorupsi (KPK)">
                                KPK
                              </span>
                            )}
                            <p className="font-bold text-white text-sm font-urbanist">{report.course}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-300 text-sm font-urbanist">{report.community}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-16 bg-white/10 rounded-full h-2 overflow-hidden">
                              <div className={`${getProgressBarColor(report.progress)} h-2 rounded-full`} style={{ width: `${report.progress}%` }}></div>
                            </div>
                            <span className="font-bold text-white text-sm font-urbanist">{report.progress}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(report.status)}
                        </td>
                        <td className="px-6 py-4">
                          {report.hasCertificate ? (
                            <div className="flex flex-col items-start gap-1">
                              {/* Badge Status TTE */}
                              {report.statusTte === 'signed' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                                  Ber-TTE Resmi
                                </span>
                              ) : report.statusTte === 'exported_for_tte' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                  Menunggu TTE
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-300 border border-white/20">
                                  Draft Siap
                                </span>
                              )}

                              <button
                                onClick={() => handleViewCertificate(report)}
                                className="text-teal-400 hover:text-teal-300 font-bold text-xs flex items-center gap-1.5 transition-colors mt-0.5 cursor-pointer"
                                title={report.isKpk ? `Unduh Sertifikat Berbasis NIP: ${report.nip}.pdf` : 'Unduh Sertifikat'}
                              >
                                <Award className="w-3.5 h-3.5" />
                                <span>{report.isKpk ? 'Sertifikat (NIP)' : 'Lihat Sertifikat'}</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-500 font-bold">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {report.ulasan ? (
                            <button
                              type="button"
                              onClick={() => handleShowReviewModal(report.name, report.nip, report.course, report.ulasan)}
                              className="inline-flex flex-col items-center gap-1 group cursor-pointer"
                              title="Klik untuk melihat detail ulasan"
                            >
                              <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/20 border border-amber-500/30 rounded-full text-xs font-bold text-amber-300 group-hover:bg-amber-500/30 transition-colors">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span>{report.ulasan.skor_rating}.0</span>
                                <MessageSquare className="w-3 h-3 text-amber-300 ml-0.5" />
                              </div>
                              <span className="text-[10px] text-slate-400 group-hover:text-teal-300 transition-colors">Lihat Ulasan</span>
                            </button>
                          ) : (
                            <span className="text-xs text-slate-500 font-medium">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center whitespace-nowrap">
                          {report.hasCertificate && (report.statusTte === 'signed' || !report.isKpk) ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPreviewCertificate(report)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-300 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 transition-all cursor-pointer shadow-sm"
                              title={report.isKpk ? `Pratinjau Sertifikat Ber-TTE Resmi (${report.nip}.pdf)` : 'Pratinjau Sertifikat'}
                            >
                              <Eye className="w-3.5 h-3.5 text-emerald-300" />
                              <span>Pratinjau</span>
                            </button>
                          ) : report.hasCertificate && report.statusTte !== 'signed' ? (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-semibold text-slate-400 bg-white/5 border border-white/10 cursor-not-allowed"
                              title="Sertifikat masih dalam proses / menunggu TTE B-Sign BSrE"
                            >
                              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                              <span>Belum TTE</span>
                            </span>
                          ) : (
                            <span className="text-slate-500 font-bold">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {reports.length === 0 && (
                      <tr>
                        <td colSpan="8" className="px-6 py-8 text-center text-slate-300">
                          {searchTerm ? 'Tidak ada laporan peserta yang sesuai dengan pencarian.' : 'Belum ada data progres peserta yang tercatat.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            <TablePagination
              currentPage={currentPage}
              lastPage={paginationMeta.last_page}
              total={paginationMeta.total}
              from={paginationMeta.from}
              to={paginationMeta.to}
              itemLabel="data peserta"
              loading={tableLoading}
              onPageChange={setCurrentPage}
            />
          </>
            )}

          {/* Table: Ulasan & Feedback Mutu Pelatihan */}
          {activeTabReport === 'ulasan' && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1100px]">
                  <thead>
                    <tr className="bg-slate-950/45 border-b border-white/[0.08]">
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PESERTA</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PELATIHAN & KOMUNITAS</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PENILAIAN RATING</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">ULASAN PESERTA</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">TANGGAL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {loadingUlasan ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center text-slate-300" role="status">
                          <div className="flex items-center justify-center gap-2">
                            <RefreshCw className="w-5 h-5 text-teal-400 animate-spin" />
                            <span>Memuat data ulasan mutu pelatihan...</span>
                          </div>
                        </td>
                      </tr>
                    ) : ulasanError ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center">
                          <div role="alert" className="max-w-md mx-auto space-y-2">
                            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" aria-hidden="true" />
                            <p className="font-bold text-white text-sm font-urbanist">Gagal Memuat Ulasan</p>
                            <p className="text-xs text-slate-300">{ulasanError}</p>
                            <button
                              type="button"
                              onClick={() => fetchUlasanReports(ulasanPagination.current_page || 1)}
                              className="mt-1 min-h-11 lg:min-h-9 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold font-urbanist transition-all cursor-pointer shadow-sm"
                            >
                              Coba Lagi
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : ulasanList.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center text-slate-300">
                          <div className="max-w-md mx-auto text-center space-y-2">
                            <Star className="w-8 h-8 text-amber-400 mx-auto fill-amber-500/20" aria-hidden="true" />
                            <p className="font-bold text-white text-sm font-urbanist">Belum Ada Ulasan Peserta</p>
                            <p className="text-xs text-slate-300">Data ulasan akan tampil di sini saat peserta telah menyelesaikan pelatihan dan mengisi ulasan kepuasan.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      ulasanList.map((rev) => (
                        <tr key={rev.ulasan_id} className="hover:bg-white/[0.05] transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-teal-500/20 border border-teal-500/30 text-teal-300 flex items-center justify-center font-bold text-xs shrink-0 font-urbanist">
                                {(rev.peserta?.nama_lengkap || 'P').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-bold text-white font-urbanist mb-0.5">{rev.peserta?.nama_lengkap || 'Peserta'}</p>
                                <p className="text-xs text-slate-300">{rev.peserta?.nip || '-'} • {rev.peserta?.unit_kerja || 'Pemerintah Kabupaten Buleleng'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-bold text-white text-sm font-urbanist">{rev.pembelajaran?.judul_pembelajaran || '-'}</p>
                            <span className="inline-block mt-1 text-xs text-teal-300 bg-teal-500/10 border border-teal-500/20 px-2 py-0.5 rounded-full font-medium">
                              {(!rev.pembelajaran?.nama_komunitas || rev.pembelajaran?.nama_komunitas === 'BKPSDM' || rev.pembelajaran?.nama_komunitas === 'Komunitas BKPSDM') ? '-' : rev.pembelajaran.nama_komunitas}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500/20 border border-amber-500/30 rounded-full">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${s <= rev.skor_rating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-600'
                                    }`}
                                />
                              ))}
                              <span className="text-xs font-bold text-amber-300 ml-1">
                                {rev.skor_rating}.0
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 max-w-md">
                            <div className="p-3 bg-white/[0.04] rounded-xl border border-white/10 text-xs text-slate-200 italic leading-relaxed">
                              {rev.teks_ulasan ? `"${rev.teks_ulasan}"` : 'Peserta memberi rating tanpa catatan tertulis.'}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-300 whitespace-nowrap">
                            {rev.dikirim_pada
                              ? new Date(rev.dikirim_pada).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })
                              : '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <TablePagination
                currentPage={ulasanPagination.current_page}
                lastPage={ulasanPagination.last_page}
                total={ulasanPagination.total}
                from={ulasanPagination.from}
                to={ulasanPagination.to}
                itemLabel="ulasan"
                loading={loadingUlasan}
                onPageChange={(page) => fetchUlasanReports(page)}
              />
            </>
          )}

          {/* Table: Riwayat Validasi & Scan QR Sertifikat */}
          {activeTabReport === 'validasi' && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1100px]">
                  <thead>
                    <tr className="bg-slate-950/45 border-b border-white/[0.08]">
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">WAKTU PEMINDAIAN</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">NOMOR SERTIFIKAT</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PENERIMA</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PELATIHAN</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PERANGKAT & IP</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider text-center font-urbanist">STATUS</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider text-center font-urbanist">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {loadingValidasi ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-12 text-center text-slate-300" role="status">
                          <div className="flex items-center justify-center gap-2">
                            <RefreshCw className="w-5 h-5 text-teal-400 animate-spin" />
                            <span>Memuat data riwayat validasi sertifikat...</span>
                          </div>
                        </td>
                      </tr>
                    ) : validasiError ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-12 text-center">
                          <div role="alert" className="max-w-md mx-auto space-y-2">
                            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" aria-hidden="true" />
                            <p className="font-bold text-white text-sm font-urbanist">Gagal Memuat Riwayat Validasi</p>
                            <p className="text-xs text-slate-300">{validasiError}</p>
                            <button
                              type="button"
                              onClick={() => fetchValidasiReports(validasiPagination.current_page || 1)}
                              className="mt-1 min-h-11 lg:min-h-9 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold font-urbanist transition-all cursor-pointer shadow-sm"
                            >
                              Coba Lagi
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : validasiList.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-12 text-center text-slate-300">
                          <div className="max-w-md mx-auto text-center space-y-2">
                            <QrCode className="w-8 h-8 text-emerald-400 mx-auto" aria-hidden="true" />
                            <p className="font-bold text-white text-sm font-urbanist">Belum Ada Riwayat Pemindaian QR</p>
                            <p className="text-xs text-slate-300">Setiap kali QR Code pada sertifikat dipindai atau diverifikasi via tautan publik, data log pemindaian otomatis tersimpan di sini.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      validasiList.map((log) => {
                        const recipientName = log.sertifikat?.nama_lengkap_snapshot || log.sertifikat?.pendaftaran?.pengguna?.nama_lengkap || '-';
                        const recipientNip = log.sertifikat?.nip_snapshot || log.sertifikat?.pendaftaran?.pengguna?.nip || '-';
                        const courseTitle = log.sertifikat?.pendaftaran?.pembelajaran?.judul_pembelajaran || '-';
                        const isMobile = log.perangkat === 'Mobile';
                        const isTablet = log.perangkat === 'Tablet';

                        return (
                          <tr key={log.id} className="hover:bg-white/[0.05] transition-colors">
                            <td className="px-6 py-4 text-xs text-slate-300 whitespace-nowrap">
                              <p className="font-bold text-white font-urbanist">
                                {log.scanned_at ? new Date(log.scanned_at).toLocaleDateString('id-ID', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric'
                                }) : '-'}
                              </p>
                              <p className="text-slate-400">
                                {log.scanned_at ? new Date(log.scanned_at).toLocaleTimeString('id-ID', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit'
                                }) + ' WITA' : '-'}
                              </p>
                            </td>

                            <td className="px-6 py-4">
                              <span className="font-mono text-xs font-bold text-teal-300 bg-teal-500/20 border border-teal-500/30 px-2.5 py-1 rounded-lg inline-block">
                                {log.nomor_sertifikat}
                              </span>
                              {log.sertifikat?.verification_code && (
                                <p className="text-[11px] text-slate-400 font-mono mt-1 truncate max-w-[180px]" title={log.sertifikat.verification_code}>
                                  Kode: {log.sertifikat.verification_code.substring(0, 16)}...
                                </p>
                              )}
                            </td>

                            <td className="px-6 py-4">
                              <p className="font-bold text-white text-sm font-urbanist mb-0.5">{recipientName}</p>
                              <p className="text-xs text-slate-300 font-mono">NIP. {recipientNip}</p>
                            </td>

                            <td className="px-6 py-4 max-w-xs">
                              <p className="font-bold text-white text-sm font-urbanist line-clamp-2">{courseTitle}</p>
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex items-center gap-1.5 mb-1">
                                {isMobile ? (
                                  <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                                ) : isTablet ? (
                                  <Tablet className="w-3.5 h-3.5 text-purple-400" />
                                ) : (
                                  <Laptop className="w-3.5 h-3.5 text-slate-400" />
                                )}
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isMobile ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : isTablet ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-white/10 text-slate-300 border border-white/20'
                                  }`}>
                                  {log.perangkat || 'Desktop'}
                                </span>
                              </div>
                              <p className="text-xs font-mono text-slate-300">{log.ip_address || '-'}</p>
                            </td>

                            <td className="px-6 py-4 text-center">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 border border-emerald-500/30 text-emerald-300">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                Terverifikasi
                              </span>
                            </td>

                            <td className="px-6 py-4 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-2">
                                <a
                                  href={`/validasi-sertifikat/${log.sertifikat?.verification_code || encodeURIComponent(log.nomor_sertifikat)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-300 hover:text-teal-200 bg-teal-500/10 hover:bg-teal-500/20 px-2.5 py-1.5 rounded-xl border border-teal-500/30 transition-all cursor-pointer"
                                  title="Buka Halaman Verifikasi Publik"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Cek Verifikasi</span>
                                </a>
                                {log.sertifikat_id && (
                                  <button
                                    type="button"
                                    onClick={() => handleViewCertificate({ certificateId: log.sertifikat_id })}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-xl border border-white/20 transition-all cursor-pointer"
                                    title="Unduh Berkas PDF Asli"
                                  >
                                    <Award className="w-3.5 h-3.5 text-teal-300" />
                                    <span>Unduh PDF</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <TablePagination
                currentPage={validasiPagination.current_page}
                lastPage={validasiPagination.last_page}
                total={validasiPagination.total}
                from={validasiPagination.from}
                to={validasiPagination.to}
                itemLabel="log scan"
                loading={loadingValidasi}
                onPageChange={(page) => fetchValidasiReports(page)}
              />
            </>
          )}

          {/* Table: Laporan Aduan Teknis (Peserta & Admin Komunitas) */}
          {activeTabReport === 'teknis' && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1100px]">
                  <thead>
                    <tr className="bg-slate-950/45 border-b border-white/[0.08]">
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider w-16 text-center font-urbanist">NO</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PELAPOR</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">TIPE PELAPOR</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">SUBJEK & KENDALA</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">WAKTU ADUAN</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider text-center font-urbanist">STATUS</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">PENANGAN</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-300 uppercase tracking-wider text-center font-urbanist">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {loadingTeknis ? (
                      <tr>
                        <td colSpan="8" className="px-6 py-12 text-center text-slate-300" role="status">
                          <div className="flex items-center justify-center gap-2">
                            <RefreshCw className="w-5 h-5 text-teal-400 animate-spin" />
                            <span>Memuat data laporan aduan teknis...</span>
                          </div>
                        </td>
                      </tr>
                    ) : teknisError ? (
                      <tr>
                        <td colSpan="8" className="px-6 py-12 text-center">
                          <div role="alert" className="max-w-md mx-auto space-y-2">
                            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" aria-hidden="true" />
                            <p className="font-bold text-white text-sm font-urbanist">Gagal Memuat Aduan Teknis</p>
                            <p className="text-xs text-slate-300">{teknisError}</p>
                            <button
                              type="button"
                              onClick={() => fetchTeknisReports(teknisPagination.current_page || 1)}
                              className="mt-1 min-h-11 lg:min-h-9 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold font-urbanist transition-all cursor-pointer shadow-sm"
                            >
                              Coba Lagi
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : teknisList.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="px-6 py-12 text-center text-slate-300">
                          <div className="max-w-md mx-auto text-center space-y-2">
                            <Headphones className="w-8 h-8 text-teal-400 mx-auto" aria-hidden="true" />
                            <p className="font-bold text-white text-sm font-urbanist">Tidak Ada Aduan Teknis</p>
                            <p className="text-xs text-slate-300">
                              {searchTerm || selectedStatusFilter || selectedRoleFilter
                                ? 'Tidak ditemukan aduan teknis yang sesuai dengan kriteria filter pencarian Anda.'
                                : 'Belum ada aduan atau tiket kendala teknis yang dikirimkan oleh Peserta maupun Admin Komunitas.'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      teknisList.map((tiket, idx) => {
                        const rowNumber = (teknisPagination.current_page - 1) * teknisPagination.per_page + idx + 1;
                        const pelapor = tiket.pelapor || {};
                        const isAdmin = pelapor.tipe_pelapor === 'admin_komunitas';

                        return (
                          <tr key={tiket.help_tiket_id} className="hover:bg-white/[0.05] transition-colors">
                            {/* NO */}
                            <td className="px-6 py-4 text-xs font-semibold text-slate-400 text-center">
                              {rowNumber}
                            </td>

                            {/* PELAPOR */}
                            <td className="px-6 py-4">
                              <p className="font-bold text-white font-urbanist text-sm mb-0.5">{pelapor.nama_lengkap}</p>
                              <p className="text-xs text-slate-300 font-mono">NIP. {pelapor.nip}</p>
                              <p className="text-xs text-slate-400 truncate max-w-[200px]" title={pelapor.unit_kerja}>
                                {pelapor.unit_kerja}
                              </p>
                            </td>

                            {/* TIPE PELAPOR */}
                            <td className="px-6 py-4">
                              {isAdmin ? (
                                <div className="flex flex-col items-start gap-1">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                    Admin Komunitas
                                  </span>
                                  {pelapor.nama_komunitas && pelapor.nama_komunitas !== '-' && (
                                    <span className="text-[11px] text-slate-300 font-medium truncate max-w-[150px]" title={pelapor.nama_komunitas}>
                                      {pelapor.nama_komunitas}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                  Peserta
                                </span>
                              )}
                            </td>

                            {/* SUBJEK & KENDALA */}
                            <td className="px-6 py-4 max-w-xs sm:max-w-sm">
                              <p className="font-bold text-white font-urbanist text-sm mb-1 line-clamp-1" title={tiket.subjek}>
                                {tiket.subjek}
                              </p>
                              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed" title={tiket.deskripsi}>
                                {tiket.deskripsi}
                              </p>
                            </td>

                            {/* WAKTU ADUAN */}
                            <td className="px-6 py-4 text-xs text-slate-300 whitespace-nowrap">
                              <p className="font-bold text-white font-urbanist">
                                {tiket.dibuat_pada ? new Date(tiket.dibuat_pada).toLocaleDateString('id-ID', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric'
                                }) : '-'}
                              </p>
                              <p className="text-slate-400">
                                {tiket.dibuat_pada ? new Date(tiket.dibuat_pada).toLocaleTimeString('id-ID', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                }) + ' WITA' : '-'}
                              </p>
                            </td>

                            {/* STATUS */}
                            <td className="px-6 py-4 text-center whitespace-nowrap">
                              {tiket.status === 'selesai' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 border border-emerald-500/30 text-emerald-300">
                                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                  Selesai
                                </span>
                              ) : tiket.status === 'diproses' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/20 border border-blue-500/30 text-blue-300">
                                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                                  Diproses
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-500/30 text-amber-300">
                                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                                  Terbuka
                                </span>
                              )}
                            </td>

                            {/* PENANGAN */}
                            <td className="px-6 py-4 text-xs text-slate-300">
                              {tiket.penangan ? (
                                <div>
                                  <p className="font-semibold text-white font-urbanist">{tiket.penangan.nama_lengkap}</p>
                                  <p className="text-[11px] text-slate-400 font-mono">NIP. {tiket.penangan.nip}</p>
                                </div>
                              ) : (
                                <span className="text-slate-400 italic">Belum ditangani</span>
                              )}
                            </td>

                            {/* AKSI */}
                            <td className="px-6 py-4 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedTiketDetail(tiket)}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-300 hover:text-teal-200 bg-teal-500/10 hover:bg-teal-500/20 px-3 py-1.5 rounded-xl border border-teal-500/30 transition-all cursor-pointer"
                                title="Lihat Detail & Tindak Lanjut"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Detail</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <TablePagination
                currentPage={teknisPagination.current_page}
                lastPage={teknisPagination.last_page}
                total={teknisPagination.total}
                from={teknisPagination.from}
                to={teknisPagination.to}
                itemLabel="aduan teknis"
                loading={loadingTeknis}
                onPageChange={(page) => fetchTeknisReports(page)}
              />
            </>
          )}

        </div>

      </div>
    </div>

      {/* Modal Ekspor Sertifikat Khusus Kursus KPK */ }
  {
    isExportKpkModalOpen && (
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-kpk-modal-title"
      >
        <div className="ios-glass-modal rounded-[28px] max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[92vh] text-slate-100">
          {/* Modal Header */}
          <div className="p-5 border-b border-white/[0.1] flex items-center justify-between bg-white/[0.04] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-400/20 border border-teal-300/30 text-teal-300 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <FileArchive className="w-5 h-5 text-teal-300" aria-hidden="true" />
              </div>
              <div>
                <h3 id="export-kpk-modal-title" className="text-base font-extrabold text-white font-urbanist tracking-tight">Ekspor Sertifikat Kursus Ber-TTE</h3>
                <p className="text-xs text-slate-300/80">Unduh seluruh berkas PDF dalam format NIP (.ZIP) untuk B-Sign BSrE</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Tutup modal ekspor sertifikat KPK"
              onClick={() => !isExportingKpkZip && setIsExportKpkModalOpen(false)}
              disabled={isExportingKpkZip}
              className="text-slate-300 hover:text-white p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] transition-all disabled:opacity-40 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-5 space-y-4 overflow-y-auto flex-1 ios-glass-scroll">
            {/* Filter Komunitas Ber-TTE */}
            <div>
              <label htmlFor="export-komunitas-select" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 font-urbanist">
                Komunitas Ber-TTE (KPK, Perbendaharaan, BLUD)
              </label>
              <select
                id="export-komunitas-select"
                value={selectedExportKomunitas}
                onChange={(e) => {
                  setSelectedExportKomunitas(e.target.value);
                  setSelectedKpkCourse('all');
                  setExportKpkBatchNumber(1);
                }}
                className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all cursor-pointer [&>option]:bg-slate-900 [&>option]:text-white"
              >
                <option value="all">Semua Komunitas Ber-TTE</option>
                {exportKomunitasOptions.map((k) => (
                  <option key={k.komunitas_id || k.nama_komunitas} value={k.komunitas_id || k.nama_komunitas}>
                    {k.nama_komunitas}
                  </option>
                ))}
              </select>
            </div>

            {/* Pilihan Pelatihan Ber-TTE */}
            <div>
              <label htmlFor="export-kpk-course-select" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 font-urbanist">
                Pilih Kursus Target
              </label>
              {loadingKpkCourses ? (
                <div className="p-3 bg-white/[0.05] border border-white/[0.1] rounded-2xl text-xs text-slate-300 flex items-center gap-2 backdrop-blur-md">
                  <div className="w-3.5 h-3.5 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                  <span>Memuat daftar pelatihan ber-TTE...</span>
                </div>
              ) : (
                <select
                  id="export-kpk-course-select"
                  value={selectedKpkCourse}
                  onChange={(e) => {
                    setSelectedKpkCourse(e.target.value);
                    setExportKpkBatchNumber(1);
                  }}
                  className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all cursor-pointer [&>option]:bg-slate-900 [&>option]:text-white"
                >
                  <option value="all">
                    Semua Kursus ({filteredExportCoursesList.reduce((acc, c) => acc + (c.total_pending_tte || 0), 0)} Belum TTE / {filteredExportCoursesList.reduce((acc, c) => acc + (c.total_lulus || 0), 0)} Total Lulus)
                  </option>
                  {filteredExportCoursesList.map((course) => (
                    <option key={course.pembelajaran_id} value={course.pembelajaran_id}>
                      [{course.nama_komunitas}] {course.judul_pembelajaran} ({course.total_pending_tte || 0} Belum TTE, {course.total_signed_tte || 0} Selesai Ber-TTE)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Cakupan Berkas (Proteksi Anti-Repetisi) */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 font-urbanist">
                Cakupan Berkas (Proteksi Anti-Repetisi)
              </label>
              <div className="space-y-2">
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all backdrop-blur-md ${exportKpkScope === 'pending_tte'
                    ? 'border-teal-400/50 bg-teal-400/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                    : 'border-white/[0.1] bg-white/[0.05] hover:bg-white/[0.09] text-slate-300'
                    }`}
                >
                  <input
                    type="radio"
                    name="exportKpkScope"
                    value="pending_tte"
                    checked={exportKpkScope === 'pending_tte'}
                    onChange={() => {
                      setExportKpkScope('pending_tte');
                      setExportKpkBatchNumber(1);
                    }}
                    className="mt-0.5 text-teal-400 focus:ring-teal-400"
                  />
                  <div className="text-xs flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-white font-urbanist">Hanya yang Belum Ber-TTE (Menunggu B-Sign)</p>
                      <span className="bg-teal-400/20 text-teal-200 border border-teal-300/30 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                        Rekomendasi
                      </span>
                    </div>
                    <p className="text-slate-300/90 mt-0.5">
                      Menyaring hanya peserta yang membutuhkan TTE. Berkas yang sudah ber-TTE resmi otomatis dilewati agar tidak terjadi pengajuan repetitif ke B-Sign.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all backdrop-blur-md ${exportKpkScope === 'all'
                    ? 'border-amber-400/50 bg-amber-400/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                    : 'border-white/[0.1] bg-white/[0.05] hover:bg-white/[0.09] text-slate-300'
                    }`}
                >
                  <input
                    type="radio"
                    name="exportKpkScope"
                    value="all"
                    checked={exportKpkScope === 'all'}
                    onChange={() => {
                      setExportKpkScope('all');
                      setExportKpkBatchNumber(1);
                    }}
                    className="mt-0.5 text-amber-400 focus:ring-amber-400"
                  />
                  <div className="text-xs flex-1">
                    <p className="font-bold text-white font-urbanist">Semua Peserta Lulus (Termasuk yang Sudah Ber-TTE)</p>
                    <p className="text-slate-300/90 mt-0.5">
                      Mengemas seluruh berkas sertifikat untuk kebutuhan arsip/cadangan. Jangan diajukan ulang ke B-Sign jika sertifikat sudah ber-TTE.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Pilihan Format Nama File */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 font-urbanist">
                Format Penamaan Berkas PDF di Dalam ZIP
              </label>
              <div className="space-y-2">
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all backdrop-blur-md ${exportKpkFormat === 'nip'
                    ? 'border-teal-400/50 bg-teal-400/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                    : 'border-white/[0.1] bg-white/[0.05] hover:bg-white/[0.09] text-slate-300'
                    }`}
                >
                  <input
                    type="radio"
                    name="exportKpkFormat"
                    value="nip"
                    checked={exportKpkFormat === 'nip'}
                    onChange={() => setExportKpkFormat('nip')}
                    className="mt-0.5 text-teal-400 focus:ring-teal-400"
                  />
                  <div className="text-xs">
                    <p className="font-bold text-white font-urbanist">[NIP].pdf (Standar)</p>
                    <p className="text-slate-300/90 mt-0.5">Contoh: <code className="bg-white/[0.08] px-1.5 py-0.5 rounded-lg border border-white/[0.12] font-mono text-[11px] text-teal-200">199001012020121001.pdf</code></p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all backdrop-blur-md ${exportKpkFormat === 'nip_sign'
                    ? 'border-teal-400/50 bg-teal-400/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                    : 'border-white/[0.1] bg-white/[0.05] hover:bg-white/[0.09] text-slate-300'
                    }`}
                >
                  <input
                    type="radio"
                    name="exportKpkFormat"
                    value="nip_sign"
                    checked={exportKpkFormat === 'nip_sign'}
                    onChange={() => setExportKpkFormat('nip_sign')}
                    className="mt-0.5 text-teal-400 focus:ring-teal-400"
                  />
                  <div className="text-xs">
                    <p className="font-bold text-white font-urbanist">[NIP]_sign.pdf (Format TTE B-Sign BSrE)</p>
                    <p className="text-slate-300/90 mt-0.5">Contoh: <code className="bg-white/[0.08] px-1.5 py-0.5 rounded-lg border border-white/[0.12] font-mono text-[11px] text-teal-200">199001012020121001_sign.pdf</code></p>
                  </div>
                </label>
              </div>
            </div>

            {/* Opsi Pembagian Batch Ekspor (Aturan per 20 Sertifikat) */}
            {targetExportCount > EXPORT_KPK_BATCH_SIZE ? (
              <div>
                <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">
                    Aturan Ekspor per {EXPORT_KPK_BATCH_SIZE} Sertifikat (Ringan)
                  </label>
                  <span className="text-[11px] font-semibold text-teal-200 bg-teal-400/20 border border-teal-300/30 px-2.5 py-0.5 rounded-full">
                    Total: {targetExportCount} Berkas ({totalBatches} Batch)
                  </span>
                </div>

                <div className="space-y-2">
                  <div
                    className={`p-3.5 rounded-2xl border transition-all backdrop-blur-md ${exportKpkBatchMode === 'batch'
                      ? 'border-teal-400/50 bg-teal-400/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                      : 'border-white/[0.1] bg-white/[0.05] hover:bg-white/[0.09] text-slate-300'
                      }`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="exportKpkBatchMode"
                        value="batch"
                        checked={exportKpkBatchMode === 'batch'}
                        onChange={() => setExportKpkBatchMode('batch')}
                        className="mt-0.5 text-teal-400 focus:ring-teal-400"
                      />
                      <div className="text-xs flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-white font-urbanist">Ekspor per Batch {EXPORT_KPK_BATCH_SIZE} Berkas</p>
                          <span className="bg-teal-400/20 text-teal-200 border border-teal-300/30 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                            Rekomendasi B-Sign
                          </span>
                        </div>
                        <p className="text-slate-300/90 mt-0.5">
                          Membatasi per {EXPORT_KPK_BATCH_SIZE} sertifikat agar beban server ringan dan praktis untuk proses batch signing di aplikasi B-Sign.
                        </p>
                      </div>
                    </label>

                    {exportKpkBatchMode === 'batch' && (
                      <div className="mt-3 pt-2.5 border-t border-white/[0.1] pl-6">
                        <p className="block text-[11px] font-semibold text-slate-300 mb-1.5 font-urbanist">
                          Pilih Batch Berkas yang Ingin Diunduh:
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-0.5 ios-glass-scroll">
                          {Array.from({ length: totalBatches }, (_, i) => {
                            const bNum = i + 1;
                            const startIdx = (bNum - 1) * EXPORT_KPK_BATCH_SIZE + 1;
                            const endIdx = Math.min(bNum * EXPORT_KPK_BATCH_SIZE, targetExportCount);
                            const count = endIdx - startIdx + 1;
                            const isSelected = safeBatchNumber === bNum;

                            return (
                              <button
                                key={bNum}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setExportKpkBatchNumber(bNum)}
                                className={`min-h-[44px] py-2 px-2.5 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer ${isSelected
                                  ? 'bg-gradient-to-b from-teal-400/90 to-teal-500/90 text-slate-950 font-bold border-teal-300/50 shadow-[0_4px_12px_rgba(20,184,166,0.25)]'
                                  : 'bg-white/[0.06] text-slate-300 border-white/[0.12] hover:border-teal-400/50 hover:bg-white/[0.12]'
                                  }`}
                              >
                                <div>Batch {bNum}</div>
                                <div className={`text-[10px] font-normal ${isSelected ? 'text-slate-950/80 font-semibold' : 'text-slate-400'}`}>
                                  {startIdx}-{endIdx} ({count} berkas)
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all backdrop-blur-md ${exportKpkBatchMode === 'all'
                      ? 'border-amber-400/50 bg-amber-400/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                      : 'border-white/[0.1] bg-white/[0.05] hover:bg-white/[0.09] text-slate-300'
                      }`}
                  >
                    <input
                      type="radio"
                      name="exportKpkBatchMode"
                      value="all"
                      checked={exportKpkBatchMode === 'all'}
                      onChange={() => setExportKpkBatchMode('all')}
                      className="mt-0.5 text-amber-400 focus:ring-amber-400"
                    />
                    <div className="text-xs flex-1">
                      <p className="font-bold text-white font-urbanist">Ekspor Sekaligus Seluruh Berkas ({targetExportCount} Berkas)</p>
                      <p className="text-slate-300/90 mt-0.5">
                        Mengemas seluruh {targetExportCount} sertifikat dalam 1 arsip ZIP sekaligus tanpa pembagian batch.
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            ) : targetExportCount > 0 ? (
              <div className="p-3 bg-teal-400/15 border border-teal-300/30 rounded-2xl text-xs text-teal-100 flex items-center justify-between gap-2 backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-teal-300 shrink-0" aria-hidden="true" />
                  <span>Total target: <strong>{targetExportCount} berkas</strong> (&le; {EXPORT_KPK_BATCH_SIZE}, otomatis 1 batch ringkas).</span>
                </div>
                <span className="text-[10px] font-bold bg-teal-400/20 text-teal-200 border border-teal-300/30 px-2 py-0.5 rounded-full shrink-0">
                  Aturan {EXPORT_KPK_BATCH_SIZE}/Batch
                </span>
              </div>
            ) : null}

            {/* Status Banner Proteksi Anti-Repetisi */}
            {exportKpkScope === 'pending_tte' && isKpkPendingEmpty && !loadingKpkCourses ? (
              <div className="p-3.5 bg-emerald-400/15 border border-emerald-300/30 rounded-2xl text-xs text-emerald-100 flex items-start gap-2.5 backdrop-blur-md">
                <CheckCircle className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-white font-urbanist">Seluruh Sertifikat Telah Ber-TTE Resmi</p>
                  <p className="text-emerald-200/85 text-[11px] mt-0.5 leading-relaxed">
                    Semua peserta lulus pada kursus ber-TTE yang dipilih ({selectedKpkCourseData.total_signed_tte} peserta) telah memiliki sertifikat resmi ber-TTE B-Sign. Tidak ada berkas baru yang perlu diajukan kembali ke B-Sign.
                  </p>
                </div>
              </div>
            ) : exportKpkScope === 'pending_tte' && !isKpkPendingEmpty ? (
              <div className="p-3.5 bg-teal-400/15 border border-teal-300/30 rounded-2xl text-xs text-teal-100 flex items-start gap-2.5 backdrop-blur-md">
                <ShieldCheck className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-white font-urbanist">Proteksi Anti-Repetisi Aktif</p>
                  <p className="text-teal-200/85 text-[11px] mt-0.5 leading-relaxed">
                    Sistem hanya akan mengemas <strong>{selectedKpkCourseData.total_pending_tte} berkas</strong> yang belum ber-TTE. Sebanyak <strong>{selectedKpkCourseData.total_signed_tte} berkas</strong> yang telah ditandatangani resmi otomatis dilewati dari arsip ZIP.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 bg-amber-400/15 border border-amber-300/30 rounded-2xl text-xs text-amber-100 flex items-start gap-2.5 backdrop-blur-md">
                <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-white font-urbanist">Mode Ekspor Seluruh Berkas</p>
                  <p className="text-amber-200/85 text-[11px] mt-0.5 leading-relaxed">
                    Arsip ZIP akan memuat seluruh berkas ({selectedKpkCourseData.total_lulus} berkas), termasuk yang telah sah ber-TTE. Harap tidak mengajukan ulang berkas yang sudah sah ke B-Sign.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-4 bg-white/[0.03] border-t border-white/[0.1] flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsExportKpkModalOpen(false)}
              disabled={isExportingKpkZip}
              className="px-4 py-2.5 bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] rounded-2xl text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition-all disabled:opacity-40 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleDownloadKpkZip}
              disabled={
                isExportingKpkZip ||
                loadingKpkCourses ||
                kpkCoursesList.length === 0 ||
                (exportKpkScope === 'pending_tte' && isKpkPendingEmpty)
              }
              className="bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 font-bold font-urbanist px-5 py-2.5 rounded-2xl text-xs sm:text-sm transition-all flex items-center gap-2 border border-teal-300/40 shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
            >
              {isExportingKpkZip ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                  <span>Mengemas ZIP...</span>
                </>
              ) : exportKpkScope === 'pending_tte' && isKpkPendingEmpty ? (
                <>
                  <CheckCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Semua Sudah Ber-TTE</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {totalBatches > 1 && exportKpkBatchMode === 'batch'
                      ? `Unduh Batch ${safeBatchNumber} (${selectedBatchCount} Berkas .ZIP)`
                      : `Unduh ${targetExportCount} Berkas .ZIP`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    )
  }

  {/* Modal Unggah Berkas Sertifikat TTE (B-Sign) */ }
  {
    isImportModalOpen && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Unggah Sertifikat TTE B-Sign"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md animate-in fade-in duration-200"
      >
        <div className="ios-glass-modal rounded-[28px] w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100 font-urbanist animate-in fade-in zoom-in duration-200">
          {/* Header */}
          <div className="p-5 border-b border-white/[0.1] flex items-center justify-between bg-white/[0.04] text-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-400/20 border border-teal-300/30 flex items-center justify-center text-teal-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <Upload className="w-5 h-5 text-teal-300" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white font-urbanist tracking-tight">Unggah Sertifikat TTE B-Sign</h3>
                <p className="text-xs text-slate-300/80 font-medium">Impor berkas sertifikat yang telah ditandatangani elektronik</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => !isUploadingImport && setIsImportModalOpen(false)}
              disabled={isUploadingImport}
              aria-label="Tutup modal unggah sertifikat TTE"
              className="text-slate-300 hover:text-white p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] transition-all disabled:opacity-40 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmitImport} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 ios-glass-scroll">
            {/* Pilihan Pelatihan Target */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Pilih Pelatihan Target (Ber-TTE) <span className="text-rose-400">*</span>
                </label>
                {loadingParticipants && (
                  <span className="text-[11px] text-teal-300 flex items-center gap-1 font-medium">
                    <div className="w-3 h-3 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                    Memuat data peserta...
                  </span>
                )}
              </div>
              {loadingImportCourses ? (
                <div className="flex items-center gap-2 p-3 bg-white/[0.05] rounded-2xl border border-white/[0.1] text-xs text-slate-300 backdrop-blur-md">
                  <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                  Memuat daftar pelatihan ber-TTE...
                </div>
              ) : coursesForImport.length === 0 ? (
                <div className="p-3 bg-amber-400/15 border border-amber-300/30 rounded-2xl text-xs text-amber-200 backdrop-blur-md">
                  Belum ada pelatihan ber-TTE yang memiliki data kelulusan peserta.
                </div>
              ) : (
                <select
                  value={selectedImportCourse}
                  onChange={(e) => handleSelectImportCourse(e.target.value)}
                  disabled={isUploadingImport || isExtractingZip}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] text-white font-medium disabled:opacity-50 transition-all [&>option]:bg-slate-900 [&>option]:text-white"
                >
                  {coursesForImport.map((c) => (
                    <option key={c.pembelajaran_id} value={c.pembelajaran_id}>
                      [{c.nama_komunitas || (c.is_kpk ? 'KPK' : 'TTE')}] {c.judul_pembelajaran} ({c.total_lulus} Peserta Lulus)
                    </option>
                  ))}
                </select>
              )}
              <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {courseParticipants.length > 0
                    ? `Terdapat ${courseParticipants.length} data peserta lulus yang siap diverifikasi dengan NIP berkas.`
                    : 'Memuat data NIP peserta pelatihan ini...'}
                </span>
              </p>
            </div>

            {/* Sedang Mengekstrak ZIP */}
            {isExtractingZip && (
              <div className="border border-teal-400/30 bg-teal-400/10 rounded-2xl p-8 text-center space-y-3 backdrop-blur-md">
                <div className="w-12 h-12 mx-auto rounded-full bg-teal-400/20 flex items-center justify-center text-teal-300 animate-pulse">
                  <RefreshCw className="w-6 h-6 animate-spin" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Mengekstrak Berkas ZIP di Peramban...
                  </h4>
                  <p className="text-xs text-teal-200/80 mt-1">
                    {extractionProgress.total > 0
                      ? `Memproses ${extractionProgress.current} dari ${extractionProgress.total} berkas PDF...`
                      : 'Membaca struktur direktori arsip...'}
                  </p>
                </div>
                {extractionProgress.total > 0 && (
                  <div className="w-full max-w-xs mx-auto bg-white/10 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-teal-400 h-2 transition-all duration-200"
                      style={{ width: `${Math.round((extractionProgress.current / extractionProgress.total) * 100)}%` }}
                    ></div>
                  </div>
                )}
              </div>
            )}

            {/* Dropzone Upload */}
            {!isExtractingZip && extractedPdfList.length === 0 && (
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Berkas ZIP / Kumpulan PDF Hasil TTE <span className="text-rose-400">*</span>
                </label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('tteFileInput')?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all backdrop-blur-md ${isDragOver
                    ? 'border-teal-400/80 bg-teal-400/15 scale-[1.01]'
                    : 'border-white/[0.16] hover:border-teal-400/50 bg-white/[0.04] hover:bg-white/[0.08]'
                    }`}
                >
                  <input
                    id="tteFileInput"
                    type="file"
                    multiple
                    accept=".zip,.pdf,application/pdf,application/zip,application/x-zip-compressed"
                    aria-describedby="tteImportHelp"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={isUploadingImport || isExtractingZip}
                  />
                  <div className="w-12 h-12 mx-auto rounded-full bg-teal-400/20 border border-teal-300/30 flex items-center justify-center text-teal-300 mb-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-white mb-1">
                    Pilih atau Tarik Berkas .ZIP ke Sini
                  </p>
                  <p id="tteImportHelp" className="text-[11px] text-slate-300/80 max-w-md mx-auto leading-relaxed">
                    Sistem mengekstrak arsip <strong className="text-white">.ZIP</strong> di peramban (maksimal <strong className="text-teal-300">{MAX_IMPORT_CERTIFICATES} file sertifikat</strong> per unggahan), mengenali nomor NIP pada nama berkas, dan memvalidasinya terhadap data peserta pelatihan target.
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-slate-300 font-mono">
                    <span className="bg-white/[0.08] px-2.5 py-0.5 rounded-lg border border-white/[0.12] text-slate-200">[NIP]_sign.pdf</span>
                    <span>atau</span>
                    <span className="bg-white/[0.08] px-2.5 py-0.5 rounded-lg border border-white/[0.12] text-slate-200">[NIP].pdf</span>
                  </div>
                </div>
              </div>
            )}

            {/* Hasil Ekstraksi & Pencocokan NIP */}
            {!isExtractingZip && extractedPdfList.length > 0 && (
              <div className="space-y-4">
                {/* Stat Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="bg-white/[0.05] border border-white/[0.1] rounded-2xl p-3 text-center backdrop-blur-md">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total PDF</p>
                    <p className="text-xl sm:text-2xl font-black text-white mt-0.5">{extractedPdfList.length}</p>
                    <p className="text-[10px] text-slate-400">dari maks. {MAX_IMPORT_CERTIFICATES} berkas</p>
                  </div>

                  <div className="bg-teal-400/15 border border-teal-300/30 rounded-2xl p-3 text-center backdrop-blur-md">
                    <p className="text-[11px] font-semibold text-teal-200 uppercase tracking-wider">Sesuai Peserta</p>
                    <p className="text-xl sm:text-2xl font-black text-teal-300 mt-0.5">
                      {extractedPdfList.filter((item) => item.is_matched).length}
                    </p>
                    <p className="text-[10px] text-teal-300/90 font-medium">siap dikirim</p>
                  </div>

                  <div className={`border rounded-2xl p-3 text-center backdrop-blur-md ${extractedPdfList.some((item) => !item.is_matched)
                    ? 'bg-amber-400/15 border-amber-300/30'
                    : 'bg-white/[0.05] border-white/[0.1]'
                    }`}>
                    <p className={`text-[11px] font-semibold uppercase tracking-wider ${extractedPdfList.some((item) => !item.is_matched) ? 'text-amber-200' : 'text-slate-400'
                      }`}>
                      Tidak Cocok
                    </p>
                    <p className={`text-xl sm:text-2xl font-black mt-0.5 ${extractedPdfList.some((item) => !item.is_matched) ? 'text-amber-300' : 'text-white'
                      }`}>
                      {extractedPdfList.filter((item) => !item.is_matched).length}
                    </p>
                    <p className={`text-[10px] ${extractedPdfList.some((item) => !item.is_matched) ? 'text-amber-300/90' : 'text-slate-400'
                      }`}>
                      dilewati / bukan peserta
                    </p>
                  </div>
                </div>

                {/* Header & Reset Button */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-teal-400" />
                    Pratinjau Hasil Ekstraksi & Pencocokan NIP
                  </span>
                  <button
                    type="button"
                    onClick={() => setExtractedPdfList([])}
                    disabled={isUploadingImport}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-200 hover:text-white bg-white/[0.08] hover:bg-white/[0.15] px-3 py-1 rounded-xl border border-white/[0.12] transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Ganti Berkas / Ekstrak Ulang</span>
                  </button>
                </div>

                {/* Table of Extracted Files */}
                <div className="border border-white/[0.1] rounded-2xl overflow-hidden max-h-56 overflow-y-auto bg-white/[0.03] ios-glass-scroll">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/[0.06] text-slate-300 font-semibold sticky top-0 border-b border-white/[0.1] backdrop-blur-md">
                      <tr>
                        <th className="px-3 py-2">Nama Berkas</th>
                        <th className="px-3 py-2">NIP Terdeteksi</th>
                        <th className="px-3 py-2">Nama Peserta Terdaftar</th>
                        <th className="px-3 py-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.08] text-slate-300">
                      {extractedPdfList.map((item, idx) => (
                        <tr key={idx} className={item.is_matched ? 'hover:bg-teal-400/10' : 'bg-amber-400/5 hover:bg-amber-400/10'}>
                          <td className="px-3 py-2 font-mono text-[11px] text-slate-200 truncate max-w-[140px]" title={item.filename}>
                            <div className="flex items-center gap-1.5">
                              <FileText className={`w-3.5 h-3.5 shrink-0 ${item.is_matched ? 'text-teal-400' : 'text-slate-400'}`} />
                              <span className="truncate">{item.filename}</span>
                            </div>
                          </td>
                          <td className="px-3 py-2 font-mono text-[11px] text-slate-300">
                            {item.extracted_nip || '-'}
                          </td>
                          <td className="px-3 py-2">
                            {item.participant ? (
                              <div className="leading-tight">
                                <div className="font-semibold text-white text-xs">{item.participant.nama_lengkap}</div>
                                <div className="text-[10px] text-teal-300 font-medium">Status: {item.participant.status_pendaftaran}</div>
                              </div>
                            ) : (
                              <span className="text-amber-300 italic text-[11px]">NIP Tidak Terdaftar</span>
                            )}
                          </td>
                          <td className="px-3 py-2 text-right">
                            {item.is_matched ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-400/20 border border-teal-300/35 text-teal-200 text-[10px] font-bold">
                                <Check className="w-3 h-3 text-teal-300" />
                                Cocok (Siap Kirim)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/35 text-amber-200 text-[10px] font-semibold">
                                <AlertCircle className="w-3 h-3 text-amber-300" />
                                Dilewati
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Catatan pengiriman */}
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Hanya berkas dengan status <strong className="text-teal-300">Cocok (Siap Kirim)</strong> yang akan diunggah dan dikirimkan ke akun peserta. Berkas yang tidak cocok otomatis dilewati.
                </p>
              </div>
            )}

            {/* Informative Guidance */}
            <div className="p-3.5 bg-sky-400/10 border border-sky-300/25 rounded-2xl text-xs text-sky-100 space-y-1.5 backdrop-blur-md">
              <div className="flex items-center gap-1.5 font-bold text-sky-200">
                <AlertCircle className="w-4 h-4 text-sky-300 shrink-0" />
                <span>Mekanisme Keamanan & Validasi Otomatis:</span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-sky-200/90 text-[11px] leading-relaxed pl-1">
                <li>Maksimal <strong>{MAX_IMPORT_CERTIFICATES} berkas sertifikat PDF</strong> per arsip ZIP; seluruh berkas dikirim bertahap otomatis agar setiap sertifikat tersimpan ke akun peserta.</li>
                <li>Keutuhan berkas PDF dan keamanan struktur arsip ZIP diperiksa sebelum disimpan.</li>
                <li>Draft PDF internal akan otomatis dibersihkan dan digantikan berkas resmi ber-TTE.</li>
                <li>Peserta dapat langsung mengunduh sertifikat tanpa menunggu masa tunggu 3 hari.</li>
              </ul>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-white/[0.1] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                disabled={isUploadingImport}
                className="px-4 py-2.5 bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] rounded-2xl text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition-all disabled:opacity-40 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={
                  isUploadingImport ||
                  isExtractingZip ||
                  extractedPdfList.filter((item) => item.is_matched).length === 0
                }
                className="bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 font-bold px-5 py-2.5 rounded-2xl text-xs sm:text-sm transition-all flex items-center gap-2 border border-teal-300/40 shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
              >
                {isUploadingImport ? (
                  <span role="status" aria-live="polite" className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                    <span>
                      {importUploadProgress.totalChunks > 1
                        ? `Mengirim Batch ${importUploadProgress.chunk}/${importUploadProgress.totalChunks} (${importUploadProgress.current}/${importUploadProgress.total})...`
                        : 'Mengirim Berkas ke Peserta...'}
                    </span>
                  </span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>
                      {extractedPdfList.filter((item) => item.is_matched).length > 0
                        ? `Kirim File ke ${extractedPdfList.filter((item) => item.is_matched).length} Peserta`
                        : 'Kirim File ke Peserta'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  {/* Modal Ringkasan Hasil Impor TTE */ }
  {
    isSummaryModalOpen && importSummaryResult && (() => {
      const totalFilesCount = importSummaryResult.total_files ?? importSummaryResult.summary?.total_diproses ?? 0;
      const successFilesCount = importSummaryResult.success_count ?? importSummaryResult.summary?.total_berhasil ?? 0;
      const failedFilesCount = importSummaryResult.failed_count ?? importSummaryResult.summary?.total_gagal ?? (importSummaryResult.failures?.length || 0);

      return (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ringkasan Hasil Impor TTE"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div className="ios-glass-modal rounded-[28px] w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100 font-urbanist animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="p-5 border-b border-white/[0.1] flex items-center justify-between bg-white/[0.04] text-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-400/20 border border-teal-300/30 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                  <FileCheck className="w-5 h-5 text-teal-300" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white font-urbanist tracking-tight">Ringkasan Hasil Impor TTE</h3>
                  <p className="text-xs text-slate-300/80 font-medium">Laporan verifikasi dan pemrosesan berkas sertifikat B-Sign</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSummaryModalOpen(false)}
                aria-label="Tutup ringkasan impor TTE"
                className="text-slate-300 hover:text-white p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 ios-glass-scroll">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white/[0.05] border border-white/[0.1] rounded-2xl p-3.5 text-center backdrop-blur-md">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Berkas</p>
                  <p className="text-2xl font-black text-white">{totalFilesCount}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">diperiksa dari unggahan</p>
                </div>
                <div className="bg-teal-400/15 border border-teal-300/30 rounded-2xl p-3.5 text-center backdrop-blur-md">
                  <p className="text-xs font-semibold text-teal-200 uppercase tracking-wider mb-1">Berhasil Diperbarui</p>
                  <p className="text-2xl font-black text-teal-300">{successFilesCount}</p>
                  <p className="text-[11px] text-teal-300/90 mt-0.5">Status TTE: Resmi</p>
                </div>
                <div className={`border rounded-2xl p-3.5 text-center backdrop-blur-md ${failedFilesCount > 0
                  ? 'bg-amber-400/15 border-amber-300/30'
                  : 'bg-white/[0.05] border-white/[0.1]'
                  }`}>
                  <p className={`text-xs font-semibold uppercase tracking-wider mb-1 ${failedFilesCount > 0 ? 'text-amber-200' : 'text-slate-400'
                    }`}>
                    Gagal / Dilewati
                  </p>
                  <p className={`text-2xl font-black ${failedFilesCount > 0 ? 'text-amber-300' : 'text-white'
                    }`}>
                    {failedFilesCount}
                  </p>
                  <p className={`text-[11px] mt-0.5 ${failedFilesCount > 0 ? 'text-amber-300/90' : 'text-slate-400'
                    }`}>
                    tidak cocok / berkas rusak
                  </p>
                </div>
              </div>

              {/* Status Banner */}
              {failedFilesCount === 0 ? (
                <div className="p-3.5 bg-teal-400/15 border border-teal-300/30 rounded-2xl flex items-center gap-2.5 text-xs text-teal-100 backdrop-blur-md">
                  <CheckCircle className="w-5 h-5 text-teal-300 shrink-0" />
                  <span>Seluruh berkas sertifikat berhasil diverifikasi dan disinkronkan ke akun peserta pelatihan.</span>
                </div>
              ) : (
                <div className="p-3.5 bg-amber-400/15 border border-amber-300/30 rounded-2xl flex items-start gap-2.5 text-xs text-amber-100 backdrop-blur-md">
                  <AlertCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white">Perhatian: </span>
                    <span>Terdapat {failedFilesCount} berkas yang gagal diproses. Berkas yang gagal tidak memengaruhi berkas yang telah berhasil diimpor.</span>
                  </div>
                </div>
              )}

              {/* Detail Failure Table */}
              {importSummaryResult.failures && importSummaryResult.failures.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Daftar Berkas Gagal ({importSummaryResult.failures.length})
                    </h4>
                    <button
                      type="button"
                      onClick={handleDownloadFailureCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:text-white bg-teal-400/20 hover:bg-teal-400/30 border border-teal-300/35 rounded-xl transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Laporan Gagal (.CSV)</span>
                    </button>
                  </div>

                  <div className="border border-white/[0.1] rounded-2xl overflow-hidden max-h-56 overflow-y-auto bg-white/[0.03] ios-glass-scroll">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-white/[0.06] text-slate-300 font-semibold sticky top-0 border-b border-white/[0.1] backdrop-blur-md">
                        <tr>
                          <th className="px-3 py-2">Nama Berkas</th>
                          <th className="px-3 py-2">NIP Terdeteksi</th>
                          <th className="px-3 py-2">Kode Masalah</th>
                          <th className="px-3 py-2">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.08] text-slate-300">
                        {importSummaryResult.failures.map((f, idx) => (
                          <tr key={idx} className="hover:bg-white/[0.05]">
                            <td className="px-3 py-2 font-mono text-[11px] text-slate-200 truncate max-w-[140px]" title={f.filename}>
                              {f.filename}
                            </td>
                            <td className="px-3 py-2 font-mono text-[11px] text-slate-300">{f.extracted_nip || '-'}</td>
                            <td className="px-3 py-2">
                              <span className="px-1.5 py-0.5 rounded-lg bg-rose-400/20 text-rose-200 border border-rose-300/30 text-[10px] font-semibold">
                                {f.error_code}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-slate-300/90">{f.reason}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-white/[0.03] border-t border-white/[0.1] flex items-center justify-end">
              <button
                type="button"
                onClick={() => setIsSummaryModalOpen(false)}
                className="bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 font-bold px-5 py-2.5 rounded-2xl text-xs sm:text-sm transition-all border border-teal-300/40 shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                Selesai & Tutup
              </button>
            </div>
          </div>
        </div>
      );
    })()
  }

  {/* Modal Preview Sertifikat Ber-TTE */ }
  {
    isPreviewCertModalOpen && previewCertData && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/55 backdrop-blur-md animate-in fade-in duration-200">
        <div className="ios-glass-modal rounded-[28px] w-full max-w-5xl overflow-hidden flex flex-col max-h-[95vh] text-slate-100 font-urbanist animate-in fade-in zoom-in duration-200">
          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-white/[0.1] flex items-center justify-between bg-white/[0.04] text-white shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-teal-400/20 border border-teal-300/30 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <FileCheck className="w-5 h-5 text-teal-300" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm sm:text-base font-bold text-white truncate font-urbanist tracking-tight">
                    Pratinjau Sertifikat: {previewCertData.report?.name || 'Peserta'}
                  </h3>
                  {previewCertData.report?.statusTte === 'signed' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-400/20 text-teal-200 border border-teal-300/35 shrink-0">
                      <ShieldCheck className="w-3 h-3 text-teal-300" />
                      Ber-TTE Resmi BSrE
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-400/20 text-sky-200 border border-sky-300/35 shrink-0">
                      Sertifikat Terbit
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300/80 truncate mt-0.5 font-medium">
                  NIP: {previewCertData.report?.nip || '-'} • Kursus: {previewCertData.report?.course || '-'}
                </p>
              </div>
            </div>

            {/* Action Buttons in Header */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-2">
              {previewCertData.blobUrl && (
                <>
                  <a
                    href={previewCertData.blobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-white/90 hover:text-white bg-white/[0.08] hover:bg-white/[0.16] px-3 py-1.5 rounded-2xl border border-white/[0.12] transition-all"
                    title="Buka sertifikat di tab browser baru"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Tab Baru</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleDownloadFromPreview}
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-950 bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 px-3 py-1.5 rounded-2xl border border-teal-300/40 shadow-[0_6px_18px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] transition-all cursor-pointer"
                    title="Unduh salinan berkas PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Unduh PDF</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={handleClosePreviewModal}
                className="text-slate-300 hover:text-white p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] transition-all cursor-pointer"
                title="Tutup pratinjau"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Body / PDF Viewer */}
          <div className="flex-1 bg-slate-950/35 p-2 sm:p-4 overflow-hidden flex flex-col justify-center items-center relative min-h-[500px]">
            {previewCertData.loading ? (
              <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
                <div className="w-10 h-10 border-4 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm font-semibold text-slate-100">Memuat pratinjau dokumen sertifikat...</p>
                <p className="text-xs text-slate-400">Mengambil berkas PDF resmi dari penyimpanan sistem</p>
              </div>
            ) : previewCertData.error ? (
              <div className="p-6 bg-white/[0.06] backdrop-blur-xl border border-rose-400/30 rounded-2xl max-w-md text-center space-y-3 shadow-lg">
                <div className="w-12 h-12 rounded-full bg-rose-400/20 text-rose-300 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Gagal Memuat Pratinjau</h4>
                  <p className="text-xs text-slate-300 mt-1">{previewCertData.error}</p>
                </div>
                <div className="pt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenPreviewCertificate(previewCertData.report)}
                    className="px-4 py-2 bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 border border-teal-300/40 shadow-[0_6px_18px_rgba(20,184,166,0.3)] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Coba Lagi</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClosePreviewModal}
                    className="px-4 py-2 bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-slate-200 rounded-2xl text-xs font-semibold transition-all cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : previewCertData.blobUrl ? (
              <iframe
                src={`${previewCertData.blobUrl}#toolbar=1&navpanes=0`}
                title={`Sertifikat ${previewCertData.report?.name || ''}`}
                className="w-full h-full min-h-[70vh] rounded-2xl border border-white/[0.12] shadow-inner bg-slate-900/90"
              />
            ) : null}
          </div>

          {/* Modal Footer */}
          <div className="p-3 sm:p-4 bg-white/[0.03] border-t border-white/[0.1] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 text-[11px] text-slate-300/80 truncate">
              <ShieldCheck className="w-4 h-4 text-teal-300 shrink-0" />
              <span className="truncate">
                {previewCertData.report?.statusTte === 'signed'
                  ? 'Dokumen resmi ber-TTE B-Sign BSrE BSSN • Berkas telah dikirimkan ke akun peserta'
                  : 'Dokumen Sertifikat Digital LMS Buleleng ASN CORPU'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleClosePreviewModal}
              className="bg-white/[0.08] hover:bg-white/[0.16] text-white px-4 py-2 rounded-2xl text-xs font-semibold border border-white/[0.12] transition-all shrink-0 cursor-pointer"
            >
              Tutup Pratinjau
            </button>
          </div>
        </div>
      </div>
    )
  }

  {/* Modal Detail Aduan Teknis */ }
  {
    selectedTiketDetail && (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-tiket-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md animate-in fade-in duration-200"
        onClick={(e) => {
          if (e.target === e.currentTarget) setSelectedTiketDetail(null);
        }}
      >
        <div className="ios-glass-modal rounded-[28px] max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-100 font-urbanist animate-in fade-in zoom-in duration-200">
          {/* Modal Header */}
          <div className="p-5 border-b border-white/[0.1] flex items-center justify-between bg-white/[0.04]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-400/20 border border-teal-300/30 flex items-center justify-center text-teal-300 shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h3 id="modal-tiket-title" className="font-bold text-white text-base leading-snug font-urbanist tracking-tight">
                  Detail Aduan & Tiket Kendala
                </h3>
                <p className="text-xs text-slate-300/80 font-mono mt-0.5">
                  ID: {selectedTiketDetail.help_tiket_id}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTiketDetail(null)}
              className="p-1.5 text-slate-300 hover:text-white bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] rounded-full transition-all cursor-pointer"
              aria-label="Tutup detail aduan"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 overflow-y-auto space-y-5 text-sm ios-glass-scroll">
            {/* Status & Asal Pelapor Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white/[0.05] rounded-2xl border border-white/[0.1] backdrop-blur-md">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">Status Saat Ini:</span>
                {selectedTiketDetail.status === 'selesai' ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-teal-400/20 border border-teal-300/35 text-teal-200">
                    <CheckCircle className="w-3.5 h-3.5 text-teal-300" />
                    Selesai Ditangani
                  </span>
                ) : selectedTiketDetail.status === 'diproses' ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-sky-400/20 border border-sky-300/35 text-sky-200">
                    <Clock className="w-3.5 h-3.5 text-sky-300" />
                    Sedang Diproses
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 border border-amber-300/35 text-amber-200">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-300" />
                    Terbuka (Menunggu Tindak Lanjut)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-400">Tipe Pelapor:</span>
                {selectedTiketDetail.pelapor?.tipe_pelapor === 'admin_komunitas' ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-400/20 border border-purple-300/35 text-purple-200">
                    Admin Komunitas
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-400/20 border border-sky-300/35 text-sky-200">
                    Peserta
                  </span>
                )}
              </div>
            </div>

            {/* Identitas Pelapor Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl border border-white/[0.1] bg-white/[0.04] backdrop-blur-md">
              <div>
                <p className="text-xs text-slate-400 font-medium">Nama Pelapor</p>
                <p className="text-sm font-bold text-white mt-0.5">
                  {selectedTiketDetail.pelapor?.nama_lengkap || '-'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">NIP</p>
                <p className="text-sm font-mono font-semibold text-slate-300 mt-0.5">
                  {selectedTiketDetail.pelapor?.nip || '-'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Unit Kerja / Instansi</p>
                <p className="text-sm font-semibold text-slate-300 mt-0.5">
                  {selectedTiketDetail.pelapor?.unit_kerja || '-'}
                </p>
              </div>
              {selectedTiketDetail.pelapor?.tipe_pelapor === 'admin_komunitas' && (
                <div>
                  <p className="text-xs text-slate-400 font-medium">Komunitas</p>
                  <p className="text-sm font-semibold text-purple-300 mt-0.5">
                    {selectedTiketDetail.pelapor?.nama_komunitas || '-'}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs text-slate-400 font-medium">Waktu Pengiriman</p>
                <p className="text-xs font-semibold text-slate-300 mt-0.5">
                  {selectedTiketDetail.dibuat_pada
                    ? new Date(selectedTiketDetail.dibuat_pada).toLocaleString('id-ID', {
                      dateStyle: 'long',
                      timeStyle: 'short',
                    }) + ' WITA'
                    : '-'}
                </p>
              </div>
              {selectedTiketDetail.penangan && (
                <div>
                  <p className="text-xs text-slate-400 font-medium">Ditangani Oleh</p>
                  <p className="text-xs font-semibold text-slate-300 mt-0.5">
                    {selectedTiketDetail.penangan.nama_lengkap} (NIP. {selectedTiketDetail.penangan.nip})
                  </p>
                </div>
              )}
            </div>

            {/* Subjek & Isi Deskripsi */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Subjek Kendala
              </label>
              <div className="p-3.5 bg-white/[0.05] rounded-2xl border border-white/[0.1] text-sm font-bold text-white backdrop-blur-md">
                {selectedTiketDetail.subjek}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Deskripsi Lengkap Masalah
              </label>
              <div className="p-4 bg-white/[0.05] rounded-2xl border border-white/[0.1] text-sm text-slate-200 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto ios-glass-scroll backdrop-blur-md">
                {selectedTiketDetail.deskripsi}
              </div>
            </div>

            {/* Quick Status Action Buttons */}
            <div className="pt-4 border-t border-white/[0.1]">
              <p className="text-xs font-bold text-slate-300 mb-2.5">
                Tindak Lanjut & Pembaruan Status:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={updatingStatusId === selectedTiketDetail.help_tiket_id || selectedTiketDetail.status === 'terbuka'}
                  onClick={() => handleUpdateStatusTiket(selectedTiketDetail.help_tiket_id, 'terbuka')}
                  className="px-3.5 py-2 rounded-2xl text-xs font-semibold border border-amber-300/35 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  Buka Kembali (Terbuka)
                </button>
                <button
                  type="button"
                  disabled={updatingStatusId === selectedTiketDetail.help_tiket_id || selectedTiketDetail.status === 'diproses'}
                  onClick={() => handleUpdateStatusTiket(selectedTiketDetail.help_tiket_id, 'diproses')}
                  className="px-3.5 py-2 rounded-2xl text-xs font-semibold border border-sky-300/35 bg-sky-400/15 text-sky-200 hover:bg-sky-400/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  Tandai Sedang Diproses
                </button>
                <button
                  type="button"
                  disabled={updatingStatusId === selectedTiketDetail.help_tiket_id || selectedTiketDetail.status === 'selesai'}
                  onClick={() => handleUpdateStatusTiket(selectedTiketDetail.help_tiket_id, 'selesai')}
                  className="px-3.5 py-2 rounded-2xl text-xs font-semibold border border-teal-300/35 bg-teal-400/15 text-teal-200 hover:bg-teal-400/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  Tandai Selesai
                </button>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-4 bg-white/[0.03] border-t border-white/[0.1] flex justify-end">
            <button
              type="button"
              onClick={() => setSelectedTiketDetail(null)}
              className="px-5 py-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.16] text-slate-100 hover:text-white text-xs font-semibold border border-white/[0.12] transition-all cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    )
  }
    </div >
  );
};

export default MonitoringReports;
