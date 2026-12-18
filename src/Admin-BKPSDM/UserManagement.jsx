import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { adminSwalFire, createAdminToast } from './utils/adminAlerts';
import AdminLoadingSkeleton from '../components/AdminLoadingSkeleton';
import AdminBkpsdmProfile from '../components/AdminBkpsdmProfile';
import SearchableCommunitySelect from '../components/SearchableCommunitySelect';
import AdminBkpsdmBackground from './components/AdminBkpsdmBackground';
import AdminBkpsdmThemeToggle from './components/AdminBkpsdmThemeToggle';
import { useAdminBkpsdmTheme } from './utils/adminBkpsdmTheme';
import logoBuleleng from '../assets/logo-removebg-preview 1.png';
import asnCorpuLogo from '../assets/ASN-CORPU.png';
import { getUser, getActiveRole, setActiveRole, logout } from '../utils/auth';
import { getCachedAdminData, setCachedAdminData, clearAdminPageCache } from './utils/adminPageCache';
import {
  Users, BookOpen, MessageSquare, Award, CheckCircle,
  TrendingUp, TrendingDown, ArrowRight, LayoutDashboard,
  ShieldCheck, BarChart3, HelpCircle, LogOut, Bell, Settings,
  Search, ChevronRight, Clock, Book, Menu, X, Plus,
  ClipboardList, Edit, Download, ChevronLeft, Key, Layers, Check, AlertCircle, RefreshCw
} from 'lucide-react';

const Toast = createAdminToast();

const ADMIN_ROLE_FILTERS = [
  {
    key: 'admin_komunitas',
    label: 'Admin Komunitas',
    activeClass: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200 shadow-md font-urbanist',
  },
  {
    key: 'admin_bkpsdm',
    label: 'Admin BKPSDM',
    activeClass: 'bg-rose-500/25 border-rose-400/50 text-rose-200 shadow-md font-urbanist',
  },
  {
    key: 'root',
    label: 'Admin Sistem',
    activeClass: 'bg-indigo-500/25 border-indigo-400/50 text-indigo-200 shadow-md font-urbanist',
  },
];

