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
  Users, LayoutDashboard, ShieldCheck, BarChart3, LogOut, Bell, Settings,
  Search, ChevronRight, ChevronLeft, Menu, X, Plus, Layers, Edit, Trash2,
  BookOpen, FolderCheck, AlertCircle, RefreshCw, HelpCircle
} from 'lucide-react';

const Toast = createAdminToast();

const AdminSidebar = ({
  activeMenu = 'category-management',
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
              <Layers className="w-5 h-5" />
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
            Kategori Kursus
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

      export default function CategoryManagement({onNavigate, onLogout}) {
  const { theme } = useAdminBkpsdmTheme();
  const [cachedCategories] = useState(() => getCachedAdminData('category-management'));
  const [sidebarOpen, setSidebarOpen] = useState(false);
      const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
      const [hasEntered, setHasEntered] = useState(false);

      const [categories, setCategories] = useState(cachedCategories || []);
      const [loading, setLoading] = useState(!cachedCategories);
      const [searchTerm, setSearchTerm] = useState('');

      // Modal State
      const [isModalOpen, setIsModalOpen] = useState(false);
      const [editingCategory, setEditingCategory] = useState(null);
      const [formData, setFormData] = useState({
        nama_kategori: '',
      deskripsi: ''
  });
      const [submitting, setSubmitting] = useState(false);
      const [errorMsg, setErrorMsg] = useState('');

  useModalEscape(isModalOpen, () => setIsModalOpen(false), { disabled: submitting });

  useEffect(() => {
    if (!loading) {
      const raf = requestAnimationFrame(() => setHasEntered(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [loading]);

  const fetchCategories = async () => {
    try {
        setLoading(true);
      const res = await api.get('/admin-bkpsdm/kategori-kursus');
      if (res.data?.success || res.data?.data) {
        const list = res.data.data || [];
        setCategories(list);
        setCachedAdminData('category-management', list);
      }
    } catch (err) {
        console.error('Error fetching categories:', err);
      Toast.fire({
        icon: 'error',
      title: 'Gagal memuat kategori kursus'
      });
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const initFetch = async () => {
      try {
        if (!cachedCategories) setLoading(true);
        const res = await api.get('/admin-bkpsdm/kategori-kursus');
        if (!active) return;
        if (res.data?.success || res.data?.data) {
          const list = res.data.data || [];
          setCategories(list);
          setCachedAdminData('category-management', list);
        }
      } catch (err) {
        if (!active) return;
        console.error('Error fetching categories:', err);
        Toast.fire({
          icon: 'error',
          title: 'Gagal memuat kategori kursus',
        });
      } finally {
        if (active) setLoading(false);
      }
    };
    initFetch();
    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = categories.filter(c => {
    const q = searchTerm.toLowerCase();
      return (
      (c.nama_kategori && c.nama_kategori.toLowerCase().includes(q)) ||
      (c.deskripsi && c.deskripsi.toLowerCase().includes(q))
      );
  });

  const totalCourses = categories.reduce((acc, curr) => acc + (curr.pembelajaran_count || 0), 0);
  const topCategory = [...categories].sort((a, b) => (b.pembelajaran_count || 0) - (a.pembelajaran_count || 0))[0];

  const handleOpenAddModal = () => {
        setEditingCategory(null);
      setFormData({nama_kategori: '', deskripsi: '' });
      setErrorMsg('');
      setIsModalOpen(true);
  };

  const handleOpenEditModal = (cat) => {
        setEditingCategory(cat);
      setFormData({
        nama_kategori: cat.nama_kategori,
      deskripsi: cat.deskripsi || ''
    });
      setErrorMsg('');
      setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
        e.preventDefault();
      setErrorMsg('');

      if (!formData.nama_kategori.trim()) {
        setErrorMsg('Nama kategori wajib diisi.');
      return;
    }

      try {
        setSubmitting(true);
      if (editingCategory) {
        await api.put(`/admin-bkpsdm/kategori-kursus/${editingCategory.kategori_id}`, {
          nama_kategori: formData.nama_kategori.trim(),
          deskripsi: formData.deskripsi.trim()
        });
      Toast.fire({
        icon: 'success',
      title: 'Kategori berhasil diperbarui'
        });
      } else {
        await api.post('/admin-bkpsdm/kategori-kursus', {
          nama_kategori: formData.nama_kategori.trim(),
          deskripsi: formData.deskripsi.trim()
        });
      Toast.fire({
        icon: 'success',
      title: 'Kategori baru berhasil ditambahkan'
        });
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
        console.error('Error saving category:', err);
      const msg = err.response?.data?.message || err.response?.data?.errors?.nama_kategori?.[0] || 'Gagal menyimpan kategori';
      setErrorMsg(msg);
    } finally {
        setSubmitting(false);
    }
  };

  const handleDelete = (cat) => {
    if (cat.pembelajaran_count > 0) {
      adminSwalFire({
        title: 'Tidak Dapat Dihapus',
        html: `Kategori <b>"${cat.nama_kategori}"</b> saat ini masih terhubung dengan <b>${cat.pembelajaran_count} kursus</b>.<br/><br/><span class="text-sm text-slate-300">Silakan ubah kategori pada kursus terkait terlebih dahulu sebelum menghapus kategori ini.</span>`,
        icon: 'warning',
        confirmButtonText: 'Mengerti',
      });
      return;
    }

    adminSwalFire({
      title: 'Hapus Kategori?',
      text: `Apakah Anda yakin ingin menghapus kategori "${cat.nama_kategori}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmTone: 'danger',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`/admin-bkpsdm/kategori-kursus/${cat.kategori_id}`);
          Toast.fire({
            icon: 'success',
            title: 'Kategori berhasil dihapus',
          });
          fetchCategories();
        } catch (err) {
          const msg = err.response?.data?.message || 'Gagal menghapus kategori.';
          adminSwalFire({
            title: 'Gagal',
            text: msg,
            icon: 'error',
          });
        }
      }
    });
  };

      if (loading && categories.length === 0) {
    return <AdminLoadingSkeleton />;
  }

      return (
      <div
        data-admin-theme={theme}
        className="min-h-screen text-slate-100 flex font-sk-modernist admin-dashboard-container relative overflow-x-hidden selection:bg-teal-500/30 selection:text-teal-200"
      >
        <AdminBkpsdmBackground />

        <AdminSidebar
          activeMenu="category-management"
          onNavigate={onNavigate}
          onLogout={onLogout}
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        <div className={`relative z-10 flex-1 flex flex-col min-h-screen w-full overflow-hidden transition-all duration-300 ease-out ${isSidebarCollapsed ? 'lg:ml-28' : 'lg:ml-72'
          }`}>
          <AdminHeader
            setIsOpen={setSidebarOpen}
            onNavigate={onNavigate}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
            {/* Subheader glass bar with action buttons */}
            <div style={{ '--enter-delay': '0ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-3xl p-5 sm:p-6 mb-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm text-slate-200 font-sk-modernist max-w-xl leading-relaxed">
                  Kelola kategori katalog pelatihan yang dapat dipilih oleh Admin Komunitas.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={fetchCategories}
                  title="Muat Ulang"
                  className="p-2.5 backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border border-white/[0.08] text-slate-200 hover:text-white rounded-2xl transition-all shadow-sm cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="backdrop-blur-[16px] bg-teal-500/25 hover:bg-teal-500/35 border border-teal-400/50 hover:border-teal-300 text-teal-100 hover:text-white px-4 py-2.5 sm:px-5 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-semibold font-urbanist transition-all duration-200 flex items-center gap-2 shadow-lg shadow-teal-500/20 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <Plus className="w-4 h-4 sm:w-5 sm:h-5 text-teal-300" />
                  <span>Tambah Kategori</span>
                </button>
              </div>
            </div>

            {/* Metric cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6">
              <div className="admin-motion-enter group relative backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/75 border border-white/[0.08] p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-[0_16px_40px_rgba(0,0,0,0.4)] transition-all duration-300 hover:scale-[1.02] flex items-center gap-4" style={{ '--enter-delay': '40ms' }}>
                <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/30 text-teal-300 flex items-center justify-center shrink-0 shadow-md">
                  <Layers className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[11px] sm:text-xs font-bold text-slate-300 uppercase tracking-wide font-urbanist">Total Kategori</p>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-urbanist mt-0.5">
                    <AnimatedCounter end={categories.length} delay={40} />
                  </h3>
                  <p className="text-xs text-teal-300 mt-0.5 font-sk-modernist font-medium">Kategori aktif di sistem</p>
                </div>
              </div>

              <div className="admin-motion-enter group relative backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/75 border border-white/[0.08] p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-[0_16px_40px_rgba(0,0,0,0.4)] transition-all duration-300 hover:scale-[1.02] flex items-center gap-4" style={{ '--enter-delay': '80ms' }}>
                <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/30 text-sky-300 flex items-center justify-center shrink-0 shadow-md">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[11px] sm:text-xs font-bold text-slate-300 uppercase tracking-wide font-urbanist">Total Kursus Terkait</p>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-urbanist mt-0.5">
                    <AnimatedCounter end={totalCourses} delay={80} />
                  </h3>
                  <p className="text-xs text-sky-300 mt-0.5 font-sk-modernist font-medium">Terkategori dalam katalog</p>
                </div>
              </div>

              <div className="admin-motion-enter group relative backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/75 border border-white/[0.08] p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-[0_16px_40px_rgba(0,0,0,0.4)] transition-all duration-300 hover:scale-[1.02] flex items-center gap-4" style={{ '--enter-delay': '120ms' }}>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0 shadow-md">
                  <FolderCheck className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-bold text-slate-300 uppercase tracking-wide font-urbanist">Kategori Terpopuler</p>
                  <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight font-urbanist mt-0.5 truncate">
                    {topCategory ? topCategory.nama_kategori : '-'}
                  </h3>
                  <p className="text-xs text-emerald-300 mt-0.5 font-sk-modernist font-medium">
                    {topCategory ? `${topCategory.pembelajaran_count || 0} kursus` : 'Belum ada kursus'}
                  </p>
                </div>
              </div>
            </div>

            {/* Categories Table Card */}
            <div className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] overflow-hidden mb-8" style={{ '--enter-delay': '160ms' }}>
              <div className="p-4 sm:p-5 border-b border-white/[0.08] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-base font-bold text-white font-urbanist">Daftar Kategori Kursus</h3>
                  <p className="text-xs text-slate-300 mt-0.5 font-sk-modernist">
                    Menampilkan {filteredCategories.length} dari {categories.length} kategori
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
                      placeholder="Cari kategori kursus..."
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

              <div className="overflow-x-auto relative">
                {loading && (
                  <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-10 transition-opacity">
                    <div className="inline-flex items-center gap-2.5 px-4 py-2.5 backdrop-blur-2xl bg-white/[0.1] rounded-2xl shadow-xl border border-white/20 text-xs font-semibold font-urbanist text-teal-300">
                      <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                      Memuat data...
                    </div>
                  </div>
                )}
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-slate-950/45 border-b border-white/[0.08] text-xs font-bold text-slate-300 uppercase tracking-wider font-urbanist">
                      <th className="py-3.5 px-4 w-12 text-center">No</th>
                      <th className="py-3.5 px-4">Nama Kategori</th>
                      <th className="py-3.5 px-4 hidden md:table-cell">Deskripsi</th>
                      <th className="py-3.5 px-4 text-center">Jumlah Kursus</th>
                      <th className="py-3.5 px-4 hidden lg:table-cell">Terakhir Diperbarui</th>
                      <th className="py-3.5 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.08] text-sm">
                                  {filteredCategories.length === 0 ? (
                                    <tr>
                                      <td colSpan={6} className="py-12 text-center text-slate-300">
                                        <Layers className="w-10 h-10 mx-auto text-slate-500 mb-2" />
                                        <p className="font-semibold text-white font-urbanist">Tidak ada kategori ditemukan</p>
                                        <p className="text-xs text-slate-400 mt-0.5 font-sk-modernist">
                                          {searchTerm ? 'Coba cari dengan kata kunci lain.' : 'Mulai dengan menambahkan kategori baru.'}
                                        </p>
                                      </td>
                                    </tr>
                                  ) : (
                                    filteredCategories.map((cat, idx) => (
                                      <tr key={cat.kategori_id} className="hover:bg-white/[0.05] transition-colors">
                                        <td className="py-4 px-4 text-center text-xs text-slate-400 font-urbanist font-semibold">
                                          {idx + 1}
                                        </td>
                                        <td className="py-4 px-4 font-bold text-white font-urbanist">
                                          <div className="flex items-center gap-2.5">
                                            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.8)] shrink-0" />
                                            <span>{cat.nama_kategori}</span>
                                          </div>
                                        </td>
                                        <td className="py-4 px-4 text-xs text-slate-300 hidden md:table-cell max-w-xs truncate font-sk-modernist">
                                          {cat.deskripsi || <span className="italic text-slate-500">Tidak ada deskripsi</span>}
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                          <span className={`inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-semibold font-urbanist ${(cat.pembelajaran_count || 0) > 0
                                            ? 'bg-teal-500/20 text-teal-300 border border-teal-400/30'
                                            : 'bg-white/[0.08] text-slate-400 border border-white/15'
                                            }`}>
                                            {cat.pembelajaran_count || 0} Kursus
                                          </span>
                                        </td>
                                        <td className="py-4 px-4 text-xs text-slate-300 hidden lg:table-cell font-sk-modernist">
                                          {cat.diperbarui_pada ? new Date(cat.diperbarui_pada).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric'
                                          }) : '-'}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                          <div className="flex items-center justify-end gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() => handleOpenEditModal(cat)}
                                              title="Edit Kategori"
                                              className="p-2 text-teal-300 hover:text-teal-200 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/20 rounded-xl transition-all cursor-pointer"
                                            >
                                              <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleDelete(cat)}
                                              title="Hapus Kategori"
                                              className="p-2 text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl transition-all cursor-pointer"
                                            >
                                              <Trash2 className="w-4 h-4" />
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>

    {/* Modal Add / Edit Category */}
    {isModalOpen && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingCategory ? 'Edit Kategori Kursus' : 'Tambah Kategori Kursus Baru'}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md animate-in fade-in duration-200"
      >
        <div className="ios-glass-modal rounded-[28px] max-w-lg w-full overflow-hidden text-slate-100">
          <div className="px-6 py-4 bg-white/[0.04] border-b border-white/[0.1] flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-2xl bg-teal-400/20 border border-teal-300/30 flex items-center justify-center text-teal-200 shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                                  <Layers className="w-4 h-4 text-teal-300" />
                                </div>
                                <div>
                                  <h3 className="font-bold text-base text-white font-urbanist leading-tight tracking-tight">
                                    {editingCategory ? 'Edit Kategori Kursus' : 'Tambah Kategori Kursus Baru'}
                                  </h3>
                                  <p className="text-xs text-slate-300/80 font-sk-modernist mt-0.5">
                                    {editingCategory ? 'Perbarui informasi kategori kursus' : 'Buat kategori baru untuk katalog pelatihan'}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => !submitting && setIsModalOpen(false)}
                                disabled={submitting}
                                aria-label="Tutup modal kategori"
                                className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] text-slate-300 hover:text-white transition-all disabled:opacity-40 cursor-pointer"
                                title="Tutup"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>

                            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                              {errorMsg && (
                                <div className="p-3 bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-2xl text-xs flex items-start gap-2 font-sk-modernist backdrop-blur-md">
                                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                                  <span>{errorMsg}</span>
                                </div>
                              )}

                              <div>
                                <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">
                                  Nama Kategori <span className="text-rose-400">*</span>
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={formData.nama_kategori}
                                  onChange={(e) => setFormData({ ...formData, nama_kategori: e.target.value })}
                                  placeholder="Contoh: Tata Kelola Pemerintahan"
                                  className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400/80 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all font-sk-modernist"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">
                                  Deskripsi Kategori (Opsional)
                                </label>
                                <textarea
                                  rows={3}
                                  value={formData.deskripsi}
                                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                                  placeholder="Jelaskan ruang lingkup materi atau sasaran kursus dalam kategori ini..."
                                  className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400/80 focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all resize-none font-sk-modernist"
                                />
                              </div>

                              <div className="pt-3.5 flex items-center justify-end gap-2.5 border-t border-white/[0.1]">
                                <button
                                  type="button"
                                  onClick={() => setIsModalOpen(false)}
                                  disabled={submitting}
                                  className="bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-slate-200 hover:text-white px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold font-urbanist transition-all cursor-pointer"
                                >
                                  Batal
                                </button>
                                <button
                                  type="submit"
                                  disabled={submitting}
                                  className="bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 border border-teal-300/40 text-slate-950 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold font-urbanist transition-all shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                  {submitting && <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />}
                                  <span>{editingCategory ? 'Simpan Perubahan' : 'Tambah Kategori'}</span>
                                </button>
                              </div>
                            </form>
          </div>
        </div>
    )}
  </div>
  );
}
