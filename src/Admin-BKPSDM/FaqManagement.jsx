import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { adminSwalFire, createAdminToast } from './utils/adminAlerts';
import AdminLoadingSkeleton from '../components/AdminLoadingSkeleton';
import AdminBkpsdmProfile from '../components/AdminBkpsdmProfile';
import { logout } from '../utils/auth';
import { getCachedAdminData, setCachedAdminData } from './utils/adminPageCache';
import AdminBkpsdmBackground from './components/AdminBkpsdmBackground';
import AdminBkpsdmThemeToggle from './components/AdminBkpsdmThemeToggle';
import { useAdminBkpsdmTheme } from './utils/adminBkpsdmTheme';
import logoBuleleng from '../assets/logo-removebg-preview 1.png';
import asnCorpuLogo from '../assets/ASN-CORPU.png';
import {
  Users, LayoutDashboard, ShieldCheck, BarChart3, LogOut,
  Search, ChevronRight, ChevronLeft, Menu, X, Plus, Layers, Edit, Trash2,
  HelpCircle, AlertCircle, RefreshCw, Tag, ListOrdered, Sparkles, BookOpen
} from 'lucide-react';

const Toast = createAdminToast();

const DEFAULT_FAQ_CATEGORIES = [
  'Umum',
  'Akun & Login',
  'Pelatihan & Materi',
  'Sertifikat',
  'Admin Komunitas',
  'Kendala Teknis',
];