const AdminSidebar = ({
  activeMenu = 'user-management',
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
              <Users className="w-5 h-5" />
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
            Manajemen Pengguna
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

const StatCard = ({ title, value, icon: Icon, colorClass, iconColorClass, trendText, delay = 0 }) => (
  <div
    className="admin-motion-enter group relative backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/75 border border-white/[0.08] p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-[0_16px_40px_rgba(0,0,0,0.4)] transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between overflow-hidden"
    style={{ '--enter-delay': `${delay}ms` }}
  >
    <div className="flex items-center justify-between mb-3">
      <span className="text-xs sm:text-sm font-bold text-slate-300 tracking-wide font-urbanist uppercase">
        {title}
      </span>
      <div className={`p-2.5 rounded-2xl ${colorClass} backdrop-blur-[16px] border border-white/[0.08] shadow-md transition-transform duration-300 group-hover:scale-110 flex items-center justify-center shrink-0`}>
        <Icon className={`w-5 h-5 ${iconColorClass}`} />
      </div>
    </div>

    <div className="flex items-baseline gap-2 mb-2">
      <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-urbanist">
        <AnimatedCounter end={value} delay={delay + 100} />
      </h3>
      <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse shadow-[0_0_8px_rgba(45,212,191,0.8)]" />
    </div>

    {trendText && (
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 font-urbanist">
        <TrendingUp className="w-3.5 h-3.5 text-teal-400 shrink-0" />
        <span>{trendText}</span>
      </div>
    )}
  </div>
);

const UserManagement = ({ onNavigate, onLogout }) => {
  const { theme } = useAdminBkpsdmTheme();
  const [cachedUsers] = useState(() => getCachedAdminData('user-management'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);

  const [users, setUsers] = useState(cachedUsers?.users || []);
  const [loading, setLoading] = useState(!cachedUsers);
  const [tableLoading, setTableLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationMeta, setPaginationMeta] = useState(cachedUsers?.meta || {
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
    from: 0,
    to: 0,
  });
  const [userStats, setUserStats] = useState(cachedUsers?.stats || {
    total: 0,
    aktif: 0,
    admin_komunitas: 0,
    belum_aktivasi: 0,
  });
  const [komunitasList, setKomunitasList] = useState([]);
  const [filterBelumAktivasi, setFilterBelumAktivasi] = useState(false);
  const [selectedRoleFilters, setSelectedRoleFilters] = useState([]);
  const [fetchError, setFetchError] = useState(null);
  const requestSeqRef = useRef(0);
  const activeAbortRef = useRef(null);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isSyncingSimpeg, setIsSyncingSimpeg] = useState(false);
  const [simpegSyncStatus, setSimpegSyncStatus] = useState('');
  const [editSimpegFeedback, setEditSimpegFeedback] = useState({ type: '', message: '' });
  const activeEditUserIdRef = useRef(null);
  const [isCheckingAddNip, setIsCheckingAddNip] = useState(false);
  const [isAddNipVerified, setIsAddNipVerified] = useState(false);
  const [addSimpegFeedback, setAddSimpegFeedback] = useState({ type: '', message: '' });
  const addNipRequestSeqRef = useRef(0);

  // Form states
  const [formData, setFormData] = useState({
    nip: '', nama_lengkap: '', email: '', roles: ['peserta'],
    jabatan: '', rumpun_jabatan: '', unit_kerja: '', komunitas_id: ''
  });

  useEffect(() => {
    if (!loading) {
      const raf = requestAnimationFrame(() => setHasEntered(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [loading]);

  // Debounce search agar tidak membebani server saat mengetik
  useEffect(() => {
    if (searchTerm === debouncedSearch) return;
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm, debouncedSearch]);

  const fetchUsers = async (
    page = currentPage,
    search = debouncedSearch,
    belumAktivasi = filterBelumAktivasi,
    roleFilters = selectedRoleFilters,
    externalSignal = null
  ) => {
    const requestId = ++requestSeqRef.current;
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
      activeAbortRef.current = null;
    }
    const controller = externalSignal ? null : new AbortController();
    if (controller) {
      activeAbortRef.current = controller;
    }
    const signal = externalSignal || controller?.signal;

    try {
      setTableLoading(true);
      setFetchError(null);
      const params = {
        page: page,
        per_page: 20,
      };
      if (search && search.trim()) {
        params.search = search.trim();
      }
      if (belumAktivasi) {
        params.belum_aktivasi = 1;
      }
      if (Array.isArray(roleFilters) && roleFilters.length > 0) {
        params.peran = roleFilters.join(',');
      }

      const response = await api.get('/admin-bkpsdm/pengguna', { params, signal });
      if (requestId !== requestSeqRef.current) return;

      const res = response.data;
      const resData = res?.data;
      const nextUsers = Array.isArray(resData) ? resData : [];
      setUsers(nextUsers);

      if (res?.meta) {
        setPaginationMeta(res.meta);
        const lastPage = Number(res.meta.last_page) || 1;
        if (page > lastPage) {
          setCurrentPage(lastPage);
        }
      }
      if (res?.stats) {
        setUserStats(res.stats);
      }
      if (
        page === 1 &&
        (!search || !search.trim()) &&
        !belumAktivasi &&
        (!Array.isArray(roleFilters) || roleFilters.length === 0)
      ) {
        setCachedAdminData('user-management', {
          users: nextUsers,
          meta: res?.meta || paginationMeta,
          stats: res?.stats || userStats,
        });
      }
    } catch (error) {
      if (error?.name === 'CanceledError' || error?.name === 'AbortError' || error?.code === 'ERR_CANCELED') {
        return;
      }
      if (requestId !== requestSeqRef.current) return;
      console.error('Failed to fetch users:', error);
      setUsers([]);
      setFetchError(error?.response?.data?.message || 'Gagal memuat daftar pengguna. Silakan coba lagi.');
    } finally {
      if (controller && activeAbortRef.current === controller) {
        activeAbortRef.current = null;
      }
      if (requestId === requestSeqRef.current) {
        setLoading(false);
        setTableLoading(false);
      }
    }
  };

  const fetchKomunitas = async () => {
    try {
      const response = await api.get('/admin-bkpsdm/komunitas');
      const kData = response.data?.data;
      setKomunitasList(Array.isArray(kData) ? kData : (kData?.data || []));
    } catch (error) {
      console.error('Failed to fetch komunitas:', error);
      setKomunitasList([]);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchUsers(currentPage, debouncedSearch, filterBelumAktivasi, selectedRoleFilters, controller.signal);
    return () => controller.abort();
  }, [currentPage, debouncedSearch, filterBelumAktivasi, selectedRoleFilters]);

  useEffect(() => {
    fetchKomunitas();
  }, []);

  const isValidSimpegNip = (nip) => /^\d{18}$/.test(String(nip || '').trim());

  const stripNamaGelar = (rawName) => {
    if (!rawName || typeof rawName !== 'string') return '';
    const normalized = rawName.replace(/\s+/g, ' ').trim();
    if (!normalized) return '';

    const stripLeading = (segment) =>
      segment
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^(?:(?:Prof|Dr|Drs|Dra|Ir|dr|drg|drh|Ns|Apt|KH|K\.H|H|Hj)\.(?:\s+|$))+/iu, '')
        .replace(/^[\s,.]+|[\s,.]+$/g, '');

    const parts = normalized.split(',');
    let clean = stripLeading(parts[0] || '');
    if (!clean && parts[1]) {
      clean = stripLeading(parts[1]);
    }

    return clean.slice(0, 200);
  };

  const resetAddFormState = () => {
    addNipRequestSeqRef.current += 1;
    setFormData({
      nip: '',
      nama_lengkap: '',
      email: '',
      roles: ['peserta'],
      jabatan: '',
      rumpun_jabatan: '',
      unit_kerja: '',
      komunitas_id: ''
    });
    setIsCheckingAddNip(false);
    setIsAddNipVerified(false);
    setAddSimpegFeedback({ type: '', message: '' });
  };

  const closeAddModal = () => {
    setShowAddModal(false);
    resetAddFormState();
  };

  const handleAddNipChange = (nextValue) => {
    const cleaned = nextValue.trimStart();
    if (isAddNipVerified || isCheckingAddNip || addSimpegFeedback.message) {
      addNipRequestSeqRef.current += 1;
      setIsCheckingAddNip(false);
      setIsAddNipVerified(false);
      setAddSimpegFeedback({ type: '', message: '' });
      setFormData((prev) => ({
        ...prev,
        nip: cleaned,
        nama_lengkap: '',
        jabatan: '',
        rumpun_jabatan: '',
        unit_kerja: '',
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, nip: cleaned }));
  };

  const handleCheckAddNipSimpeg = async () => {
    if (isCheckingAddNip) return;

    const targetNip = String(formData.nip || '').trim();
    if (!isValidSimpegNip(targetNip)) {
      const warningMessage = 'Masukkan 18 digit NIP angka yang valid sebelum mengecek data SIMPEG.';
      setAddSimpegFeedback({ type: 'error', message: warningMessage });
      Toast.fire({ icon: 'warning', title: warningMessage });
      return;
    }

    const requestSeq = ++addNipRequestSeqRef.current;
    setIsCheckingAddNip(true);
    setIsAddNipVerified(false);
    setAddSimpegFeedback({ type: '', message: '' });

    try {
      const response = await api.get(`/admin-bkpsdm/simpeg/pegawai/${targetNip}`, {
        params: { include_name: 1 },
      });

      if (requestSeq !== addNipRequestSeqRef.current) return;

      const simpegData = response.data?.data;
      if (!simpegData || typeof simpegData !== 'object') {
        throw new Error('Data pegawai dari SIMPEG tidak valid.');
      }

      const cleanedName = stripNamaGelar(simpegData.nama_lengkap || simpegData.nama || '');
      setFormData((prev) => ({
        ...prev,
        nip: simpegData.nip ? String(simpegData.nip).trim() : targetNip,
        nama_lengkap: cleanedName,
        email: simpegData.email || prev.email || '',
        jabatan: simpegData.jabatan || '',
        rumpun_jabatan: simpegData.rumpun_jabatan || '',
        unit_kerja: simpegData.unit_kerja || '',
      }));
      setIsAddNipVerified(true);

      const successMessage =
        'Data SIMPEG valid. Nama tanpa gelar, jabatan, rumpun jabatan, dan unit kerja terisi otomatis. Lengkapi email dan peran pengguna.';
      setAddSimpegFeedback({ type: 'success', message: successMessage });
      Toast.fire({ icon: 'success', title: 'Data pegawai ditemukan di SIMPEG.' });
    } catch (error) {
      if (requestSeq !== addNipRequestSeqRef.current) return;
      console.error('Failed to check NIP from SIMPEG:', error);
      const errorMessage =
        error.response?.data?.message ||
        'Gagal mengecek NIP ke server SIMPEG. Periksa koneksi atau coba lagi.';
      setIsAddNipVerified(false);
      setFormData((prev) => ({
        ...prev,
        nama_lengkap: '',
        jabatan: '',
        rumpun_jabatan: '',
        unit_kerja: '',
      }));
      setAddSimpegFeedback({ type: 'error', message: errorMessage });
      Toast.fire({ icon: 'error', title: errorMessage });
    } finally {
      if (requestSeq === addNipRequestSeqRef.current) {
        setIsCheckingAddNip(false);
      }
    }
  };

  useEffect(() => {
    if (!showAddModal) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeAddModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAddModal]);

  const closeEditModal = () => {
    activeEditUserIdRef.current = null;
    setShowEditModal(false);
    setSelectedUser(null);
    setIsSyncingSimpeg(false);
    setSimpegSyncStatus('');
    setEditSimpegFeedback({ type: '', message: '' });
  };

  useEffect(() => {
    if (!showEditModal) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeEditModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showEditModal]);

  const handleSyncSimpeg = async () => {
    if (!selectedUser || isSyncingSimpeg) return;

    const targetUserId = selectedUser.pengguna_id;
    const targetNip = String(selectedUser.nip || '').trim();

    if (!isValidSimpegNip(targetNip)) {
      const warningMessage = 'Sinkronisasi SIMPEG hanya tersedia untuk NIP 18 digit.';
      setSimpegSyncStatus(warningMessage);
      Toast.fire({ icon: 'warning', title: warningMessage });
      return;
    }

    setIsSyncingSimpeg(true);
    setSimpegSyncStatus('');
    setEditSimpegFeedback({ type: '', message: '' });

    try {
      const response = await api.get(`/admin-bkpsdm/simpeg/pegawai/${targetNip}`);
      if (String(activeEditUserIdRef.current) !== String(targetUserId)) {
        return;
      }

      const simpegData = response.data?.data;
      if (!simpegData || typeof simpegData !== 'object') {
        throw new Error('Data dari SIMPEG tidak valid.');
      }

      const cleanedName = stripNamaGelar(simpegData.nama_lengkap || simpegData.nama || '');

      // Sinkronkan nama tanpa gelar bersama jabatan, rumpun_jabatan, dan unit_kerja.
      setSelectedUser((prev) => {
        if (!prev || String(prev.pengguna_id) !== String(targetUserId)) {
          return prev;
        }
        return {
          ...prev,
          nama_lengkap: cleanedName || prev.nama_lengkap || '',
          jabatan: simpegData.jabatan ?? prev.jabatan ?? '',
          rumpun_jabatan: simpegData.rumpun_jabatan ?? prev.rumpun_jabatan ?? '',
          unit_kerja: simpegData.unit_kerja ?? prev.unit_kerja ?? '',
        };
      });

      const successMessage =
        'Data nama (tanpa gelar), jabatan, rumpun jabatan, dan unit kerja disinkronkan dari SIMPEG. Klik Update untuk menyimpan.';
      setSimpegSyncStatus(successMessage);
      setEditSimpegFeedback({ type: 'success', message: successMessage });
      Toast.fire({ icon: 'success', title: successMessage });
    } catch (error) {
      if (String(activeEditUserIdRef.current) !== String(targetUserId)) {
        return;
      }
      console.error('Failed to sync from SIMPEG:', error);
      const errorMessage =
        error.response?.data?.message ||
        'Gagal mengambil data dari SIMPEG. Periksa koneksi atau coba lagi.';
      setSimpegSyncStatus(errorMessage);
      setEditSimpegFeedback({ type: 'error', message: errorMessage });
      Toast.fire({ icon: 'error', title: errorMessage });
    } finally {
      if (
        activeEditUserIdRef.current === null ||
        String(activeEditUserIdRef.current) === String(targetUserId)
      ) {
        setIsSyncingSimpeg(false);
      }
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!isAddNipVerified) {
        Toast.fire({ icon: 'warning', title: 'Silakan cek dan validasi data NIP dari SIMPEG terlebih dahulu.' });
        return;
      }
      if (!formData.roles || formData.roles.length === 0) {
        Toast.fire({ icon: 'error', title: 'Pilih minimal satu peran untuk pengguna.' });
        return;
      }
      if (!formData.email || !formData.email.trim()) {
        Toast.fire({ icon: 'error', title: 'Email wajib diisi untuk aktivasi dan pengiriman kode OTP.' });
        return;
      }
      const payload = {
        ...formData,
        nip: String(formData.nip || '').trim(),
        nama_lengkap: stripNamaGelar(formData.nama_lengkap),
        email: formData.email.trim(),
      };

      if (!payload.nama_lengkap) {
        Toast.fire({ icon: 'error', title: 'Nama lengkap dari SIMPEG belum tersedia.' });
        return;
      }

      if (!payload.roles.includes('admin_komunitas')) {
        delete payload.komunitas_id;
      } else if (!payload.komunitas_id) {
        Toast.fire({ icon: 'error', title: 'Komunitas harus dipilih jika memiliki peran Admin Komunitas.' });
        return;
      }

      await api.post('/admin-bkpsdm/pengguna', payload);
      clearAdminPageCache('monitoring-reports');
      closeAddModal();
      fetchUsers();
      Toast.fire({
        icon: 'success',
        title: 'Pengguna berhasil ditambahkan. Minta pengguna membuat kata sandi via Lupa Kata Sandi.'
      });
    } catch (error) {
      console.error('Failed to add user:', error);
      Toast.fire({
        icon: 'error',
        title: error.response?.data?.message || 'Gagal menambahkan pengguna. Periksa kembali NIP/Email.'
      });
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const currentRoles = selectedUser.roles && selectedUser.roles.length > 0
        ? selectedUser.roles
        : (selectedUser.peran ? [selectedUser.peran] : ['peserta']);

      if (currentRoles.length === 0) {
        Toast.fire({ icon: 'error', title: 'Pilih minimal satu peran untuk pengguna.' });
        return;
      }

      if (currentRoles.includes('admin_komunitas') && !selectedUser.komunitas_id) {
        Toast.fire({ icon: 'error', title: 'Komunitas harus dipilih jika memiliki peran Admin Komunitas.' });
        return;
      }

      const cleanedNamaLengkap = stripNamaGelar(selectedUser.nama_lengkap || '');
      const payload = {
        ...(cleanedNamaLengkap ? { nama_lengkap: cleanedNamaLengkap } : {}),
        roles: currentRoles,
        status: selectedUser.status,
        email: selectedUser.email ? selectedUser.email.trim() : null,
        jabatan: selectedUser.jabatan ? selectedUser.jabatan.trim() : null,
        rumpun_jabatan: selectedUser.rumpun_jabatan || null,
        unit_kerja: selectedUser.unit_kerja ? selectedUser.unit_kerja.trim() : null,
        komunitas_id: currentRoles.includes('admin_komunitas') ? selectedUser.komunitas_id : null
      };

      const res = await api.put(`/admin-bkpsdm/pengguna/${selectedUser.pengguna_id}`, payload);
      const updatedUser = res.data?.data;
      const currentUser = getUser();
      if (currentUser && String(currentUser.pengguna_id) === String(selectedUser.pengguna_id)) {
        const newUserObj = {
          ...currentUser,
          ...(updatedUser || {}),
          roles: currentRoles,
          peran: currentRoles[0] || currentUser.peran
        };
        localStorage.setItem('user', JSON.stringify(newUserObj));
        if (!currentRoles.includes(getActiveRole())) {
          setActiveRole(currentRoles[0] || 'admin_bkpsdm');
        }
      }

      clearAdminPageCache('monitoring-reports');
      closeEditModal();
      fetchUsers();
      Toast.fire({
        icon: 'success',
        title: 'Pengguna berhasil diperbarui'
      });
    } catch (error) {
      console.error('Failed to update user:', error);
      Toast.fire({
        icon: 'error',
        title: error.response?.data?.message || 'Gagal memperbarui pengguna.'
      });
    }
  };

  const handleResetPassword = async (user) => {
    const userName = user?.nama_lengkap || 'pengguna';
    const result = await adminSwalFire({
      title: 'Reset Kata Sandi Pengguna?',
      html: `<div class="text-left text-sm text-slate-300 space-y-2">
        <p>Kata sandi akun <b>${userName}</b> (${user?.nip}) akan direset menggunakan <b>karakter acak sistem</b>.</p>
        <div class="text-amber-200 bg-amber-500/10 p-3 rounded-xl border border-amber-500/30 text-xs leading-relaxed">
          <b>Catatan Keamanan:</b>
          <ul class="list-disc ml-4 mt-1 space-y-0.5">
            <li>Pengguna tidak dapat login menggunakan kata sandi lama atau 8 digit NIP.</li>
            <li>Seluruh sesi login aktif pengguna akan dicabut.</li>
            <li>Pengguna wajib mengatur kata sandi baru melalui menu <b>"Lupa Kata Sandi"</b> menggunakan kode OTP email.</li>
          </ul>
        </div>
      </div>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Reset Sandi',
      cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
      try {
        const res = await api.post(`/admin-bkpsdm/pengguna/${user.pengguna_id}/reset-password`);
        Toast.fire({
          icon: 'success',
          title: res.data?.message || 'Kata sandi pengguna berhasil direset secara acak. Pengguna harus membuat sandi baru via Lupa Kata Sandi.'
        });
        fetchUsers();
      } catch (error) {
        console.error('Failed to reset password:', error);
        Toast.fire({
          icon: 'error',
          title: error.response?.data?.message || 'Gagal mereset kata sandi'
        });
      }
    }
  };

  const getRoleBadge = (rolesOrRole) => {
    const roles = Array.isArray(rolesOrRole) && rolesOrRole.length > 0 ? rolesOrRole : [rolesOrRole || 'peserta'];
    return (
      <div className="flex flex-wrap gap-1">
        {roles.map((role) => {
          switch (role) {
            case 'root':
              return (
                <span key={role} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-urbanist bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  Admin Sistem
                </span>
              );
            case 'admin_bkpsdm':
              return (
                <span key={role} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-urbanist bg-rose-500/20 text-rose-300 border border-rose-400/30">
                  Admin BKPSDM
                </span>
              );
            case 'admin_komunitas':
              return (
                <span key={role} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-urbanist bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Admin Komunitas
                </span>
              );
            default:
              return (
                <span key={role} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-urbanist bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  Peserta
                </span>
              );
          }
        })}
      </div>
    );
  };

  const getStatusBadge = (user) => {
    const status = typeof user === 'object' ? user.status : user;
    const sudahAktivasi = typeof user === 'object' ? user.sudah_aktivasi : true;

    return (
      <div className="flex flex-col gap-1 items-start">
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${status === 'aktif' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]'}`}></div>
          <span className={`text-xs font-semibold font-urbanist capitalize ${status === 'aktif' ? 'text-emerald-300' : 'text-rose-300'}`}>
            {status || 'nonaktif'}
          </span>
        </div>
        {sudahAktivasi === false && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold font-urbanist bg-amber-500/20 text-amber-300 border border-amber-400/30">
            Belum aktivasi
          </span>
        )}
      </div>
    );
  };

  const filteredUsers = Array.isArray(users) ? users : [];
  const hasActiveFilters = filterBelumAktivasi || selectedRoleFilters.length > 0;
  const hasActiveSearchOrFilters = Boolean(searchTerm.trim()) || hasActiveFilters;

  const toggleRoleFilter = (roleKey) => {
    setSelectedRoleFilters((prev) =>
      prev.includes(roleKey)
        ? prev.filter((item) => item !== roleKey)
        : [...prev, roleKey]
    );
    setCurrentPage(1);
  };

  const resetFiltersOnly = () => {
    setFilterBelumAktivasi(false);
    setSelectedRoleFilters([]);
    setCurrentPage(1);
  };

  const resetAllFilters = () => {
    setSearchTerm('');
    setDebouncedSearch('');
    setFilterBelumAktivasi(false);
    setSelectedRoleFilters([]);
    setCurrentPage(1);
  };

  const filterButtonBaseClass =
    'inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-semibold font-urbanist transition-all border cursor-pointer';
  const filterButtonInactiveClass =
    'backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border-white/[0.08] text-slate-300 hover:text-white';

  const getPageNumbers = () => {
    const totalPages = paginationMeta.last_page || 1;
    const current = currentPage;
    const delta = 2;
    const range = [];
    const rangeWithDots = [];
    let l;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= current - delta && i <= current + delta)) {
        range.push(i);
      }
    }

    for (let i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    }

    return rangeWithDots;
  };

  if (loading) return <AdminLoadingSkeleton />;

  return (
    <div
      data-admin-theme={theme}
      className="min-h-screen text-slate-100 flex font-sk-modernist admin-dashboard-container relative overflow-x-hidden selection:bg-teal-500/30 selection:text-teal-200"
    >
      <AdminBkpsdmBackground />

      <AdminSidebar
        activeMenu="user-management"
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

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 w-full relative">

          {/* Subheader glass bar with action button */}
          <div style={{ '--enter-delay': '0ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-3xl p-5 sm:p-6 mb-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm text-slate-200 font-sk-modernist max-w-xl leading-relaxed">
                Kelola data, peran, dan status seluruh pengguna platform ASN Corporate University.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (komunitasList.length === 0) fetchKomunitas();
                  resetAddFormState();
                  setShowAddModal(true);
                }}
                className="backdrop-blur-2xl bg-teal-500/25 hover:bg-teal-500/35 border border-teal-400/50 hover:border-teal-300 text-teal-100 hover:text-white px-4 py-2.5 sm:px-5 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-semibold font-urbanist transition-all duration-200 flex items-center gap-2 shadow-lg shadow-teal-500/20 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5 text-teal-300" />
                Tambah Pengguna Baru
              </button>
            </div>
          </div>

          {/* Stats section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <StatCard
              title="Total Pengguna"
              value={userStats.total || paginationMeta.total || 0}
              icon={Users}
              colorClass="bg-sky-500/20 border-sky-400/30 text-sky-300"
              iconColorClass="text-sky-300"
              trendText="Terdaftar di platform"
              delay={40}
              isEntered={hasEntered}
            />
            <StatCard
              title="Pengguna Aktif"
              value={userStats.aktif || 0}
              icon={CheckCircle}
              colorClass="bg-teal-500/20 border-teal-400/30 text-teal-300"
              iconColorClass="text-teal-300"
              trendText="Akun berstatus aktif"
              delay={80}
              isEntered={hasEntered}
            />
            <StatCard
              title="Admin Komunitas"
              value={userStats.admin_komunitas || 0}
              icon={ClipboardList}
              colorClass="bg-amber-500/20 border-amber-400/30 text-amber-300"
              iconColorClass="text-amber-300"
              trendText="Pengelola materi komunitas"
              delay={120}
              isEntered={hasEntered}
            />
          </div>

          {/* Table section */}
          <div className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] overflow-hidden mb-8" style={{ '--enter-delay': '160ms' }}>
            <div className="p-4 sm:p-5 border-b border-white/[0.08] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-wrap items-center gap-2.5 w-full">
                <div className="relative w-full sm:w-64">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-300" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari pengguna / rumpun..."
                    aria-label="Cari pengguna atau rumpun jabatan"
                    className="backdrop-blur-[16px] bg-slate-950/55 hover:bg-slate-950/70 focus:bg-slate-950/85 border border-white/[0.08] rounded-2xl pl-10 pr-4 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-sk-modernist text-white placeholder-slate-400 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 w-full transition-all"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label="Filter daftar pengguna">
                  <button
                    type="button"
                    aria-pressed={filterBelumAktivasi}
                    onClick={() => {
                      setFilterBelumAktivasi(!filterBelumAktivasi);
                      setCurrentPage(1);
                    }}
                    className={`${filterButtonBaseClass} ${filterBelumAktivasi
                      ? 'bg-amber-500/25 border-amber-400/50 text-amber-200 shadow-md'
                      : filterButtonInactiveClass
                      }`}
                  >
                    {filterBelumAktivasi && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    <span>{filterBelumAktivasi ? 'Filter Aktif: Belum Aktivasi' : 'Filter: Belum Aktivasi'}</span>
                  </button>

                  {ADMIN_ROLE_FILTERS.map((roleFilter) => {
                    const isActive = selectedRoleFilters.includes(roleFilter.key);
                    return (
                      <button
                        key={roleFilter.key}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => toggleRoleFilter(roleFilter.key)}
                        className={`${filterButtonBaseClass} ${isActive ? roleFilter.activeClass : filterButtonInactiveClass
                          }`}
                      >
                        {isActive && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                        <span>{isActive ? `Filter Aktif: ${roleFilter.label}` : `Filter: ${roleFilter.label}`}</span>
                      </button>
                    );
                  })}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFiltersOnly}
                      className="inline-flex items-center px-3 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-semibold font-urbanist text-teal-200 bg-teal-500/20 border border-teal-400/40 hover:bg-teal-500/30 transition-all cursor-pointer"
                    >
                      Reset Filter
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto relative">
              {tableLoading && (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-10 transition-opacity">
                  <div className="inline-flex items-center gap-2.5 px-4 py-2.5 backdrop-blur-2xl bg-white/[0.1] rounded-2xl shadow-xl border border-white/20 text-xs font-semibold font-urbanist text-teal-300">
                    <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                    Memuat data...
                  </div>
                </div>
              )}
              <table className="w-full text-left border-collapse min-w-[1100px]">
                <thead>
                  <tr className="bg-slate-950/45 border-b border-white/[0.08]">
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">NAMA & NIP</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">EMAIL</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">PERAN</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">JABATAN</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">RUMPUN JABATAN</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">UNIT KERJA</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">STATUS</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08]">
                  {filteredUsers.map((user) => (
                    <tr key={user.pengguna_id} className="hover:bg-white/[0.05] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-extrabold text-sm shrink-0 bg-teal-500/20 text-teal-300 border border-teal-500/30 font-urbanist shadow-sm">
                            {user.nama_lengkap.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-white text-sm font-urbanist">{user.nama_lengkap}</p>
                            <p className="text-xs text-slate-400 mt-0.5 font-sk-modernist">{user.nip}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {user.email ? (
                          <p className="text-sm text-slate-200 font-medium font-sk-modernist">{user.email}</p>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-urbanist">
                            Email belum ada
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {getRoleBadge(user.roles || user.peran)}
                      </td>
                      <td className="px-6 py-4">
                        {user.jabatan ? (
                          <p className="text-sm text-slate-200 font-medium font-sk-modernist max-w-[200px] truncate" title={user.jabatan}>
                            {user.jabatan}
                          </p>
                        ) : (
                          <span className="text-sm text-slate-500 font-normal">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {user.rumpun_jabatan ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-xl text-xs font-semibold bg-white/[0.08] text-teal-300 border border-teal-400/30 font-urbanist">
                            {user.rumpun_jabatan}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-500">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-300 font-medium font-sk-modernist">{user.unit_kerja || '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(user)}
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        {user.nip === 'root' || user.peran === 'root' ? (
                          <span className="text-xs text-slate-400 italic px-2 py-1 bg-white/[0.06] rounded-xl border border-white/10">
                            Dilindungi
                          </span>
                        ) : (
                          <>
                            <button
                              onClick={() => handleResetPassword(user)}
                              title="Reset Kata Sandi"
                              className="p-2 text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 rounded-xl transition-all cursor-pointer"
                            >
                              <Key className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (komunitasList.length === 0) fetchKomunitas();
                                const userRoles = Array.isArray(user.roles) && user.roles.length > 0
                                  ? user.roles
                                  : (user.peran ? [user.peran] : ['peserta']);
                                activeEditUserIdRef.current = user.pengguna_id;
                                setIsSyncingSimpeg(false);
                                setSimpegSyncStatus('');
                                setEditSimpegFeedback({ type: '', message: '' });
                                setSelectedUser({
                                  ...user,
                                  roles: userRoles,
                                  email: user.email || '',
                                  jabatan: user.jabatan || '',
                                  rumpun_jabatan: user.rumpun_jabatan || '',
                                  unit_kerja: user.unit_kerja || ''
                                });
                                setShowEditModal(true);
                              }}
                              title="Edit Pengguna"
                              className="p-2 text-teal-300 hover:text-teal-200 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/20 rounded-xl transition-all cursor-pointer"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                  {fetchError ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-8 text-center">
                        <div className="inline-flex flex-col items-center gap-3 max-w-md mx-auto">
                          <div className="inline-flex items-center gap-2 text-rose-300 text-sm font-semibold font-urbanist">
                            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{fetchError}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => fetchUsers(currentPage, debouncedSearch, filterBelumAktivasi, selectedRoleFilters)}
                            className="px-4 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-semibold font-urbanist bg-teal-500/30 text-teal-200 hover:bg-teal-500/40 border border-teal-400/40 transition-all cursor-pointer"
                          >
                            Coba Lagi
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="8" className="px-6 py-8 text-center text-slate-300">
                        <div className="inline-flex flex-col items-center gap-3">
                          <p className="text-sm font-sk-modernist">
                            {hasActiveSearchOrFilters
                              ? 'Tidak ada pengguna yang sesuai dengan filter atau pencarian.'
                              : 'Belum ada pengguna terdaftar.'}
                          </p>
                          {hasActiveSearchOrFilters && (
                            <button
                              type="button"
                              onClick={resetAllFilters}
                              className="px-4 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-semibold font-urbanist backdrop-blur-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/20 text-slate-200 transition-all cursor-pointer"
                            >
                              Reset Filter
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {!fetchError && paginationMeta.total > 0 && (
              <div className="px-4 sm:px-6 py-4 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-950/35">
                <div className="text-xs sm:text-sm text-slate-300 text-center md:text-left font-sk-modernist">
                  Menampilkan <span className="font-semibold text-white font-urbanist">{paginationMeta.from || 0}</span> - <span className="font-semibold text-white font-urbanist">{paginationMeta.to || 0}</span> dari <span className="font-semibold text-white font-urbanist">{paginationMeta.total?.toLocaleString('id-ID') || 0}</span> pengguna
                </div>

                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage <= 1 || tableLoading}
                    className="px-3 py-1.5 backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border border-white/[0.08] rounded-xl text-xs sm:text-sm font-semibold font-urbanist text-slate-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Sebelumnya</span>
                  </button>

                  {getPageNumbers().map((pageItem, idx) => (
                    pageItem === '...' ? (
                      <span key={`dots-${idx}`} className="px-2 py-1 text-slate-400 text-sm select-none">...</span>
                    ) : (
                      <button
                        key={pageItem}
                        onClick={() => setCurrentPage(pageItem)}
                        disabled={tableLoading}
                        className={`min-w-8 h-8 px-2.5 rounded-xl text-xs sm:text-sm font-semibold font-urbanist transition-all cursor-pointer ${currentPage === pageItem
                          ? 'bg-teal-500/30 text-teal-200 border border-teal-400/50 shadow-md shadow-teal-500/20'
                          : 'text-slate-300 hover:bg-slate-900/70 hover:text-white border border-white/[0.08]'
                          }`}
                      >
                        {pageItem}
                      </button>
                    )
                  ))}

                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, paginationMeta.last_page))}
                    disabled={currentPage >= paginationMeta.last_page || tableLoading}
                    className="px-3 py-1.5 backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border border-white/[0.08] rounded-xl text-xs sm:text-sm font-semibold font-urbanist text-slate-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <span className="hidden sm:inline">Berikutnya</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Add User Modal */}
          {showAddModal && (() => {
            const canCheckAddNip = isValidSimpegNip(formData.nip);
            const simpegLockedFieldClass =
              'w-full bg-white/[0.06] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-white/[0.03]';
            const addEditableFieldClass =
              'w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white/[0.06]';

            return (
            <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-user-modal-title"
                className="ios-glass-modal rounded-[28px] max-w-md w-full p-6 max-h-[90vh] overflow-y-auto text-slate-100 animate-in zoom-in-95 duration-200"
              >
                <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-white/[0.1]">
                  <h2 id="add-user-modal-title" className="text-lg sm:text-xl font-bold text-white font-urbanist tracking-tight">Tambah Pengguna Baru</h2>
                  <button
                    type="button"
                    onClick={closeAddModal}
                    aria-label="Tutup modal tambah pengguna"
                    className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 inline-flex items-center justify-center text-slate-300 hover:text-white p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <form onSubmit={handleAddSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="add-user-nip" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">NIP</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        id="add-user-nip"
                        name="nip"
                        required
                        type="text"
                        inputMode="numeric"
                        maxLength={18}
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        aria-describedby="add-nip-hint"
                        value={formData.nip}
                        onChange={e => handleAddNipChange(e.target.value)}
                        className="flex-1 min-w-0 bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-mono"
                        placeholder="Masukkan 18 digit NIP"
                      />
                      <button
                        type="button"
                        onClick={handleCheckAddNipSimpeg}
                        disabled={isCheckingAddNip || !canCheckAddNip}
                        aria-busy={isCheckingAddNip}
                        title={
                          !canCheckAddNip
                            ? 'Masukkan 18 digit NIP angka untuk mengecek data SIMPEG'
                            : 'Cek dan tarik data pegawai dari SIMPEG'
                        }
                        className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-2xl text-xs font-semibold font-urbanist bg-teal-500/20 hover:bg-teal-500/30 active:bg-teal-500/35 border border-teal-400/40 text-teal-200 hover:text-white disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 shrink-0 ${isCheckingAddNip ? 'motion-safe:animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>{isCheckingAddNip ? 'Mengecek...' : 'Cek Data SIMPEG'}</span>
                      </button>
                    </div>
                    {addSimpegFeedback.type === 'success' ? (
                      <div id="add-nip-hint" className="mt-2 flex items-start gap-2 rounded-xl px-3 py-2 bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-sk-modernist leading-relaxed">
                        <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{addSimpegFeedback.message}</span>
                      </div>
                    ) : addSimpegFeedback.type === 'error' ? (
                      <div id="add-nip-hint" className="mt-2 flex items-start gap-2 rounded-xl px-3 py-2 bg-rose-500/15 border border-rose-400/30 text-rose-300 text-[11px] font-sk-modernist leading-relaxed">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{addSimpegFeedback.message}</span>
                      </div>
                    ) : (
                      <p id="add-nip-hint" className="text-[11px] text-slate-300/80 mt-1.5 font-sk-modernist">
                        Masukkan 18 digit NIP lalu klik Cek Data SIMPEG. Kolom lainnya terisi otomatis setelah NIP terverifikasi.
                      </p>
                    )}
                    <p role="status" aria-live="polite" className="sr-only">
                      {addSimpegFeedback.message}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="add-user-nama" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Nama Lengkap</label>
                    <input
                      id="add-user-nama"
                      name="nama_lengkap"
                      required
                      disabled
                      type="text"
                      maxLength={200}
                      value={formData.nama_lengkap}
                      onChange={e => setFormData({ ...formData, nama_lengkap: e.target.value })}
                      className={simpegLockedFieldClass}
                      placeholder="Terisi otomatis dari SIMPEG (tanpa gelar)"
                    />
                    <p className="text-[11px] text-slate-300/80 mt-1 font-sk-modernist">
                      Otomatis diisi dari SIMPEG tanpa gelar akademik atau profesi.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="add-user-email" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Email</label>
                    <input
                      id="add-user-email"
                      name="email"
                      required
                      disabled={!isAddNipVerified}
                      type="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className={addEditableFieldClass}
                      placeholder="email@instansi.go.id"
                    />
                    <p className="text-[11px] text-slate-300/80 mt-1.5 font-sk-modernist">Email dipakai untuk kode OTP. Kata sandi awal dibuat acak oleh sistem; pengguna membuat kata sandi sendiri lewat Lupa Kata Sandi.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">
                      Peran Pengguna <span className="text-[11px] text-slate-400 font-normal font-sk-modernist">(Bisa dipilih lebih dari satu)</span>
                    </label>
                    <div className={`space-y-2.5 p-3.5 bg-white/[0.04] border border-white/[0.1] rounded-2xl shadow-[inset_0_1px_2px_rgba(0,0,0,0.15)] ${!isAddNipVerified ? 'opacity-50' : ''}`}>
                      <label className={`flex items-center gap-2.5 ${isAddNipVerified ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
                        <input
                          type="checkbox"
                          disabled={!isAddNipVerified}
                          checked={formData.roles.includes('peserta')}
                          onChange={(e) => {
                            const newRoles = e.target.checked
                              ? [...formData.roles, 'peserta']
                              : formData.roles.filter(r => r !== 'peserta');
                            setFormData({ ...formData, roles: newRoles });
                          }}
                          className="w-4 h-4 rounded border-white/30 text-teal-500 focus:ring-teal-400/30 bg-white/10 disabled:cursor-not-allowed"
                        />
                        <div>
                          <span className="text-sm font-semibold text-white font-urbanist">Peserta</span>
                          <span className="text-xs text-slate-400 block font-sk-modernist">Mengikuti kursus & pelatihan</span>
                        </div>
                      </label>

                      <label className={`flex items-center gap-2.5 ${isAddNipVerified ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
                        <input
                          type="checkbox"
                          disabled={!isAddNipVerified}
                          checked={formData.roles.includes('admin_komunitas')}
                          onChange={(e) => {
                            const newRoles = e.target.checked
                              ? [...formData.roles, 'admin_komunitas']
                              : formData.roles.filter(r => r !== 'admin_komunitas');
                            setFormData({ ...formData, roles: newRoles });
                          }}
                          className="w-4 h-4 rounded border-white/30 text-teal-500 focus:ring-teal-400/30 bg-white/10 disabled:cursor-not-allowed"
                        />
                        <div>
                          <span className="text-sm font-semibold text-white font-urbanist">Admin Komunitas</span>
                          <span className="text-xs text-slate-400 block font-sk-modernist">Mengelola konten pelatihan komunitas</span>
                        </div>
                      </label>

                      <label className={`flex items-center gap-2.5 ${isAddNipVerified ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
                        <input
                          type="checkbox"
                          disabled={!isAddNipVerified}
                          checked={formData.roles.includes('admin_bkpsdm')}
                          onChange={(e) => {
                            const newRoles = e.target.checked
                              ? [...formData.roles, 'admin_bkpsdm']
                              : formData.roles.filter(r => r !== 'admin_bkpsdm');
                            setFormData({ ...formData, roles: newRoles });
                          }}
                          className="w-4 h-4 rounded border-white/30 text-teal-500 focus:ring-teal-400/30 bg-white/10 disabled:cursor-not-allowed"
                        />
                        <div>
                          <span className="text-sm font-semibold text-white font-urbanist">Admin BKPSDM</span>
                          <span className="text-xs text-slate-400 block font-sk-modernist">Super admin pengelolaan platform</span>
                        </div>
                      </label>
                    </div>
                  </div>
                  {isAddNipVerified && formData.roles.includes('admin_komunitas') && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1 font-urbanist">
                        Pilih Komunitas <span className="text-rose-400">*</span>
                      </label>
                      <SearchableCommunitySelect
                        komunitasList={komunitasList}
                        value={formData.komunitas_id}
                        onChange={(komunitasId) => setFormData({ ...formData, komunitas_id: komunitasId })}
                        placeholder="Pilih atau cari komunitas..."
                        theme={theme}
                        required
                      />
                      <p className="text-[11px] text-slate-400 mt-1 font-sk-modernist">Pilih komunitas yang dikelola oleh Admin Komunitas ini.</p>
                    </div>
                  )}
                  <div>
                    <label htmlFor="add-user-jabatan" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Jabatan</label>
                    <input
                      id="add-user-jabatan"
                      name="jabatan"
                      disabled
                      type="text"
                      maxLength={150}
                      value={formData.jabatan}
                      onChange={e => setFormData({ ...formData, jabatan: e.target.value })}
                      className={simpegLockedFieldClass}
                      placeholder="Terisi otomatis dari SIMPEG"
                    />
                  </div>
                  <div>
                    <label htmlFor="add-user-rumpun" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Rumpun Jabatan</label>
                    <select
                      id="add-user-rumpun"
                      name="rumpun_jabatan"
                      disabled
                      value={formData.rumpun_jabatan}
                      onChange={e => setFormData({ ...formData, rumpun_jabatan: e.target.value })}
                      className={`${simpegLockedFieldClass} [&>option]:bg-slate-900 [&>option]:text-white`}
                    >
                      <option value="">Terisi otomatis dari SIMPEG</option>
                      <option value="JPT">JPT (Jabatan Pimpinan Tinggi)</option>
                      <option value="JA">JA (Jabatan Administrasi)</option>
                      <option value="JF">JF (Jabatan Fungsional)</option>
                      <option value="JP">JP (Jabatan Pelaksana)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="add-user-unit-kerja" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Unit Kerja</label>
                    <input
                      id="add-user-unit-kerja"
                      name="unit_kerja"
                      disabled
                      type="text"
                      maxLength={200}
                      value={formData.unit_kerja}
                      onChange={e => setFormData({ ...formData, unit_kerja: e.target.value })}
                      className={simpegLockedFieldClass}
                      placeholder="Terisi otomatis dari SIMPEG"
                    />
                  </div>
                  <div className="pt-4 border-t border-white/[0.1] flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={closeAddModal}
                      className="bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-slate-200 hover:text-white px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-2xl text-xs sm:text-sm font-semibold font-urbanist transition-all cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={!isAddNipVerified || isCheckingAddNip}
                      className="bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 font-bold border border-teal-300/40 px-5 py-2 min-h-[44px] sm:min-h-[38px] rounded-2xl text-xs sm:text-sm font-urbanist transition-all shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-45 disabled:hover:scale-100 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              </div>
            </div>
            );
          })()}

          {/* Edit User Modal */}
          {showEditModal && selectedUser && (() => {
            const canSyncSimpeg = isValidSimpegNip(selectedUser.nip);
            return (
            <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-user-modal-title"
                className="ios-glass-modal rounded-[28px] max-w-md w-full p-6 max-h-[90vh] overflow-y-auto text-slate-100 animate-in zoom-in-95 duration-200"
              >
                <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-white/[0.1]">
                  <h2 id="edit-user-modal-title" className="text-lg sm:text-xl font-bold text-white font-urbanist tracking-tight">Edit Pengguna</h2>
                  <button
                    type="button"
                    onClick={closeEditModal}
                    aria-label="Tutup modal edit pengguna"
                    className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 inline-flex items-center justify-center text-slate-300 hover:text-white p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="mb-4 p-3.5 bg-white/[0.05] border border-white/[0.12] rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-white text-base font-urbanist break-words">{selectedUser.nama_lengkap}</p>
                    <p className="text-xs text-slate-300 font-mono mt-0.5">{selectedUser.nip}</p>
                    {!canSyncSimpeg && (
                      <p id="simpeg-sync-hint" className="text-[11px] text-amber-300 mt-1 font-sk-modernist">
                        Sinkronisasi SIMPEG memerlukan NIP 18 digit angka.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleSyncSimpeg}
                    disabled={isSyncingSimpeg || !canSyncSimpeg}
                    aria-busy={isSyncingSimpeg}
                    aria-describedby={!canSyncSimpeg ? 'simpeg-sync-hint' : undefined}
                    title={
                      !canSyncSimpeg
                        ? 'Sinkronisasi SIMPEG hanya tersedia untuk NIP 18 digit angka'
                        : 'Tarik nama (tanpa gelar), jabatan, rumpun jabatan, dan unit kerja terbaru dari SIMPEG'
                    }
                    className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl text-xs font-semibold font-urbanist bg-teal-500/20 hover:bg-teal-500/30 active:bg-teal-500/35 border border-teal-400/40 text-teal-200 hover:text-white disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 shrink-0 ${isSyncingSimpeg ? 'motion-safe:animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isSyncingSimpeg ? 'Menyinkronkan...' : 'Sinkronisasi SIMPEG'}</span>
                  </button>
                </div>
                {editSimpegFeedback.type === 'success' && (
                  <div className="mb-4 flex items-start gap-2 rounded-xl px-3 py-2 bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-sk-modernist leading-relaxed">
                    <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{editSimpegFeedback.message}</span>
                  </div>
                )}
                {editSimpegFeedback.type === 'error' && (
                  <div className="mb-4 flex items-start gap-2 rounded-xl px-3 py-2 bg-rose-500/15 border border-rose-400/30 text-rose-300 text-[11px] font-sk-modernist leading-relaxed">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{editSimpegFeedback.message}</span>
                  </div>
                )}
                <p role="status" aria-live="polite" className="sr-only">
                  {simpegSyncStatus}
                </p>
                <form onSubmit={handleEditSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="edit-user-email" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Email</label>
                    <input
                      id="edit-user-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={selectedUser.email || ''}
                      onChange={e => setSelectedUser({ ...selectedUser, email: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                      placeholder="email@instansi.go.id"
                    />
                    <p className="text-[11px] text-slate-300/80 mt-1.5 font-sk-modernist">Pastikan email benar dan aktif agar pengguna dapat menerima kode OTP aktivasi/reset kata sandi.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">
                      Peran Pengguna <span className="text-[11px] text-slate-400 font-normal font-sk-modernist">(Bisa dipilih lebih dari satu)</span>
                    </label>
                    <div className="space-y-2.5 p-3.5 bg-white/[0.04] border border-white/[0.1] rounded-2xl shadow-[inset_0_1px_2px_rgba(0,0,0,0.15)]">
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(selectedUser.roles || [selectedUser.peran]).includes('peserta')}
                          onChange={(e) => {
                            const current = selectedUser.roles || [selectedUser.peran];
                            const newRoles = e.target.checked
                              ? [...current, 'peserta']
                              : current.filter(r => r !== 'peserta');
                            setSelectedUser({ ...selectedUser, roles: newRoles });
                          }}
                          className="w-4 h-4 rounded border-white/30 text-teal-500 focus:ring-teal-400/30 bg-white/10"
                        />
                        <div>
                          <span className="text-sm font-semibold text-white font-urbanist">Peserta</span>
                          <span className="text-xs text-slate-400 block font-sk-modernist">Mengikuti kursus & pelatihan</span>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(selectedUser.roles || [selectedUser.peran]).includes('admin_komunitas')}
                          onChange={(e) => {
                            const current = selectedUser.roles || [selectedUser.peran];
                            const newRoles = e.target.checked
                              ? [...current, 'admin_komunitas']
                              : current.filter(r => r !== 'admin_komunitas');
                            setSelectedUser({ ...selectedUser, roles: newRoles });
                          }}
                          className="w-4 h-4 rounded border-white/30 text-teal-500 focus:ring-teal-400/30 bg-white/10"
                        />
                        <div>
                          <span className="text-sm font-semibold text-white font-urbanist">Admin Komunitas</span>
                          <span className="text-xs text-slate-400 block font-sk-modernist">Mengelola konten pelatihan komunitas</span>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(selectedUser.roles || [selectedUser.peran]).includes('admin_bkpsdm')}
                          onChange={(e) => {
                            const current = selectedUser.roles || [selectedUser.peran];
                            const newRoles = e.target.checked
                              ? [...current, 'admin_bkpsdm']
                              : current.filter(r => r !== 'admin_bkpsdm');
                            setSelectedUser({ ...selectedUser, roles: newRoles });
                          }}
                          className="w-4 h-4 rounded border-white/30 text-teal-500 focus:ring-teal-400/30 bg-white/10"
                        />
                        <div>
                          <span className="text-sm font-semibold text-white font-urbanist">Admin BKPSDM</span>
                          <span className="text-xs text-slate-400 block font-sk-modernist">Super admin pengelolaan platform</span>
                        </div>
                      </label>
                    </div>
                  </div>
                  {(selectedUser.roles || [selectedUser.peran]).includes('admin_komunitas') && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1 font-urbanist">
                        Pilih Komunitas <span className="text-rose-400">*</span>
                      </label>
                      <SearchableCommunitySelect
                        komunitasList={komunitasList}
                        value={selectedUser.komunitas_id || ''}
                        onChange={(komunitasId) => setSelectedUser({ ...selectedUser, komunitas_id: komunitasId })}
                        placeholder="Pilih atau cari komunitas..."
                        theme={theme}
                        required
                      />
                      <p className="text-[11px] text-slate-400 mt-1 font-sk-modernist">Pilih komunitas yang dikelola oleh Admin Komunitas ini.</p>
                    </div>
                  )}
                  <div>
                    <label htmlFor="edit-user-jabatan" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Jabatan</label>
                    <input
                      id="edit-user-jabatan"
                      name="jabatan"
                      type="text"
                      maxLength={150}
                      value={selectedUser.jabatan || ''}
                      onChange={e => setSelectedUser({ ...selectedUser, jabatan: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                      placeholder="Contoh: Pranata Komputer Ahli Pertama"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-user-rumpun" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Rumpun Jabatan</label>
                    <select
                      id="edit-user-rumpun"
                      name="rumpun_jabatan"
                      value={selectedUser.rumpun_jabatan || ''}
                      onChange={e => setSelectedUser({ ...selectedUser, rumpun_jabatan: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist [&>option]:bg-slate-900 [&>option]:text-white"
                    >
                      <option value="">Pilih Rumpun Jabatan</option>
                      <option value="JPT">JPT (Jabatan Pimpinan Tinggi)</option>
                      <option value="JA">JA (Jabatan Administrasi)</option>
                      <option value="JF">JF (Jabatan Fungsional)</option>
                      <option value="JP">JP (Jabatan Pelaksana)</option>
                    </select>
                    <p className="text-[11px] text-slate-300/80 mt-1.5 font-sk-modernist">
                      Menentukan kelompok rumpun peserta untuk rekomendasi materi kursus dan akses komunitas belajar.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="edit-user-unit-kerja" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Unit Kerja</label>
                    <input
                      id="edit-user-unit-kerja"
                      name="unit_kerja"
                      type="text"
                      maxLength={200}
                      value={selectedUser.unit_kerja || ''}
                      onChange={e => setSelectedUser({ ...selectedUser, unit_kerja: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                      placeholder="Contoh: Dinas Komunikasi dan Informatika"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-user-status" className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Status Akun</label>
                    <select
                      id="edit-user-status"
                      name="status"
                      value={selectedUser.status}
                      onChange={e => setSelectedUser({ ...selectedUser, status: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist [&>option]:bg-slate-900 [&>option]:text-white"
                    >
                      <option value="aktif">Aktif</option>
                      <option value="nonaktif">Nonaktif</option>
                    </select>
                  </div>
                  <div className="pt-4 border-t border-white/[0.1] flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={closeEditModal}
                      className="bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-slate-200 hover:text-white px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-2xl text-xs sm:text-sm font-semibold font-urbanist transition-all cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 font-bold border border-teal-300/40 px-5 py-2 min-h-[44px] sm:min-h-[38px] rounded-2xl text-xs sm:text-sm font-urbanist transition-all shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                    >
                      Update
                    </button>
                  </div>
                </form>
              </div>
            </div>
            );
          })()}

        </div>
      </div>
    </div>
  );
};

export default UserManagement;
