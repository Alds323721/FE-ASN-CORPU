import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { adminSwalFire, createAdminToast } from './utils/adminAlerts';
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
  Users, LayoutDashboard, ShieldCheck, BarChart3, LogOut,
  Search, Menu, X, Plus, CheckCircle, ClipboardList,
  Edit, Trash2, Upload, Image as ImageIcon, Layers,
  Check, Clock, Eye, AlertCircle, Award, UserCheck, CheckCircle2, AlertTriangle,
  FileText, FileSpreadsheet, ChevronLeft, ChevronRight, HelpCircle
} from 'lucide-react';

const Toast = createAdminToast();

const AdminSidebar = ({
  activeMenu = 'community-management',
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
            Manajemen Komunitas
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

const StatCard = ({ title, value, icon: Icon, colorClass, iconColorClass, onClick, isActive, delay = 0 }) => (
  <div
    onClick={onClick}
    className={`admin-motion-enter group relative backdrop-blur-[16px] p-4 sm:p-5 rounded-2xl sm:rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden ${isActive
      ? 'bg-slate-900/80 border-teal-400/70 ring-2 ring-teal-400/40 shadow-[0_16px_40px_rgba(45,212,191,0.2)] scale-[1.02]'
      : 'bg-slate-900/65 hover:bg-slate-900/75 border-white/[0.08] shadow-[0_16px_40px_rgba(0,0,0,0.4)] hover:scale-[1.02]'
      }`}
    style={{ '--enter-delay': `${delay}ms` }}
  >
    <div className="flex items-center justify-between mb-3">
      <span className="text-[11px] sm:text-xs font-bold text-slate-300 tracking-wide font-urbanist uppercase">
        {title}
      </span>
      <div className={`p-2.5 rounded-2xl ${colorClass} backdrop-blur-[16px] border border-white/[0.08] shadow-md transition-transform duration-300 group-hover:scale-110 flex items-center justify-center shrink-0`}>
        <Icon className={`w-5 h-5 ${iconColorClass}`} />
      </div>
    </div>

    <div className="flex items-baseline gap-2">
      <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-urbanist">
        <AnimatedCounter end={value} delay={delay + 100} />
      </h3>
      {isActive ? (
        <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse shadow-[0_0_8px_rgba(45,212,191,0.9)]" />
      ) : (
        <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
      )}
    </div>
  </div>
);

const CommunityManagement = ({ onNavigate, onLogout }) => {
  const { theme } = useAdminBkpsdmTheme();
  const [cachedCommunities] = useState(() => getCachedAdminData('community-management'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);

  const [communities, setCommunities] = useState(cachedCommunities?.communities || []);
  const [loading, setLoading] = useState(!cachedCommunities);
  const [tableLoading, setTableLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationMeta, setPaginationMeta] = useState(cachedCommunities?.meta || {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0,
  });
  const [stats, setStats] = useState(cachedCommunities?.stats || {
    total: 0,
    menunggu_persetujuan: 0,
    aktif: 0,
    nonaktif: 0,
  });
  const [exportLoading, setExportLoading] = useState({ pdf: false, excel: false });

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedCommunity, setSelectedCommunity] = useState(null);

  const [formData, setFormData] = useState({
    nama_komunitas: '',
    nama_ketua: '',
    nip_ketua: '',
    nama_admin: '',
    nip_admin: '',
    rumpun_jabatan: 'JF',
    jumlah_anggota: '10',
    deskripsi: '',
    status: 'aktif'
  });
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [editThumbnailFile, setEditThumbnailFile] = useState(null);
  const [editThumbnailPreview, setEditThumbnailPreview] = useState('');

  useModalEscape(showDetailModal && Boolean(selectedCommunity), () => setShowDetailModal(false));
  useModalEscape(showAddModal, () => setShowAddModal(false));
  useModalEscape(showEditModal && Boolean(selectedCommunity), () => {
    setShowEditModal(false);
    setSelectedCommunity(null);
  });

  useEffect(() => {
    if (!loading) {
      const raf = requestAnimationFrame(() => setHasEntered(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [loading]);

  // Debounce search agar responsif dan tidak membebani server
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchCommunities = async (page = currentPage, status = statusFilter, search = debouncedSearch) => {
    try {
      setTableLoading(true);
      const params = {
        page: page,
        per_page: 10,
      };
      if (status && status !== 'all') {
        params.status = status;
      }
      if (search && search.trim()) {
        params.search = search.trim();
      }

      const response = await api.get('/admin-bkpsdm/komunitas', { params });
      const res = response.data;
      const resData = res?.data;
      const nextCommunities = Array.isArray(resData) ? resData : [];
      setCommunities(nextCommunities);

      if (res?.meta) {
        setPaginationMeta(res.meta);
      }
      if (res?.stats) {
        setStats(res.stats);
      }
      if (page === 1 && status === 'all' && (!search || !search.trim())) {
        setCachedAdminData('community-management', {
          communities: nextCommunities,
          meta: res?.meta || paginationMeta,
          stats: res?.stats || stats,
        });
      }
    } catch (error) {
      console.error('Failed to fetch communities:', error);
      setCommunities([]);
    } finally {
      setLoading(false);
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities(currentPage, statusFilter, debouncedSearch);
  }, [currentPage, statusFilter, debouncedSearch]);

  const handleStatusFilterChange = (newStatus) => {
    setStatusFilter(newStatus);
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const totalPages = paginationMeta.last_page || 1;
    const current = currentPage;
    const pages = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (current <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (current >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', current - 1, current, current + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const handleExportPdf = async () => {
    if (exportLoading.pdf) return;
    try {
      setExportLoading(prev => ({ ...prev, pdf: true }));

      const params = {};
      if (statusFilter && statusFilter !== 'all') params.status = statusFilter;
      if (debouncedSearch && debouncedSearch.trim()) params.search = debouncedSearch.trim();

      const response = await api.get('/admin-bkpsdm/komunitas/export/pdf', {
        params,
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      link.setAttribute('download', `Laporan_Komunitas_BKPSDM_${dateStr}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      Toast.fire({
        icon: 'success',
        title: 'Dokumen PDF berhasil diunduh'
      });
    } catch (error) {
      console.error('Failed to export PDF:', error);
      adminSwalFire({
        icon: 'error',
        title: 'Gagal Mengekspor PDF',
        text: 'Terjadi kesalahan saat membuat dokumen PDF.',
      });
    } finally {
      setExportLoading(prev => ({ ...prev, pdf: false }));
    }
  };

  const handleExportExcel = async () => {
    if (exportLoading.excel) return;
    try {
      setExportLoading(prev => ({ ...prev, excel: true }));

      const params = {};
      if (statusFilter && statusFilter !== 'all') params.status = statusFilter;
      if (debouncedSearch && debouncedSearch.trim()) params.search = debouncedSearch.trim();

      const response = await api.get('/admin-bkpsdm/komunitas/export/excel', {
        params,
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      link.setAttribute('download', `Laporan_Komunitas_BKPSDM_${dateStr}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      Toast.fire({
        icon: 'success',
        title: 'Data CSV berhasil diekspor'
      });
    } catch (error) {
      console.error('Failed to export Excel:', error);
      adminSwalFire({
        icon: 'error',
        title: 'Gagal Mengekspor CSV',
        text: 'Terjadi kesalahan saat mengekspor data ke CSV.',
      });
    } finally {
      setExportLoading(prev => ({ ...prev, excel: false }));
    }
  };

  const handleThumbnailChange = (e, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      adminSwalFire({
        icon: 'warning',
        title: 'File Terlalu Besar',
        text: 'Ukuran file thumbnail maksimal 2MB.',
      });
      e.target.value = '';
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    if (isEdit) {
      setEditThumbnailFile(file);
      setEditThumbnailPreview(previewUrl);
    } else {
      setThumbnailFile(file);
      setThumbnailPreview(previewUrl);
    }
  };

  const handleOpenAddModal = () => {
    setFormData({
      nama_komunitas: '',
      nama_ketua: '',
      nip_ketua: '',
      nama_admin: '',
      nip_admin: '',
      rumpun_jabatan: 'JF',
      jumlah_anggota: '10',
      deskripsi: '',
      status: 'aktif',
      memerlukan_tte: false
    });
    setThumbnailFile(null);
    setThumbnailPreview('');
    setShowAddModal(true);
  };

  const handleOpenEditModal = (community) => {
    setSelectedCommunity({
      ...community,
      memerlukan_tte: !!community.memerlukan_tte
    });
    setEditThumbnailFile(null);
    setEditThumbnailPreview(community.thumbnail_url || '');
    setShowEditModal(true);
  };

  const handleOpenDetailModal = (community) => {
    setSelectedCommunity({ ...community });
    setShowDetailModal(true);
  };

  const handleApprove = async (community) => {
    const confirm = await adminSwalFire({
      title: 'Setujui Komunitas Ini?',
      html: `
        <div class="text-left text-sm text-slate-300 mt-2 space-y-2">
          <p>Anda akan menyetujui (ACC) komunitas <b>"${community.nama_komunitas}"</b>.</p>
          <div class="p-3 bg-teal-500/15 border border-teal-400/30 rounded-xl text-teal-200 text-xs">
            <p>• Status komunitas akan berubah menjadi <b>Aktif</b>.</p>
            <p>• Komunitas akan langsung tampil di halaman Komunitas Pengguna.</p>
            ${community.nip_admin ? `<p>• NIP Admin <b>${community.nip_admin}</b> akan disinkronkan hak aksesnya.</p>` : ''}
          </div>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Setujui (ACC)',
      cancelButtonText: 'Batal',
    });

    if (confirm.isConfirmed) {
      try {
        const res = await api.post(`/admin-bkpsdm/komunitas/${community.komunitas_id}/approve`);
        Toast.fire({
          icon: 'success',
          title: res.data?.message || 'Komunitas berhasil disetujui (ACC)'
        });
        if (showDetailModal) setShowDetailModal(false);
        fetchCommunities();
      } catch (error) {
        console.error('Failed to approve community:', error);
        adminSwalFire({
          icon: 'error',
          title: 'Gagal Menyetujui',
          text: error.response?.data?.message || 'Terjadi kesalahan saat menyetujui komunitas.',
        });
      }
    }
  };

  const handleReject = async (community) => {
    const { value: reason } = await adminSwalFire({
      title: 'Tolak Pendaftaran Komunitas',
      input: 'textarea',
      inputLabel: `Alasan penolakan untuk "${community.nama_komunitas}":`,
      inputPlaceholder: 'Tuliskan catatan alasan penolakan atau revisi...',
      showCancelButton: true,
      confirmTone: 'danger',
      confirmButtonText: 'Tolak Permohonan',
      cancelButtonText: 'Batal',
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return 'Alasan penolakan wajib diisi.';
        }
      }
    });

    if (reason) {
      try {
        await api.post(`/admin-bkpsdm/komunitas/${community.komunitas_id}/reject`, {
          alasan_penolakan: reason
        });
        Toast.fire({
          icon: 'success',
          title: 'Pendaftaran komunitas telah ditolak'
        });
        if (showDetailModal) setShowDetailModal(false);
        fetchCommunities();
      } catch (error) {
        console.error('Failed to reject community:', error);
        adminSwalFire({
          icon: 'error',
          title: 'Gagal Menolak',
          text: error.response?.data?.message || 'Gagal menolak komunitas.',
        });
      }
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('nama_komunitas', formData.nama_komunitas);
      data.append('nama_ketua', formData.nama_ketua || '');
      data.append('nip_ketua', formData.nip_ketua || '');
      data.append('nama_admin', formData.nama_admin || '');
      data.append('nip_admin', formData.nip_admin || '');
      data.append('rumpun_jabatan', formData.rumpun_jabatan);
      data.append('jumlah_anggota', formData.jumlah_anggota || 0);
      data.append('deskripsi', formData.deskripsi || '');
      data.append('status', formData.status);
      data.append('memerlukan_tte', formData.memerlukan_tte ? '1' : '0');
      if (thumbnailFile) {
        data.append('thumbnail', thumbnailFile);
      }

      await api.post('/admin-bkpsdm/komunitas', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowAddModal(false);
      fetchCommunities();
      Toast.fire({
        icon: 'success',
        title: 'Komunitas berhasil ditambahkan'
      });
    } catch (error) {
      console.error('Failed to add community:', error);
      adminSwalFire({
        icon: 'error',
        title: 'Gagal Menambahkan',
        text: error.response?.data?.message || 'Gagal menambahkan komunitas.',
      });
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('nama_komunitas', selectedCommunity.nama_komunitas);
      data.append('nama_ketua', selectedCommunity.nama_ketua || '');
      data.append('nip_ketua', selectedCommunity.nip_ketua || '');
      data.append('nama_admin', selectedCommunity.nama_admin || '');
      data.append('nip_admin', selectedCommunity.nip_admin || '');
      data.append('rumpun_jabatan', selectedCommunity.rumpun_jabatan);
      data.append('jumlah_anggota', selectedCommunity.jumlah_anggota || 0);
      data.append('deskripsi', selectedCommunity.deskripsi || '');
      data.append('status', selectedCommunity.status);
      data.append('memerlukan_tte', selectedCommunity.memerlukan_tte ? '1' : '0');
      if (editThumbnailFile) {
        data.append('thumbnail', editThumbnailFile);
      }

      await api.post(`/admin-bkpsdm/komunitas/${selectedCommunity.komunitas_id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowEditModal(false);
      setSelectedCommunity(null);
      setEditThumbnailFile(null);
      setEditThumbnailPreview('');
      fetchCommunities();
      Toast.fire({
        icon: 'success',
        title: 'Komunitas berhasil diperbarui'
      });
    } catch (error) {
      console.error('Failed to update community:', error);
      adminSwalFire({
        icon: 'error',
        title: 'Gagal Memperbarui',
        text: error.response?.data?.message || 'Gagal memperbarui komunitas.',
      });
    }
  };

  const handleDelete = async (id) => {
    const result = await adminSwalFire({
      title: 'Hapus Komunitas?',
      text: 'Komunitas ini akan dihapus secara permanen dan tidak dapat dikembalikan.',
      icon: 'warning',
      showCancelButton: true,
      confirmTone: 'danger',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/admin-bkpsdm/komunitas/${id}`);
        fetchCommunities();
        Toast.fire({
          icon: 'success',
          title: 'Komunitas berhasil dihapus'
        });
      } catch (error) {
        console.error('Failed to delete community:', error);
        adminSwalFire({
          icon: 'error',
          title: 'Gagal Menghapus',
          text: error.response?.data?.message || 'Gagal menghapus komunitas',
        });
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'aktif':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold font-urbanist bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Aktif
          </span>
        );
      case 'menunggu_persetujuan':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold font-urbanist bg-amber-500/25 text-amber-200 border border-amber-400/40">
            <Clock className="w-3.5 h-3.5 text-amber-300" />
            Menunggu ACC
          </span>
        );
      case 'ditolak':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold font-urbanist bg-rose-500/20 text-rose-300 border border-rose-400/30">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
            Ditolak
          </span>
        );
      case 'nonaktif':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold font-urbanist bg-white/[0.08] text-slate-400 border border-white/15">
            Nonaktif
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold font-urbanist bg-white/[0.08] text-slate-300 border border-white/15 capitalize">
            {status}
          </span>
        );
    }
  };

  const totalCount = stats.total || paginationMeta.total || communities.length;
  const pendingCount = stats.menunggu_persetujuan || 0;
  const activeCount = stats.aktif || 0;
  const inactiveCount = stats.nonaktif || 0;

  if (loading) return <AdminLoadingSkeleton />;

  return (
    <div
      data-admin-theme={theme}
      className="min-h-screen text-slate-100 flex font-sk-modernist admin-dashboard-container relative overflow-x-hidden selection:bg-teal-500/30 selection:text-teal-200"
    >
      <AdminBkpsdmBackground />

      <AdminSidebar
        activeMenu="community-management"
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
                Kelola daftar komunitas belajar, verifikasi permohonan pendaftaran, dan penetapan admin komunitas.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="backdrop-blur-2xl bg-teal-500/25 hover:bg-teal-500/35 border border-teal-400/50 hover:border-teal-300 text-teal-100 hover:text-white px-4 py-2.5 sm:px-5 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-semibold font-urbanist transition-all duration-200 flex items-center gap-2 shadow-lg shadow-teal-500/20 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5 text-teal-300" />
                Tambah Komunitas Baru
              </button>
            </div>
          </div>

          {/* Stat Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6 sm:mb-8">
            <StatCard
              title="TOTAL KOMUNITAS"
              value={totalCount}
              icon={Users}
              colorClass="bg-sky-500/20 border-sky-400/30 text-sky-300"
              iconColorClass="text-sky-300"
              onClick={() => handleStatusFilterChange('all')}
              isActive={statusFilter === 'all'}
              delay={35}
              isEntered={hasEntered}
            />
            <StatCard
              title="MENUNGGU ACC"
              value={pendingCount}
              icon={Clock}
              colorClass="bg-amber-500/20 border-amber-400/30 text-amber-300"
              iconColorClass="text-amber-300"
              onClick={() => handleStatusFilterChange('menunggu_persetujuan')}
              isActive={statusFilter === 'menunggu_persetujuan'}
              delay={70}
              isEntered={hasEntered}
            />
            <StatCard
              title="KOMUNITAS AKTIF"
              value={activeCount}
              icon={CheckCircle}
              colorClass="bg-teal-500/20 border-teal-400/30 text-teal-300"
              iconColorClass="text-teal-300"
              onClick={() => handleStatusFilterChange('aktif')}
              isActive={statusFilter === 'aktif'}
              delay={105}
              isEntered={hasEntered}
            />
            <StatCard
              title="NONAKTIF / DITOLAK"
              value={inactiveCount}
              icon={ClipboardList}
              colorClass="bg-rose-500/20 border-rose-400/30 text-rose-300"
              iconColorClass="text-rose-300"
              onClick={() => handleStatusFilterChange('nonaktif')}
              isActive={statusFilter === 'nonaktif'}
              delay={140}
              isEntered={hasEntered}
            />
          </div>

          {/* Table Container */}
          <div className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] overflow-hidden mb-8" style={{ '--enter-delay': '175ms' }}>

            {/* Filter Tabs, Search & Export Actions */}
            <div className="p-4 sm:p-5 border-b border-white/[0.08] flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">

              {/* Status Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto w-full xl:w-auto pb-2 xl:pb-0">
                <button
                  type="button"
                  onClick={() => handleStatusFilterChange('all')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold font-urbanist transition-all whitespace-nowrap cursor-pointer border ${statusFilter === 'all'
                    ? 'bg-teal-500/30 text-teal-200 border-teal-400/50 shadow-md shadow-teal-500/20'
                    : 'backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border-white/[0.08] text-slate-300 hover:text-white'
                    }`}
                >
                  Semua ({totalCount})
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusFilterChange('menunggu_persetujuan')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold font-urbanist transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer border ${statusFilter === 'menunggu_persetujuan'
                    ? 'bg-amber-500/30 text-amber-200 border-amber-400/50 shadow-md shadow-amber-500/20'
                    : 'backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border-white/[0.08] text-amber-300 hover:text-white'
                    }`}
                >
                  <span>Menunggu ACC</span>
                  {pendingCount > 0 && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${statusFilter === 'menunggu_persetujuan' ? 'bg-amber-300 text-slate-900' : 'bg-amber-500/30 text-amber-200'
                      }`}>
                      {pendingCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusFilterChange('aktif')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold font-urbanist transition-all whitespace-nowrap cursor-pointer border ${statusFilter === 'aktif'
                    ? 'bg-teal-500/30 text-teal-200 border-teal-400/50 shadow-md shadow-teal-500/20'
                    : 'backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border-white/[0.08] text-slate-300 hover:text-white'
                    }`}
                >
                  Aktif ({activeCount})
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusFilterChange('nonaktif')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold font-urbanist transition-all whitespace-nowrap cursor-pointer border ${statusFilter === 'nonaktif'
                    ? 'bg-rose-500/30 text-rose-200 border-rose-400/50 shadow-md shadow-rose-500/20'
                    : 'backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border-white/[0.08] text-slate-300 hover:text-white'
                    }`}
                >
                  Nonaktif ({inactiveCount})
                </button>
              </div>

              {/* Action Cluster: Search & Export Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
                {/* Search input in table */}
                <div className="relative flex-1 sm:w-64 min-w-[200px]">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-300" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="backdrop-blur-[16px] bg-slate-950/55 hover:bg-slate-950/70 focus:bg-slate-950/85 border border-white/[0.08] rounded-2xl pl-10 pr-4 py-2 min-h-[40px] text-xs font-sk-modernist text-white placeholder-slate-400 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 w-full transition-all"
                    placeholder="Cari komunitas atau pengurus..."
                  />
                </div>

                {/* Tombol Ekspor Excel */}
                <button
                  type="button"
                  onClick={handleExportExcel}
                  disabled={exportLoading.excel || exportLoading.pdf}
                  className="backdrop-blur-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 rounded-xl px-3.5 py-2 min-h-[40px] text-xs font-bold font-urbanist transition-all flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                  title="Ekspor seluruh data komunitas terfilter ke berkas CSV"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
                  <span>{exportLoading.excel ? 'Mengekspor...' : 'Ekspor CSV'}</span>
                </button>

                {/* Tombol Ekspor PDF */}
                <button
                  type="button"
                  onClick={handleExportPdf}
                  disabled={exportLoading.pdf || exportLoading.excel}
                  className="backdrop-blur-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 rounded-xl px-3.5 py-2 min-h-[40px] text-xs font-bold font-urbanist transition-all flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                  title="Ekspor seluruh data komunitas terfilter ke dokumen PDF resmi BKPSDM"
                >
                  <FileText className="w-4 h-4 text-rose-300" />
                  <span>{exportLoading.pdf ? 'Mengekspor...' : 'Ekspor PDF'}</span>
                </button>
              </div>
            </div>

            {/* Table with Loading Overlay */}
            <div className="overflow-x-auto relative">
              {tableLoading && (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-10 transition-opacity">
                  <div className="inline-flex items-center gap-2.5 px-4 py-2.5 backdrop-blur-2xl bg-white/[0.1] rounded-2xl shadow-xl border border-white/20 text-xs font-semibold font-urbanist text-teal-300">
                    <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                    Memuat data...
                  </div>
                </div>
              )}
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="bg-slate-950/45 border-b border-white/[0.08]">
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">KOMUNITAS</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">PENGURUS (KETUA & ADMIN)</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">RUMPUN & ANGGOTA</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist">STATUS</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-300 uppercase tracking-wider font-urbanist text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {communities.map((community) => {
                    const isPending = community.status === 'menunggu_persetujuan';

                    return (
                      <tr
                        key={community.komunitas_id}
                        className={`transition-colors ${isPending ? 'bg-amber-500/[0.08] hover:bg-amber-500/[0.14]' : 'hover:bg-white/[0.05]'}`}
                      >
                        {/* Komunitas Info */}
                        <td className="px-6 py-4">
                          <div className="flex items-start gap-3">
                            <img
                              src={community.thumbnail_url || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop'}
                              alt={community.nama_komunitas}
                              className="w-12 h-12 rounded-xl object-cover border border-white/20 shrink-0 mt-0.5 shadow-sm"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-white text-sm font-urbanist leading-snug">{community.nama_komunitas}</p>
                              {community.deskripsi && (
                                <p className="text-xs text-slate-300 font-sk-modernist line-clamp-1 mt-0.5">{community.deskripsi}</p>
                              )}
                              <p className="text-[11px] text-slate-400 font-sk-modernist mt-1">
                                ID: #{community.komunitas_id} {community.dibuat_pada && `• ${new Date(community.dibuat_pada).toLocaleDateString('id-ID')}`}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Pengurus Info */}
                        <td className="px-6 py-4">
                          <div className="space-y-1.5 text-xs font-sk-modernist">
                            <div className="flex items-center gap-1.5 text-slate-200">
                              <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span className="font-bold text-white font-urbanist">Ketua:</span>
                              <span className="truncate">{community.nama_ketua || '-'}</span>
                              {community.nip_ketua && (
                                <span className="text-[11px] text-slate-400 font-mono">({community.nip_ketua})</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-200">
                              <UserCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                              <span className="font-bold text-white font-urbanist">Admin:</span>
                              <span className="truncate">{community.nama_admin || '-'}</span>
                              {community.nip_admin && (
                                <span className="text-[11px] text-slate-400 font-mono">({community.nip_admin})</span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Rumpun & Anggota */}
                        <td className="px-6 py-4">
                          <div className="space-y-1 font-sk-modernist">
                            <div className="flex flex-wrap items-center gap-1">
                              {community.rumpun_jabatan === 'UMUM' ? (
                                <span className="text-[11px] font-bold font-urbanist text-teal-300 bg-teal-500/20 px-2 py-0.5 rounded-xl border border-teal-400/30">
                                  UMUM
                                </span>
                              ) : (
                                <span className="text-xs font-semibold font-urbanist text-slate-200 bg-white/[0.08] px-2 py-0.5 rounded-xl border border-white/15">
                                  {community.rumpun_jabatan}
                                </span>
                              )}
                              {community.memerlukan_tte && (
                                <span className="text-[10px] font-bold font-urbanist text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-xl border border-emerald-400/30" title="Pelatihan di komunitas ini wajib sertifikat ber-TTE B-Sign BSrE">
                                  TTE BSrE
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-300 flex items-center gap-1">
                              <Users className="w-3 h-3 text-slate-400" />
                              <span>{community.jumlah_anggota || 0} Anggota</span>
                            </div>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          {getStatusBadge(community.status)}
                          {community.status === 'ditolak' && community.alasan_penolakan && (
                            <p className="text-[11px] text-rose-300 mt-1 line-clamp-1 italic font-sk-modernist">
                              "{community.alasan_penolakan}"
                            </p>
                          )}
                        </td>

                        {/* Aksi */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">

                            {/* Tombol Khusus Komunitas Menunggu ACC */}
                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleApprove(community)}
                                  className="px-2.5 py-1.5 bg-teal-500/30 hover:bg-teal-500/40 text-teal-200 border border-teal-400/50 rounded-xl text-xs font-bold font-urbanist transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                                  title="Setujui (ACC) Komunitas"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>ACC</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReject(community)}
                                  className="px-2.5 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/40 rounded-xl text-xs font-bold font-urbanist transition-colors flex items-center gap-1 cursor-pointer"
                                  title="Tolak Permohonan"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Tolak</span>
                                </button>
                              </>
                            )}

                            {/* Tombol Detail Preview */}
                            <button
                              type="button"
                              onClick={() => handleOpenDetailModal(community)}
                              className="p-2 text-sky-300 hover:text-sky-200 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 rounded-xl transition-all cursor-pointer"
                              title="Lihat Detail Permohonan"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Tombol Edit */}
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(community)}
                              className="p-2 text-teal-300 hover:text-teal-200 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/20 rounded-xl transition-all cursor-pointer"
                              title="Edit Komunitas"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            {/* Tombol Hapus */}
                            {community.nama_komunitas === 'Komunitas Umum' ? (
                              <button
                                type="button"
                                disabled
                                className="p-2 text-slate-500 bg-white/[0.04] border border-white/10 cursor-not-allowed rounded-xl"
                                title="Komunitas Umum utama tidak dapat dihapus"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDelete(community.komunitas_id)}
                                className="p-2 text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl transition-all cursor-pointer"
                                title="Hapus Komunitas"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}

                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {communities.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-slate-300">
                        <div className="max-w-xs mx-auto text-center space-y-2">
                          <Users className="w-10 h-10 mx-auto text-slate-500" />
                          <p className="font-semibold text-white font-urbanist">
                            {searchTerm
                              ? 'Tidak ada komunitas yang cocok dengan kata kunci pencarian.'
                              : statusFilter === 'menunggu_persetujuan'
                                ? 'Tidak ada permohonan komunitas yang menunggu persetujuan.'
                                : 'Belum ada komunitas belajar yang terdaftar. Klik Tambah Komunitas Baru untuk menambahkan.'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {paginationMeta.total > 0 && (
              <div className="px-4 sm:px-6 py-4 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-950/35">
                <div className="text-xs sm:text-sm text-slate-300 text-center md:text-left font-sk-modernist">
                  Menampilkan <span className="font-semibold text-white font-urbanist">{paginationMeta.from || 0}</span> - <span className="font-semibold text-white font-urbanist">{paginationMeta.to || 0}</span> dari <span className="font-semibold text-white font-urbanist">{paginationMeta.total?.toLocaleString('id-ID') || 0}</span> komunitas
                </div>

                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage <= 1 || tableLoading}
                    className="px-3 py-1.5 backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border border-white/[0.08] rounded-xl text-xs sm:text-sm font-semibold font-urbanist text-slate-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Sebelumnya</span>
                  </button>

                  {getPageNumbers().map((pageItem, idx) => (
                    pageItem === '...' ? (
                      <span key={`dots-${idx}`} className="px-2 py-1 text-slate-400 text-xs sm:text-sm select-none">...</span>
                    ) : (
                      <button
                        type="button"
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
                    type="button"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, paginationMeta.last_page || 1))}
                    disabled={currentPage >= (paginationMeta.last_page || 1) || tableLoading}
                    className="px-3 py-1.5 backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border border-white/[0.08] rounded-xl text-xs sm:text-sm font-semibold font-urbanist text-slate-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <span className="hidden sm:inline">Selanjutnya</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ================= MODAL DETAIL KOMUNITAS ================= */}
          {showDetailModal && selectedCommunity && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Detail Permohonan Komunitas"
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
            >
              <div className="ios-glass-modal rounded-[28px] max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto text-slate-100 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-4 pb-3.5 border-b border-white/[0.1]">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white font-urbanist tracking-tight">Detail Permohonan Komunitas</h2>
                    {getStatusBadge(selectedCommunity.status)}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDetailModal(false)}
                    aria-label="Tutup modal detail komunitas"
                    className="text-slate-300 hover:text-white p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 font-sk-modernist">
                  {/* Thumbnail Preview */}
                  <div className="w-full h-44 rounded-2xl overflow-hidden bg-white/[0.04] border border-white/[0.12]">
                    <img
                      src={selectedCommunity.thumbnail_url || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop'}
                      alt={selectedCommunity.nama_komunitas}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info Basic */}
                  <div>
                    <h3 className="text-xl font-bold text-white font-urbanist">{selectedCommunity.nama_komunitas}</h3>
                    <p className="text-xs text-slate-300 mt-1">{selectedCommunity.deskripsi || 'Tidak ada deskripsi.'}</p>
                  </div>

                  {/* Grid 2 Kolom */}
                  <div className="grid grid-cols-2 gap-3 p-3.5 bg-white/[0.04] border border-white/[0.1] rounded-2xl shadow-[inset_0_1px_2px_rgba(0,0,0,0.15)] text-xs">
                    <div>
                      <span className="text-slate-400 block mb-0.5">Rumpun Jabatan</span>
                      <span className="font-bold text-white font-urbanist">{selectedCommunity.rumpun_jabatan}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Jumlah Anggota</span>
                      <span className="font-bold text-white font-urbanist">{selectedCommunity.jumlah_anggota || 0} Orang</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Ketua Komunitas</span>
                      <span className="font-bold text-white font-urbanist block">{selectedCommunity.nama_ketua || '-'}</span>
                      <span className="text-slate-400 font-mono text-[11px]">NIP: {selectedCommunity.nip_ketua || '-'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Admin Komunitas</span>
                      <span className="font-bold text-white font-urbanist block">{selectedCommunity.nama_admin || '-'}</span>
                      <span className="text-slate-400 font-mono text-[11px]">NIP: {selectedCommunity.nip_admin || '-'}</span>
                    </div>
                  </div>

                  {/* Catatan Penolakan jika ada */}
                  {selectedCommunity.status === 'ditolak' && selectedCommunity.alasan_penolakan && (
                    <div className="p-3 bg-rose-500/15 border border-rose-400/30 rounded-2xl text-xs text-rose-200">
                      <span className="font-bold block mb-1 font-urbanist">Alasan Penolakan:</span>
                      <p>{selectedCommunity.alasan_penolakan}</p>
                    </div>
                  )}
                </div>

                {/* Footer Modal */}
                <div className="pt-5 mt-5 border-t border-white/[0.1] flex justify-end gap-2.5">
                  {selectedCommunity.status === 'menunggu_persetujuan' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleReject(selectedCommunity)}
                        className="px-4 py-2 border border-rose-400/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 rounded-2xl text-xs font-bold font-urbanist transition-colors cursor-pointer"
                      >
                        Tolak
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApprove(selectedCommunity)}
                        className="px-5 py-2 bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 border border-teal-300/40 rounded-2xl text-xs font-bold font-urbanist transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)]"
                      >
                        <Check className="w-4 h-4" />
                        Setujui & Publikasikan (ACC)
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowDetailModal(false)}
                      className="px-4 py-2 bg-white/[0.08] text-slate-200 hover:bg-white/[0.15] border border-white/[0.12] rounded-2xl text-xs font-semibold font-urbanist cursor-pointer transition-all"
                    >
                      Tutup
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= MODAL TAMBAH KOMUNITAS BARU ================= */}
          {showAddModal && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Tambah Komunitas Baru"
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
            >
              <div className="ios-glass-modal rounded-[28px] max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto text-slate-100 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-white/[0.1]">
                  <h2 className="text-lg sm:text-xl font-bold text-white font-urbanist tracking-tight">Tambah Komunitas Baru</h2>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    aria-label="Tutup modal tambah komunitas"
                    className="text-slate-300 hover:text-white p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleAddSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Thumbnail / Gambar Sampul</label>
                    <div className="flex items-center gap-4">
                      {thumbnailPreview ? (
                        <div className="relative w-20 h-20 rounded-2xl border border-white/[0.14] overflow-hidden shrink-0 group">
                          <img src={thumbnailPreview} alt="Pratinjau sampul komunitas" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => { setThumbnailFile(null); setThumbnailPreview(''); }}
                            className="absolute inset-0 bg-black/60 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-xs font-bold cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      ) : (
                        <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-white/[0.16] flex flex-col items-center justify-center text-slate-400 shrink-0 bg-white/[0.04]">
                          <ImageIcon className="w-6 h-6 mb-1 text-slate-400" />
                          <span className="text-[10px]">Tanpa Gambar</span>
                        </div>
                      )}
                      <div className="flex-1">
                        <input
                          type="file"
                          id="thumbnail-add"
                          accept="image/png, image/jpeg, image/jpg, image/webp"
                          onChange={(e) => handleThumbnailChange(e, false)}
                          className="hidden"
                        />
                        <label
                          htmlFor="thumbnail-add"
                          className="inline-flex items-center gap-2 px-3.5 py-2 bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.12] rounded-2xl text-xs font-semibold text-slate-200 hover:text-white cursor-pointer transition-all"
                        >
                          <Upload className="w-3.5 h-3.5" /> Pilih File Gambar
                        </label>
                        <p className="text-[11px] text-slate-400 mt-1.5 font-sk-modernist">Format: JPG, PNG, WEBP. Maksimal 2MB.</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Nama Komunitas *</label>
                    <input
                      required
                      type="text"
                      value={formData.nama_komunitas}
                      onChange={e => setFormData({ ...formData, nama_komunitas: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                      placeholder="Masukkan nama komunitas"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Nama Ketua</label>
                      <input
                        type="text"
                        value={formData.nama_ketua}
                        onChange={e => setFormData({ ...formData, nama_ketua: e.target.value })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                        placeholder="Nama ketua"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">NIP Ketua</label>
                      <input
                        type="text"
                        maxLength="18"
                        value={formData.nip_ketua}
                        onChange={e => setFormData({ ...formData, nip_ketua: e.target.value.replace(/\D/g, '') })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-xs font-mono text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all"
                        placeholder="18 digit NIP"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Nama Admin Komunitas</label>
                      <input
                        type="text"
                        value={formData.nama_admin}
                        onChange={e => setFormData({ ...formData, nama_admin: e.target.value })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                        placeholder="Nama admin"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">NIP Admin Komunitas</label>
                      <input
                        type="text"
                        maxLength="18"
                        value={formData.nip_admin}
                        onChange={e => setFormData({ ...formData, nip_admin: e.target.value.replace(/\D/g, '') })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-xs font-mono text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all"
                        placeholder="18 digit NIP"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Rumpun Jabatan *</label>
                      <select
                        value={formData.rumpun_jabatan}
                        onChange={e => setFormData({ ...formData, rumpun_jabatan: e.target.value })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist [&>option]:bg-slate-900 [&>option]:text-white"
                      >
                        <option value="JPT">JPT</option>
                        <option value="JA">JA</option>
                        <option value="JF">JF</option>
                        <option value="JP">JP (Pelaksana)</option>
                        <option value="UMUM">Umum (Semua Rumpun)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Jumlah Anggota</label>
                      <input
                        type="number"
                        min="1"
                        value={formData.jumlah_anggota}
                        onChange={e => setFormData({ ...formData, jumlah_anggota: e.target.value })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Deskripsi</label>
                    <textarea
                      rows="2"
                      value={formData.deskripsi}
                      onChange={e => setFormData({ ...formData, deskripsi: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                      placeholder="Deskripsi singkat komunitas"
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Status Awal</label>
                    <select
                      value={formData.status}
                      onChange={e => setFormData({ ...formData, status: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist [&>option]:bg-slate-900 [&>option]:text-white"
                    >
                      <option value="aktif">Aktif</option>
                      <option value="menunggu_persetujuan">Menunggu Persetujuan</option>
                      <option value="nonaktif">Nonaktif</option>
                    </select>
                  </div>

                  {/* Switch Wajib TTE & 2 Halaman */}
                  <div className="p-3.5 bg-teal-500/[0.08] border border-teal-400/30 rounded-2xl">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!formData.memerlukan_tte}
                        onChange={(e) => setFormData({ ...formData, memerlukan_tte: e.target.checked })}
                        className="mt-0.5 w-4 h-4 rounded border-white/30 text-teal-500 focus:ring-teal-400/30 bg-white/10 cursor-pointer"
                      />
                      <div className="text-xs font-sk-modernist">
                        <span className="font-bold text-white font-urbanist block">Default Sertifikat Ber-TTE (2 Halaman & Lampiran JP)</span>
                        <p className="text-slate-300 mt-0.5 leading-relaxed">
                          Jika diaktifkan, pelatihan pada komunitas ini akan otomatis memerlukan sertifikat ber-TTE B-Sign BSrE, memiliki Lampiran JP, dan masa tunggu (cooldown) 3 hari.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="pt-4 flex justify-end gap-2.5 border-t border-white/[0.1]">
                    <button type="button" onClick={() => setShowAddModal(false)} className="bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-slate-200 hover:text-white px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold font-urbanist transition-all cursor-pointer">Batal</button>
                    <button type="submit" className="bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 font-bold border border-teal-300/40 px-5 py-2 rounded-2xl text-xs sm:text-sm font-urbanist transition-all shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer">Simpan</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ================= MODAL EDIT KOMUNITAS ================= */}
          {showEditModal && selectedCommunity && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Edit Komunitas"
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
            >
              <div className="ios-glass-modal rounded-[28px] max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto text-slate-100 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-5 pb-3.5 border-b border-white/[0.1]">
                  <h2 className="text-lg sm:text-xl font-bold text-white font-urbanist tracking-tight">Edit Komunitas</h2>
                  <button
                    type="button"
                    onClick={() => { setShowEditModal(false); setSelectedCommunity(null); }}
                    aria-label="Tutup modal edit komunitas"
                    className="text-slate-300 hover:text-white p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleEditSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Thumbnail / Gambar Sampul</label>
                    <div className="flex items-center gap-4">
                      {editThumbnailPreview ? (
                        <div className="relative w-20 h-20 rounded-2xl border border-white/[0.14] overflow-hidden shrink-0 group">
                          <img src={editThumbnailPreview} alt="Pratinjau sampul komunitas" className="w-full h-full object-cover" />
                          {editThumbnailFile && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditThumbnailFile(null);
                                setEditThumbnailPreview(selectedCommunity.thumbnail_url || '');
                              }}
                              className="absolute inset-0 bg-black/60 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-xs font-bold cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-white/[0.16] flex flex-col items-center justify-center text-slate-400 shrink-0 bg-white/[0.04]">
                          <ImageIcon className="w-6 h-6 mb-1 text-slate-400" />
                          <span className="text-[10px]">Tanpa Gambar</span>
                        </div>
                      )}
                      <div className="flex-1">
                        <input
                          type="file"
                          id="thumbnail-edit"
                          accept="image/png, image/jpeg, image/jpg, image/webp"
                          onChange={(e) => handleThumbnailChange(e, true)}
                          className="hidden"
                        />
                        <label
                          htmlFor="thumbnail-edit"
                          className="inline-flex items-center gap-2 px-3.5 py-2 bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.12] rounded-2xl text-xs font-semibold text-slate-200 hover:text-white cursor-pointer transition-all"
                        >
                          <Upload className="w-3.5 h-3.5" /> Ganti Gambar
                        </label>
                        <p className="text-[11px] text-slate-400 mt-1.5 font-sk-modernist">Format: JPG, PNG, WEBP. Maksimal 2MB.</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Nama Komunitas *</label>
                    <input
                      required
                      type="text"
                      value={selectedCommunity.nama_komunitas}
                      onChange={e => setSelectedCommunity({ ...selectedCommunity, nama_komunitas: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Nama Ketua</label>
                      <input
                        type="text"
                        value={selectedCommunity.nama_ketua || ''}
                        onChange={e => setSelectedCommunity({ ...selectedCommunity, nama_ketua: e.target.value })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">NIP Ketua</label>
                      <input
                        type="text"
                        maxLength="18"
                        value={selectedCommunity.nip_ketua || ''}
                        onChange={e => setSelectedCommunity({ ...selectedCommunity, nip_ketua: e.target.value.replace(/\D/g, '') })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-xs font-mono text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Nama Admin</label>
                      <input
                        type="text"
                        value={selectedCommunity.nama_admin || ''}
                        onChange={e => setSelectedCommunity({ ...selectedCommunity, nama_admin: e.target.value })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">NIP Admin</label>
                      <input
                        type="text"
                        maxLength="18"
                        value={selectedCommunity.nip_admin || ''}
                        onChange={e => setSelectedCommunity({ ...selectedCommunity, nip_admin: e.target.value.replace(/\D/g, '') })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-xs font-mono text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Rumpun Jabatan</label>
                      <select
                        disabled={selectedCommunity.nama_komunitas === 'Komunitas Umum'}
                        value={selectedCommunity.rumpun_jabatan}
                        onChange={e => setSelectedCommunity({ ...selectedCommunity, rumpun_jabatan: e.target.value })}
                        className={`w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist [&>option]:bg-slate-900 [&>option]:text-white ${selectedCommunity.nama_komunitas === 'Komunitas Umum' ? 'opacity-60 cursor-not-allowed' : ''}`}
                      >
                        <option value="JPT">JPT</option>
                        <option value="JA">JA</option>
                        <option value="JF">JF</option>
                        <option value="JP">JP (Pelaksana)</option>
                        <option value="UMUM">Umum (Semua Rumpun)</option>
                      </select>
                      {selectedCommunity.nama_komunitas === 'Komunitas Umum' && (
                        <p className="text-[11px] text-amber-300 mt-1 font-sk-modernist">Rumpun jabatan Komunitas Umum utama tidak dapat diubah.</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Jumlah Anggota</label>
                      <input
                        type="number"
                        min="0"
                        value={selectedCommunity.jumlah_anggota || 0}
                        onChange={e => setSelectedCommunity({ ...selectedCommunity, jumlah_anggota: e.target.value })}
                        className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Deskripsi</label>
                    <textarea
                      rows="2"
                      value={selectedCommunity.deskripsi || ''}
                      onChange={e => setSelectedCommunity({ ...selectedCommunity, deskripsi: e.target.value })}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Status</label>
                    <select
                      disabled={selectedCommunity.nama_komunitas === 'Komunitas Umum'}
                      value={selectedCommunity.status}
                      onChange={e => setSelectedCommunity({ ...selectedCommunity, status: e.target.value })}
                      className={`w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist [&>option]:bg-slate-900 [&>option]:text-white ${selectedCommunity.nama_komunitas === 'Komunitas Umum' ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <option value="aktif">Aktif</option>
                      <option value="menunggu_persetujuan">Menunggu Persetujuan</option>
                      <option value="nonaktif">Nonaktif</option>
                      <option value="ditolak">Ditolak</option>
                    </select>
                    {selectedCommunity.nama_komunitas === 'Komunitas Umum' && (
                      <p className="text-[11px] text-amber-300 mt-1 font-sk-modernist">Status Komunitas Umum utama harus selalu aktif.</p>
                    )}
                  </div>

                  {/* Switch Wajib TTE & 2 Halaman */}
                  <div className="p-3.5 bg-teal-500/[0.08] border border-teal-400/30 rounded-2xl">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!selectedCommunity.memerlukan_tte}
                        onChange={(e) => setSelectedCommunity({ ...selectedCommunity, memerlukan_tte: e.target.checked })}
                        className="mt-0.5 w-4 h-4 rounded border-white/30 text-teal-500 focus:ring-teal-400/30 bg-white/10 cursor-pointer"
                      />
                      <div className="text-xs font-sk-modernist">
                        <span className="font-bold text-white font-urbanist block">Default Sertifikat Ber-TTE (2 Halaman & Lampiran JP)</span>
                        <p className="text-slate-300 mt-0.5 leading-relaxed">
                          Jika diaktifkan, pelatihan pada komunitas ini akan otomatis memerlukan sertifikat ber-TTE B-Sign BSrE, memiliki Lampiran JP, dan masa tunggu (cooldown) 3 hari.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="pt-4 flex justify-end gap-2.5 border-t border-white/[0.1]">
                    <button type="button" onClick={() => { setShowEditModal(false); setSelectedCommunity(null); }} className="bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-slate-200 hover:text-white px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold font-urbanist transition-all cursor-pointer">Batal</button>
                    <button type="submit" className="bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 font-bold border border-teal-300/40 px-5 py-2 rounded-2xl text-xs sm:text-sm font-urbanist transition-all shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer">Simpan Perubahan</button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default CommunityManagement;