const AdminSidebar = ({
  activeMenu = 'faq-management',
  onNavigate,
  onLogout,
  isOpen,
  setIsOpen,
  isCollapsed = true,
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
              <HelpCircle className="w-5 h-5" />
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

const AdminHeader = ({ setIsOpen, searchTerm, setSearchTerm, onNavigate }) => {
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
            Kelola FAQ
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Search input in Header for Desktop/Tablet wide screens */}
        <div className="hidden md:block relative md:w-64 lg:w-80">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>
          <input
            type="search"
            aria-label="Cari FAQ"
            value={searchTerm || ''}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari FAQ..."
            className="w-full pl-10 pr-4 py-2 backdrop-blur-[16px] bg-slate-950/55 hover:bg-slate-950/70 focus:bg-slate-950/85 border border-white/[0.08] rounded-2xl text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-400/50 transition-all"
          />
        </div>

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

    timeoutId = setTimeout(() => {
      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const easeOutQuad = 1 - (1 - progress) * (1 - progress);
        const currentCount = Math.floor(startVal + (target - startVal) * easeOutQuad);
        setCount(currentCount);

        if (progress < 1) {
          animationFrameId = requestAnimationFrame(step);
        } else {
          setCount(target);
          prevCountRef.current = target;
        }
      };
      animationFrameId = requestAnimationFrame(step);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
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

const StatCard = ({
  icon: Icon,
  title,
  value,
  subtitle,
  delay = 0,
  gradient = 'from-teal-500/20 to-teal-500/5',
  borderColor = 'border-teal-500/30',
  textColor = 'text-teal-300'
}) => {
  return (
    <div
      style={{ '--enter-delay': `${delay}ms` }}
      className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/75 p-5 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition-all duration-300 hover:-translate-y-1 group relative overflow-hidden flex items-center gap-4"
    >
      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} border ${borderColor} flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
        <Icon className={`w-7 h-7 ${textColor}`} aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold text-slate-300 font-urbanist uppercase tracking-wider">{title}</p>
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
        </div>
        <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 tracking-tight font-urbanist">
          <AnimatedCounter end={value} delay={delay} />
        </h3>
        <p className="text-xs text-slate-300 mt-0.5 truncate">{subtitle}</p>
      </div>
    </div>
  );
};

export default function FaqManagement({ onNavigate, onLogout }) {
  const { theme } = useAdminBkpsdmTheme();
  const [cachedFaqs] = useState(() => getCachedAdminData('faq-management'));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);

  const [faqs, setFaqs] = useState(cachedFaqs || []);
  const [loading, setLoading] = useState(!cachedFaqs);
  const [fetchError, setFetchError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedKategori, setSelectedKategori] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [formData, setFormData] = useState({
    pertanyaan: '',
    jawaban: '',
    kategori: '',
    urutan: '0',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!loading) {
      const raf = requestAnimationFrame(() => setHasEntered(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [loading]);

  const fetchFaqs = async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      setFetchError('');
      const res = await api.get('/admin-bkpsdm/faq');
      const list = res.data?.data || [];
      setFaqs(list);
      setCachedAdminData('faq-management', list);
    } catch (err) {
      console.error('Error fetching FAQs:', err);
      setFetchError(err.response?.data?.message || 'Gagal memuat daftar FAQ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs({ silent: Boolean(cachedFaqs) });
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, submitting]);

  const availableCategories = Array.from(
    new Set(faqs.map((f) => f.kategori).filter(Boolean))
  ).sort();

  const filteredFaqs = faqs.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (item.pertanyaan && item.pertanyaan.toLowerCase().includes(q)) ||
      (item.jawaban && item.jawaban.toLowerCase().includes(q)) ||
      (item.kategori && item.kategori.toLowerCase().includes(q));
    const matchesCategory = !selectedKategori || item.kategori === selectedKategori;
    return matchesSearch && matchesCategory;
  });

  const handleOpenAddModal = () => {
    const maxUrutan = faqs.reduce((max, item) => Math.max(max, Number(item.urutan) || 0), 0);
    setEditingFaq(null);
    setFormData({
      pertanyaan: '',
      jawaban: '',
      kategori: 'Umum',
      urutan: String(maxUrutan + 1),
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (faq) => {
    setEditingFaq(faq);
    setFormData({
      pertanyaan: faq.pertanyaan || '',
      jawaban: faq.jawaban || '',
      kategori: faq.kategori || '',
      urutan: String(faq.urutan ?? 0),
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedPertanyaan = formData.pertanyaan.trim();
    const trimmedJawaban = formData.jawaban.trim();
    const parsedUrutan = formData.urutan === '' ? 0 : Number(formData.urutan);

    if (!trimmedPertanyaan) {
      setErrorMsg('Pertanyaan FAQ wajib diisi.');
      return;
    }
    if (!trimmedJawaban) {
      setErrorMsg('Jawaban FAQ wajib diisi.');
      return;
    }
    if (Number.isNaN(parsedUrutan) || parsedUrutan < 0 || !Number.isInteger(parsedUrutan)) {
      setErrorMsg('Urutan FAQ harus berupa bilangan bulat minimal 0.');
      return;
    }

    const payload = {
      pertanyaan: trimmedPertanyaan,
      jawaban: trimmedJawaban,
      kategori: formData.kategori.trim() || null,
      urutan: parsedUrutan,
    };

    try {
      setSubmitting(true);
      if (editingFaq) {
        await api.put(`/admin-bkpsdm/faq/${editingFaq.faq_id}`, payload);
        Toast.fire({
          icon: 'success',
          title: 'FAQ berhasil diperbarui',
        });
      } else {
        await api.post('/admin-bkpsdm/faq', payload);
        Toast.fire({
          icon: 'success',
          title: 'FAQ baru berhasil ditambahkan',
        });
      }
      setIsModalOpen(false);
      fetchFaqs();
    } catch (err) {
      console.error('Error saving FAQ:', err);
      const msg =
        err.response?.data?.errors?.pertanyaan?.[0] ||
        err.response?.data?.errors?.jawaban?.[0] ||
        err.response?.data?.errors?.urutan?.[0] ||
        err.response?.data?.message ||
        'Gagal menyimpan FAQ.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (faq) => {
    adminSwalFire({
      title: 'Hapus FAQ?',
      text: `FAQ "${faq.pertanyaan}" akan dihapus dari Pusat Bantuan peserta dan admin komunitas.`,
      icon: 'warning',
      showCancelButton: true,
      confirmTone: 'danger',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`/admin-bkpsdm/faq/${faq.faq_id}`);
          Toast.fire({
            icon: 'success',
            title: 'FAQ berhasil dihapus',
          });
          fetchFaqs();
        } catch (err) {
          adminSwalFire({
            title: 'Gagal',
            text: err.response?.data?.message || 'Gagal menghapus FAQ.',
            icon: 'error',
          });
        }
      }
    });
  };

  if (loading && faqs.length === 0 && !fetchError) {
    return <AdminLoadingSkeleton />;
  }

  return (
    <div
      data-admin-theme={theme}
      className="admin-dashboard-container relative min-h-screen text-slate-100 font-sk-modernist flex overflow-x-hidden selection:bg-teal-500/30 selection:text-teal-200"
    >
      <AdminBkpsdmBackground />

      {/* Floating Glass Dock Sidebar */}
      <AdminSidebar
        activeMenu="faq-management"
        onNavigate={onNavigate}
        onLogout={onLogout}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Content Area */}
      <div className={`relative z-10 flex-1 w-full min-w-0 transition-all duration-300 ${isSidebarCollapsed ? 'lg:ml-28' : 'lg:ml-72'} flex flex-col min-h-screen`}>
        <AdminHeader
          setIsOpen={setSidebarOpen}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onNavigate={onNavigate}
        />

        <main className="flex-1 p-4 lg:p-8 space-y-6">
          {/* Subheader Hero card */}
          <div style={{ '--enter-delay': '0ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 p-5 sm:p-6 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
            <div className="min-w-0 flex-1 relative z-10">
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-urbanist">
                Tambah, ubah, dan hapus pertanyaan yang tampil di Pusat Bantuan Peserta dan Admin Komunitas.
              </p>
            </div>

            {/* Search input for Mobile & Compact Tablet (moved out of header) */}
            <div className="md:hidden relative w-full z-10">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </div>
              <input
                type="search"
                aria-label="Cari FAQ"
                value={searchTerm || ''}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari FAQ..."
                className="w-full min-h-[44px] pl-10 pr-10 py-2.5 backdrop-blur-[16px] bg-slate-950/55 hover:bg-slate-950/70 focus:bg-slate-950/85 border border-white/[0.08] rounded-2xl text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-400/50 transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Bersihkan pencarian FAQ"
                  className="absolute inset-y-0 right-1 min-w-10 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 relative z-10">
              <button
                type="button"
                onClick={() => fetchFaqs()}
                title="Muat Ulang"
                aria-label="Muat ulang daftar FAQ"
                className="min-h-11 min-w-11 inline-flex items-center justify-center p-3 text-slate-300 backdrop-blur-[16px] bg-slate-950/50 hover:bg-slate-900/80 border border-white/[0.08] hover:text-white rounded-2xl transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="min-h-11 flex-1 sm:flex-initial justify-center flex items-center gap-2 px-5 py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-2xl text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(20,184,166,0.4)] transition-all cursor-pointer hover:scale-105 active:scale-95 font-urbanist"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Tambah FAQ</span>
              </button>
            </div>
          </div>

          {/* Metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              icon={HelpCircle}
              title="Total FAQ Aktif"
              value={faqs.length}
              subtitle="Tampil di Pusat Bantuan"
              delay={40}
              gradient="from-teal-500/20 to-teal-500/5"
              borderColor="border-teal-500/30"
              textColor="text-teal-300"
            />
            <StatCard
              icon={Tag}
              title="Kategori FAQ"
              value={availableCategories.length}
              subtitle="Kelompok topik bantuan"
              delay={80}
              gradient="from-sky-500/20 to-sky-500/5"
              borderColor="border-sky-500/30"
              textColor="text-sky-300"
            />
            <StatCard
              icon={ListOrdered}
              title="Hasil Tampil"
              value={filteredFaqs.length}
              subtitle="Sesuai filter saat ini"
              delay={120}
              gradient="from-emerald-500/20 to-emerald-500/5"
              borderColor="border-emerald-500/30"
              textColor="text-emerald-300"
            />
          </div>

          {/* FAQ Table Card */}
          <div style={{ '--enter-delay': '160ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white font-urbanist">Daftar FAQ</h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Menampilkan {filteredFaqs.length} dari {faqs.length} FAQ (diurutkan berdasarkan nomor urutan)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Filter kategori FAQ"
                  value={selectedKategori}
                  onChange={(e) => setSelectedKategori(e.target.value)}
                  className="border border-white/20 rounded-xl px-3.5 py-2 text-xs text-white bg-[#1e293b] focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer shadow-sm"
                >
                  <option value="" className="bg-[#1e293b] text-white">Semua Kategori</option>
                  {availableCategories.map((kat) => (
                    <option key={kat} value={kat} className="bg-[#1e293b] text-white">{kat}</option>
                  ))}
                </select>
                {(searchTerm || selectedKategori) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedKategori('');
                    }}
                    className="text-xs text-teal-300 hover:text-white flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Filter</span>
                  </button>
                )}
              </div>
            </div>

            {fetchError ? (
              <div role="alert" className="p-10 text-center space-y-3">
                <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" aria-hidden="true" />
                <p className="font-semibold text-white text-sm">Gagal Memuat Data FAQ</p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">{fetchError}</p>
                <button
                  type="button"
                  onClick={fetchFaqs}
                  className="mt-2 px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-[0_0_15px_rgba(20,184,166,0.3)] cursor-pointer"
                >
                  Coba Lagi
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950/45 border-b border-white/[0.08] text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      <th className="py-4 px-4 w-20 text-center">Urutan</th>
                      <th className="py-4 px-4">Pertanyaan & Jawaban</th>
                      <th className="py-4 px-4 hidden md:table-cell w-44">Kategori</th>
                      <th className="py-4 px-4 hidden lg:table-cell w-36">Dibuat</th>
                      <th className="py-4 px-4 text-right w-28">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.08] text-sm">
                    {filteredFaqs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-14 text-center text-slate-400">
                          <HelpCircle className="w-10 h-10 mx-auto text-slate-500 mb-2.5 opacity-60" aria-hidden="true" />
                          <p className="font-semibold text-slate-200">
                            {searchTerm || selectedKategori ? 'Tidak ada FAQ yang sesuai' : 'Belum ada FAQ'}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            {searchTerm || selectedKategori
                              ? 'Coba ubah kata kunci atau filter kategori.'
                              : 'Klik tombol "Tambah FAQ" untuk membuat pertanyaan pertama.'}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredFaqs.map((faq) => (
                        <tr key={faq.faq_id} className="hover:bg-white/[0.04] transition-colors align-top">
                          <td className="py-4 px-4 text-center">
                            <span className="inline-flex items-center justify-center min-w-7 h-7 px-2 rounded-xl bg-white/10 border border-white/15 text-teal-300 text-xs font-bold font-mono">
                              {faq.urutan ?? 0}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <p className="font-semibold text-white mb-1 leading-snug">{faq.pertanyaan}</p>
                            <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{faq.jawaban}</p>
                            {faq.kategori && (
                              <span className="inline-block md:hidden mt-2 px-2.5 py-0.5 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full text-[11px] font-semibold">
                                {faq.kategori}
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 hidden md:table-cell">
                            {faq.kategori ? (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                                {faq.kategori}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-500 italic">Tanpa kategori</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-xs text-slate-400 font-mono hidden lg:table-cell whitespace-nowrap">
                            {faq.dibuat_pada
                              ? new Date(faq.dibuat_pada).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                              : '-'}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(faq)}
                                title="Edit FAQ"
                                aria-label={`Edit FAQ ${faq.pertanyaan}`}
                                className="p-2 text-slate-400 hover:text-teal-300 hover:bg-teal-500/15 rounded-xl border border-transparent hover:border-teal-500/30 transition-all cursor-pointer"
                              >
                                <Edit className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(faq)}
                                title="Hapus FAQ"
                                aria-label={`Hapus FAQ ${faq.pertanyaan}`}
                                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 rounded-xl border border-transparent hover:border-rose-500/30 transition-all cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal Add / Edit FAQ */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => !submitting && setIsModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="faq-modal-title"
            className="ios-glass-modal rounded-[28px] max-w-lg w-full overflow-hidden text-slate-100 font-urbanist animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white/[0.04] flex items-center justify-between border-b border-white/[0.1]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-teal-400/20 border border-teal-300/30 flex items-center justify-center text-teal-300 shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                  <HelpCircle className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 id="faq-modal-title" className="font-bold text-base text-white leading-tight font-urbanist tracking-tight">
                    {editingFaq ? 'Edit FAQ' : 'Tambah FAQ Baru'}
                  </h3>
                  <p className="text-xs text-slate-300/80 font-normal mt-0.5">
                    Perubahan akan langsung tampil di Pusat Bantuan Peserta & Admin Komunitas
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !submitting && setIsModalOpen(false)}
                aria-label="Tutup modal FAQ"
                className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div role="alert" className="p-3 bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-2xl text-xs flex items-start gap-2 backdrop-blur-md">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label htmlFor="faq-pertanyaan-input" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Pertanyaan <span className="text-rose-400">*</span>
                </label>
                <input
                  id="faq-pertanyaan-input"
                  type="text"
                  required
                  maxLength={255}
                  value={formData.pertanyaan}
                  onChange={(e) => setFormData({ ...formData, pertanyaan: e.target.value })}
                  placeholder="Contoh: Bagaimana cara mengunduh sertifikat pelatihan?"
                  className="w-full px-3.5 py-2.5 text-sm text-white bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] placeholder:text-slate-400/80 transition-all"
                />
              </div>

              <div>
                <label htmlFor="faq-jawaban-input" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Jawaban <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="faq-jawaban-input"
                  required
                  rows={4}
                  value={formData.jawaban}
                  onChange={(e) => setFormData({ ...formData, jawaban: e.target.value })}
                  placeholder="Tuliskan penjelasan atau langkah-langkah penyelesaian secara jelas..."
                  className="w-full px-3.5 py-2.5 text-sm text-white bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] placeholder:text-slate-400/80 resize-y transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="faq-kategori-input" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Kategori (Opsional)
                  </label>
                  <input
                    id="faq-kategori-input"
                    type="text"
                    list="faq-category-suggestions"
                    maxLength={100}
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                    placeholder="Contoh: Sertifikat"
                    className="w-full px-3.5 py-2.5 text-sm text-white bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] placeholder:text-slate-400/80 transition-all"
                  />
                  <datalist id="faq-category-suggestions">
                    {DEFAULT_FAQ_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="faq-urutan-input" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Urutan Tampil
                  </label>
                  <input
                    id="faq-urutan-input"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.urutan}
                    onChange={(e) => setFormData({ ...formData, urutan: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm text-white bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] placeholder:text-slate-400/80 transition-all"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-white/[0.1]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                  className="px-4 py-2.5 bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-slate-200 hover:text-white rounded-2xl text-sm font-semibold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 text-slate-950 border border-teal-300/40 rounded-2xl text-sm font-bold shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {submitting && <RefreshCw className="w-4 h-4 animate-spin text-slate-950" aria-hidden="true" />}
                  <span>{editingFaq ? 'Simpan Perubahan' : 'Tambah FAQ'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
