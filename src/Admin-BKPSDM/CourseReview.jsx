import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { createAdminToast } from './utils/adminAlerts';

const Toast = createAdminToast();
import AdminBkpsdmProfile from '../components/AdminBkpsdmProfile';
import CourseReviewSkeleton from '../components/CourseReviewSkeleton';
import AdminBkpsdmBackground from './components/AdminBkpsdmBackground';
import AdminBkpsdmThemeToggle from './components/AdminBkpsdmThemeToggle';
import { useAdminBkpsdmTheme } from './utils/adminBkpsdmTheme';
import logoBuleleng from '../assets/logo-removebg-preview 1.png';
import asnCorpuLogo from '../assets/ASN-CORPU.png';
import { logout } from '../utils/auth';
import { getStorageUrl } from '../utils/url';
import { clearAdminPageCache } from './utils/adminPageCache';
import {
  Users, LayoutDashboard, ShieldCheck, BarChart3, LogOut,
  ChevronRight, ChevronLeft, Menu, X, ArrowLeft, BookOpen, FileText, HelpCircle,
  Eye, File, Clock, PlayCircle, Layers, Sparkles, Star, Package, Globe
} from 'lucide-react';

const AdminSidebar = ({
  activeMenu = 'course-validation',
  onNavigate,
  onLogout,
  isOpen,
  setIsOpen,
  isCollapsed,
  setIsCollapsed,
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
        className={`fixed left-0 top-0 lg:my-3 lg:ml-4 z-50 h-screen lg:h-[calc(100vh-1.5rem)] flex flex-col transition-all duration-300 ease-out backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/75 border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${
          isCollapsed ? 'w-64 lg:w-20 rounded-r-3xl lg:rounded-3xl' : 'w-64 rounded-r-3xl lg:rounded-3xl'
        }`}
      >
        {/* Desktop Collapse / Expand Toggle Button */}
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

          {isCollapsed && (
            <div className="hidden lg:flex w-11 h-11 mx-auto rounded-2xl bg-teal-500/15 border border-teal-500/30 items-center justify-center text-teal-300 shadow-md">
              <ShieldCheck className="w-5 h-5" />
            </div>
          )}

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
          className={`flex-1 py-4 px-3 space-y-2 scrollbar-none transition-all duration-200 ${
            isCollapsed ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden'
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
                  className={`w-full flex items-center rounded-2xl text-xs font-semibold font-urbanist transition-all duration-200 cursor-pointer ${
                    isCollapsed
                      ? 'justify-center p-3 hover:scale-105 active:scale-95'
                      : 'gap-3 px-3.5 py-3 hover:translate-x-1.5'
                  } ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-500/30 to-teal-500/15 text-white border border-teal-400/50 shadow-lg shadow-teal-500/25'
                      : 'text-slate-200 hover:text-white hover:bg-white/[0.14] hover:border-white/20 border border-transparent'
                  }`}
                  aria-label={item.label}
                >
                  <div
                    className={`p-1.5 rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-teal-500/20 text-teal-300 group-hover:scale-110 group-hover:bg-teal-500/30 group-hover:shadow-[0_0_12px_rgba(45,212,191,0.4)]'
                        : 'text-slate-400 group-hover:text-teal-300 group-hover:bg-white/[0.1] group-hover:scale-115 group-hover:shadow-[0_0_12px_rgba(45,212,191,0.25)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:rotate-[6deg]" />
                  </div>

                  <span
                    className={`text-left truncate leading-tight tracking-wide transition-all duration-200 group-hover:translate-x-0.5 ${
                      isCollapsed ? 'lg:hidden' : 'block'
                    }`}
                  >
                    {item.label}
                  </span>

                  {isActive && (
                    <span
                      className={`ml-auto w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.9)] ${
                        isCollapsed ? 'hidden' : 'block'
                      }`}
                    />
                  )}

                  {!isCollapsed && !isActive && (
                    <ChevronRight className="w-3.5 h-3.5 ml-auto text-teal-400/80 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                  )}
                </button>

                {isCollapsed && (
                  <div className="hidden lg:flex absolute left-full ml-3.5 top-1/2 -translate-y-1/2 items-center pointer-events-none z-[70] opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-200 ease-out">
                    <div className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-slate-900/95 drop-shadow-md -mr-[1px] z-10" />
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
              className={`w-full flex items-center rounded-2xl text-xs font-semibold font-urbanist text-slate-200 hover:text-rose-200 hover:bg-rose-500/20 border border-transparent hover:border-rose-400/40 transition-all duration-200 cursor-pointer ${
                isCollapsed ? 'justify-center p-3 hover:scale-105 active:scale-95' : 'gap-3 px-3.5 py-2.5 hover:translate-x-1'
              }`}
              title="Keluar"
              aria-label="Keluar"
            >
              <div className="p-1.5 rounded-xl transition-all duration-200 group-hover:scale-115 group-hover:text-rose-300 group-hover:bg-rose-500/20">
                <LogOut className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
              </div>
              <span className={isCollapsed ? 'lg:hidden' : 'block'}>Keluar</span>
            </button>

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
            Tinjauan & Validasi Kursus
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

const CourseReview = ({ onNavigate, onLogout }) => {
  const { theme } = useAdminBkpsdmTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [course, setCourse] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showMateriModal, setShowMateriModal] = useState(false);
  const [courseRequiresTte, setCourseRequiresTte] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const fetchCourseDetails = async (id) => {
      try {
        setLoadingDetails(true);
        const response = await api.get(`/admin-bkpsdm/approval/${id}`);
        const cData = response.data?.data;
        if (cData) {
          setCourse(cData);
          setCourseRequiresTte(!!(cData.memerlukan_tte ?? cData.requires_tte));
          localStorage.setItem('reviewCourseData', JSON.stringify(cData));
        }
      } catch (error) {
        console.error('Failed to fetch course details:', error);
      } finally {
        setLoadingDetails(false);
      }
    };

    const data = localStorage.getItem('reviewCourseData');
    const fallbackId = localStorage.getItem('reviewCourseId');
    if (data) {
      try {
        const parsedData = JSON.parse(data);
        setCourse(parsedData);
        setCourseRequiresTte(!!(parsedData.memerlukan_tte ?? parsedData.requires_tte));
        fetchCourseDetails(parsedData.pembelajaran_id);
      } catch {
        if (fallbackId) {
          fetchCourseDetails(fallbackId);
        } else {
          setLoadingDetails(false);
          if (onNavigate) onNavigate('course-validation');
        }
      }
    } else if (fallbackId) {
      fetchCourseDetails(fallbackId);
    } else {
      setLoadingDetails(false);
      if (onNavigate) onNavigate('course-validation');
    }
  }, [onNavigate]);

  const handleAction = async (status) => {
    if (isSubmitting || !course?.pembelajaran_id) return;
    try {
      setIsSubmitting(true);
      const payload = {
        status_validasi: status,
        catatan: note,
        memerlukan_tte: courseRequiresTte,
      };
      await api.post(`/admin-bkpsdm/approval/${course.pembelajaran_id}`, payload);
      localStorage.removeItem('reviewCourseData');
      clearAdminPageCache('course-validation');
      clearAdminPageCache('admin-dashboard');
      Toast.fire({
        icon: 'success',
        title: status === 'disetujui'
          ? 'Kursus berhasil disetujui dan dipublikasikan.'
          : 'Permintaan revisi berhasil dikirim ke pengaju.'
      });
      if (onNavigate) onNavigate('course-validation');
    } catch (error) {
      console.error('Validation failed', error);
      Toast.fire({
        icon: 'error',
        title: error.response?.data?.message || 'Gagal menyimpan validasi'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!course) return <CourseReviewSkeleton />;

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

      <div
        className={`relative z-10 flex-1 flex flex-col min-h-screen w-full overflow-hidden transition-all duration-300 ease-out ${
          isSidebarCollapsed ? 'lg:ml-28' : 'lg:ml-72'
        }`}
      >
        <AdminHeader setIsOpen={setIsSidebarOpen} onNavigate={onNavigate} />

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto relative">

          {/* Compact Top Action & Status Bar */}
          <div style={{ '--enter-delay': '0ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-3xl p-4 sm:p-5 mb-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('course-validation')}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-slate-200 hover:text-white font-semibold text-xs sm:text-sm transition-all cursor-pointer w-fit"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Validasi Kursus</span>
              </button>
              <p className="text-xs sm:text-sm text-slate-300 font-sk-modernist">
                Tinjau detail konten pembelajaran sebelum dipublikasikan.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border shrink-0 ${
                course.status === 'dipublikasikan' || course.status === 'disetujui'
                  ? 'bg-teal-500/20 border-teal-400/40 text-teal-200'
                  : course.status === 'ditolak'
                  ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                  : 'bg-amber-500/20 border-amber-400/40 text-amber-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  course.status === 'dipublikasikan' || course.status === 'disetujui'
                    ? 'bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.9)]'
                    : course.status === 'ditolak'
                    ? 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.9)]'
                    : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                }`}
              />
              {({
                menunggu_approval: 'Menunggu Validasi',
                dipublikasikan: 'Dipublikasikan',
                disetujui: 'Dipublikasikan',
                ditolak: 'Perlu Revisi',
                draft: 'Draf',
              }[course.status || 'menunggu_approval'] || (course.status || 'menunggu_approval').replace('_', ' '))}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 mb-8">
            <div className="flex-1 space-y-6">

              <div style={{ '--enter-delay': '45ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6">
                <h3 className="font-bold text-white text-lg mb-6 font-urbanist">Informasi Utama Kursus</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 font-urbanist">JUDUL KURSUS</p>
                    <p className="font-bold text-white text-base">{course.judul_pembelajaran}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 font-urbanist">KOMUNITAS PENYELENGGARA</p>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-white text-base">
                        {course.komunitas?.nama_komunitas || (course.komunitas_id ? `Komunitas #${course.komunitas_id}` : '-')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 font-urbanist">Kategori</p>
                    <span className="inline-block bg-teal-500/20 text-teal-200 border border-teal-400/35 px-3 py-1 rounded-xl text-sm font-semibold">
                      {course.kategori || 'Pengembangan Kompetensi'}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 font-urbanist">Nilai Kelulusan</p>
                    <div className="flex items-center gap-3">
                      <div className="bg-white/[0.06] border border-white/[0.12] rounded-xl px-3.5 py-1.5 flex items-baseline gap-1">
                        <span className="font-bold text-white">{course.nilai_kelulusan}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 font-urbanist">Jam Pelajaran (JP)</p>
                    <div className="flex items-center gap-2">
                      <div className="bg-white/[0.06] border border-white/[0.12] rounded-xl px-3.5 py-1.5 flex items-baseline gap-1">
                        <span className="font-bold text-white">
                          {(() => {
                            if (course.total_jp !== undefined && course.total_jp !== null) {
                              return Number(course.total_jp);
                            }
                            const jpList = course.pembelajaran_jp || course.pembelajaranJp;
                            if (Array.isArray(jpList) && jpList.length > 0) {
                              const val = jpList[0].jp_dihitung_sistem ?? jpList[0].jp_final;
                              if (val !== undefined && val !== null) return Number(val);
                            }
                            const moduls = course.moduls || course.modul;
                            if (Array.isArray(moduls) && moduls.length > 0) {
                              return moduls.reduce((acc, m) => acc + (parseFloat(m.jp_modul) || 0), 0);
                            }
                            return 0;
                          })()}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">JP</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 font-urbanist">Pengaju Kursus</p>
                    <div className="flex flex-col">
                      <p className="font-bold text-white text-sm">
                        {course.perancang?.nama_lengkap || (course.dirancang_oleh_pengguna_id ? `Pengguna #${course.dirancang_oleh_pengguna_id}` : '-')}
                      </p>
                      {course.perancang?.nip && (
                        <p className="text-xs text-slate-400 font-mono mt-0.5">NIP: {course.perancang.nip}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ '--enter-delay': '90ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6">
                <h3 className="font-bold text-white text-lg mb-6 font-urbanist">Deskripsi & Capaian</h3>
                <div className="mb-4">
                  <p className="text-sm font-bold text-slate-200 mb-1">Deskripsi:</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{course.deskripsi || '-'}</p>
                </div>
                <div className="mb-4">
                  <p className="text-sm font-bold text-slate-200 mb-1">Capaian Pembelajaran:</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{course.capaian_pembelajaran || '-'}</p>
                </div>
                <div className="mt-6 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-white text-sm mb-1 font-urbanist">Modul & Materi</h4>
                    <p className="text-xs text-slate-400">Lihat rincian modul, topik, dan bahan ajar.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMateriModal(true)}
                    disabled={loadingDetails && (!course.moduls || course.moduls.length === 0)}
                    className="flex items-center justify-center gap-2 bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/40 text-teal-200 hover:text-white px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all shadow-sm cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>{loadingDetails && (!course.moduls || course.moduls.length === 0) ? 'Memuat Detail Materi...' : 'Lihat Detail Materi'}</span>
                  </button>
                </div>
              </div>

              {/* Konfigurasi Format Sertifikat & TTE B-Sign BSrE */}
              <div style={{ '--enter-delay': '135ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center border shrink-0 ${courseRequiresTte ? 'bg-teal-500/20 text-teal-300 border-teal-400/40' : 'bg-white/[0.06] text-slate-300 border-white/[0.12]'}`}>
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base font-urbanist">Format Sertifikat & TTE B-Sign BSrE</h3>
                      <p className="text-xs text-slate-300/80">Tentukan apakah pelatihan ini membutuhkan penandatanganan elektronik resmi B-Sign (2 Halaman) atau sertifikat reguler (1 Halaman).</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 w-fit ${courseRequiresTte ? 'bg-teal-500/20 text-teal-200 border-teal-400/40' : 'bg-white/[0.08] text-slate-200 border-white/[0.14]'}`}>
                    {courseRequiresTte ? 'Wajib TTE (2 Halaman)' : 'Reguler (1 Halaman)'}
                  </span>
                </div>

                <div className="p-4 rounded-2xl border bg-white/[0.05] border-white/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-slate-300 space-y-1">
                    <p className="font-bold text-white">
                      {courseRequiresTte ? 'Sertifikat Kelulusan Ber-TTE (BSrE BSSN) & Lampiran JP' : 'Sertifikat Reguler Standar (1 Halaman)'}
                    </p>
                    <p className="leading-relaxed">
                      {courseRequiresTte
                        ? 'Sertifikat akan memiliki masa tunggu (cooldown) 3 hari untuk proses penandatanganan elektronik di portal B-Sign BSrE, serta memuat rincian materi & JP pada Halaman 2.'
                        : 'Sertifikat diterbitkan otomatis setelah peserta lulus post-test (1 halaman lanskap dengan barcode verifikasi BKPSDM).'}
                    </p>
                  </div>
                  <label className="flex items-center gap-2.5 cursor-pointer shrink-0 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.12] px-3.5 py-2 rounded-xl transition-colors">
                    <input
                      type="checkbox"
                      checked={courseRequiresTte}
                      onChange={(e) => setCourseRequiresTte(e.target.checked)}
                      className="w-4 h-4 text-teal-400 rounded border-white/30 bg-slate-800 focus:ring-teal-400 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-white">Wajib TTE BSrE</span>
                  </label>
                </div>
              </div>

              {/* Ulasan & Rating Peserta Card */}
              <div style={{ '--enter-delay': '180ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-400/35 shrink-0">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-300" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base font-urbanist">Ulasan & Rating Peserta</h3>
                      <p className="text-xs text-slate-300/80">Penilaian kepuasan mutu dari peserta yang telah mengikuti pelatihan ini.</p>
                    </div>
                  </div>
                  {course.statistik_ulasan?.total > 0 && (
                    <span className="px-3 py-1 bg-amber-500/20 border border-amber-400/35 text-amber-200 rounded-full text-xs font-bold flex items-center gap-1 w-fit shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 inline mr-1" />{course.statistik_ulasan.rata_rata} ({course.statistik_ulasan.total} Ulasan)
                    </span>
                  )}
                </div>

                {course.statistik_ulasan && course.statistik_ulasan.total > 0 ? (
                  <div className="space-y-3 mt-4">
                    {course.statistik_ulasan.daftar.slice(0, 5).map((rev) => (
                      <div key={rev.ulasan_id} className="p-3.5 bg-white/[0.05] border border-white/[0.08] rounded-2xl space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-white text-xs">{rev.nama_peserta}</span>
                            <span className="text-[11px] text-slate-400 font-mono ml-2">NIP. {rev.nip}</span>
                          </div>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3 h-3 ${s <= rev.skor_rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-slate-200 italic bg-white/[0.04] p-2.5 rounded-xl border border-white/[0.08]">
                          {rev.teks_ulasan ? `"${rev.teks_ulasan}"` : 'Tanpa komentar tertulis.'}
                        </p>
                      </div>
                    ))}
                    {course.statistik_ulasan.total > 5 && (
                      <p className="text-xs text-center text-teal-300 font-semibold pt-1">
                        + {course.statistik_ulasan.total - 5} ulasan lainnya dapat dilihat di menu Monitoring & Laporan
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-white/[0.03] rounded-2xl border border-dashed border-white/[0.15] text-center">
                    <p className="text-xs text-slate-400">
                      Pelatihan ini belum memiliki ulasan dari peserta (kursus baru atau belum ada peserta yang menyelesaikan).
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="w-full lg:w-80 shrink-0">
              <div style={{ '--enter-delay': '110ms' }} className="admin-motion-enter backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6 h-full flex flex-col">
                <h3 className="font-bold text-white text-lg mb-3 font-urbanist">Surat Pernyataan</h3>
                <p className="text-sm text-slate-300/85 mb-6 leading-relaxed">
                  Dokumen pertanggungjawaban keaslian dan validitas materi dari penyelenggara.
                </p>

                <div className="border-2 border-dashed border-white/[0.15] rounded-2xl p-6 flex flex-col items-center justify-center text-center flex-1 bg-white/[0.03] mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center mb-4">
                    <File className="w-7 h-7 text-slate-300" />
                  </div>
                  <p className="font-bold text-white text-sm mb-1 break-all">
                    {course.surat_pernyataan_url ? course.surat_pernyataan_url.split('/').pop() : 'Tidak ada lampiran'}
                  </p>
                </div>

                <a
                  href={course.surat_pernyataan_url ? getStorageUrl(course.surat_pernyataan_url) : '#'}
                  target={course.surat_pernyataan_url ? "_blank" : "_self"}
                  rel="noreferrer"
                  className={`w-full border px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                    course.surat_pernyataan_url
                      ? 'bg-white/[0.08] hover:bg-white/[0.15] border-white/[0.14] text-white cursor-pointer'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-500 cursor-not-allowed opacity-60'
                  }`}
                  onClick={(e) => {
                    if (!course.surat_pernyataan_url) {
                      e.preventDefault();
                    }
                  }}
                >
                  <Eye className="w-4 h-4" />
                  <span>Lihat Dokumen Lengkap</span>
                </a>
              </div>
            </div>
          </div>

          <div style={{ '--enter-delay': '210ms' }} className="admin-motion-enter flex flex-col sm:flex-row justify-end items-center gap-3 border-t border-white/[0.1] pt-6">
            <button
              type="button"
              onClick={() => setShowRejectModal(true)}
              disabled={isSubmitting || loadingDetails}
              className="w-full sm:w-auto bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 disabled:opacity-50 disabled:cursor-not-allowed text-rose-200 hover:text-white px-6 py-2.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer"
            >
              Minta Revisi (Tolak)
            </button>
            <button
              type="button"
              onClick={() => handleAction('disetujui')}
              disabled={isSubmitting || loadingDetails}
              className="w-full sm:w-auto bg-gradient-to-b from-teal-400/90 to-teal-500/90 hover:from-teal-300 hover:to-teal-400 border border-teal-300/40 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold px-6 py-2.5 rounded-2xl text-sm transition-all shadow-[0_8px_24px_rgba(20,184,166,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:scale-[1.02] active:scale-[0.98] disabled:hover:scale-100 cursor-pointer"
            >
              {isSubmitting ? 'Memproses...' : 'Setujui & Publikasikan'}
            </button>
          </div>

          {/* Reject Modal */}
          {showRejectModal && (
            <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="ios-glass-modal rounded-[28px] max-w-md w-full overflow-hidden text-slate-100">
                <div className="px-6 py-4 bg-white/[0.04] border-b border-white/[0.1] flex justify-between items-center">
                  <h2 className="text-lg font-bold text-white font-urbanist tracking-tight">Catatan Revisi</h2>
                  <button
                    type="button"
                    onClick={() => setShowRejectModal(false)}
                    className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] text-slate-300 hover:text-white transition-all cursor-pointer"
                    title="Tutup"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-urbanist">Pesan Revisi / Alasan Penolakan</label>
                    <textarea
                      required
                      rows={4}
                      value={note}
                      onChange={e => setNote(e.target.value)}
                      className="w-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/[0.12] rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400/80 focus:outline-none focus:border-rose-400/70 focus:ring-2 focus:ring-rose-400/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] transition-all"
                      placeholder="Masukkan catatan perbaikan..."
                    />
                  </div>
                  <div className="pt-3.5 border-t border-white/[0.1] flex justify-end gap-2.5">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setShowRejectModal(false)}
                      className="px-4 py-2.5 bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-slate-200 hover:text-white rounded-2xl text-xs sm:text-sm font-semibold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleAction('ditolak')}
                      className="px-5 py-2.5 bg-gradient-to-b from-rose-500/90 to-rose-600/90 hover:from-rose-400 hover:to-rose-500 border border-rose-300/35 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-[0_8px_24px_rgba(244,63,94,0.3),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? 'Mengirim...' : 'Kirim & Tolak'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Materi Modal */}
          {showMateriModal && (
            <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="ios-glass-modal rounded-[28px] max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-100">
                <div className="p-6 bg-white/[0.04] border-b border-white/[0.1] flex flex-col gap-4 shrink-0">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-white font-urbanist tracking-tight">Detail Materi Pembelajaran</h2>
                      <p className="text-sm text-slate-300/80 mt-1">{course.judul_pembelajaran}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMateriModal(false)}
                      className="p-1.5 text-slate-300 hover:text-white bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.08] rounded-full transition-all cursor-pointer"
                      title="Tutup"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  {(() => {
                    const jpList = Array.isArray(course.pembelajaran_jp)
                      ? course.pembelajaran_jp
                      : Array.isArray(course.pembelajaranJp)
                      ? course.pembelajaranJp
                      : (course.pembelajaran_jp || course.pembelajaranJp)
                      ? [course.pembelajaran_jp || course.pembelajaranJp]
                      : [];
                    if (jpList.length === 0) return null;
                    return (
                      <div className="flex flex-wrap gap-2">
                        {jpList.map((jp, jpIdx) => (
                          <span key={jp.pembelajaran_jp_id || jpIdx} className="inline-flex items-center px-3 py-1 bg-emerald-400/15 border border-emerald-300/30 text-emerald-200 rounded-full text-xs font-semibold">
                            {jp.kategori_jp || jp.jenis_pelatihan || 'Pelatihan'}: {jp.jp_final ?? jp.jp_dihitung_sistem ?? jp.jumlah_jp ?? 0} JP
                          </span>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                <div className="p-6 overflow-y-auto flex-1 ios-glass-scroll overscroll-contain">
                  {course.moduls && course.moduls.length > 0 ? (
                    <div className="space-y-6">
                      {course.moduls.map((modul, index) => {
                        const materiList = Array.isArray(modul.materis)
                          ? modul.materis
                          : Array.isArray(modul.materi)
                          ? modul.materi
                          : [];

                        const kuisList = Array.isArray(modul.kuis)
                          ? modul.kuis
                          : modul.kuis
                          ? [modul.kuis]
                          : [];

                        return (
                          <div key={modul.modul_id || index} className="bg-white/[0.04] border border-white/[0.1] rounded-2xl overflow-hidden">
                            {/* Header Modul */}
                            <div className="p-5 border-b border-white/[0.08] bg-white/[0.03]">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-3">
                                <h3 className="font-bold text-white text-lg font-urbanist">Modul {modul.urutan || index + 1}: {modul.judul_modul}</h3>
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-400/15 border border-sky-300/30 text-sky-200 rounded-full text-xs font-semibold">
                                    <Clock className="w-3.5 h-3.5" />
                                    {modul.durasi_total_menit} Menit
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-400/15 border border-indigo-300/30 text-indigo-200 rounded-full text-xs font-semibold">
                                    <BookOpen className="w-3.5 h-3.5" />
                                    {modul.jp_modul} JP
                                  </span>
                                </div>
                              </div>
                              <p className="text-sm text-slate-300">{modul.gambaran_umum}</p>
                              {modul.info_tatap_muka && (
                                <div className="mt-3 inline-flex items-start gap-2 bg-amber-400/15 border border-amber-300/25 text-amber-200 p-3 rounded-xl text-xs font-medium w-full">
                                  <Users className="w-4 h-4 shrink-0 mt-0.5" />
                                  <p>Info Tatap Muka: {modul.info_tatap_muka}</p>
                                </div>
                              )}
                            </div>

                            {/* Daftar Materi & Kuis */}
                            <div className="p-0">
                              {(materiList.length > 0 || kuisList.length > 0) ? (
                                <div className="divide-y divide-white/[0.08]">
                                  {materiList.map((materi, mIdx) => (
                                    <div key={`materi-${materi.materi_id || mIdx}`} className="p-4 hover:bg-white/[0.04] transition-colors flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${materi.tipe_materi === 'pdf' ? 'bg-rose-400/15 border-rose-300/30 text-rose-300' : materi.tipe_materi === 'h5p' ? 'bg-purple-400/15 border-purple-300/30 text-purple-300' : materi.tipe_materi === 'scorm' ? 'bg-amber-400/15 border-amber-300/30 text-amber-300' : materi.tipe_materi === 'tautan_web' ? 'bg-sky-400/15 border-sky-300/30 text-sky-300' : 'bg-blue-400/15 border-blue-300/30 text-blue-300'}`}>
                                        {materi.tipe_materi === 'pdf' ? <FileText className="w-5 h-5" /> : materi.tipe_materi === 'h5p' ? <Sparkles className="w-5 h-5" /> : materi.tipe_materi === 'scorm' ? <Package className="w-5 h-5" /> : materi.tipe_materi === 'tautan_web' ? <Globe className="w-5 h-5" /> : <PlayCircle className="w-5 h-5" />}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                          <h4 className="font-semibold text-white text-sm truncate">{materi.judul_materi}</h4>
                                          {materi.tipe_materi === 'h5p' && (
                                            <span className="px-2 py-0.5 bg-purple-400/15 text-purple-200 border border-purple-300/30 text-[10px] font-bold rounded-full">H5P Interaktif</span>
                                          )}
                                          {materi.tipe_materi === 'scorm' && (
                                            <span className="px-2 py-0.5 bg-amber-400/15 text-amber-200 border border-amber-300/30 text-[10px] font-bold rounded-full">SCORM Interaktif</span>
                                          )}
                                          {materi.tipe_materi === 'tautan_web' && (
                                            <span className="px-2 py-0.5 bg-sky-400/15 text-sky-200 border border-sky-300/30 text-[10px] font-bold rounded-full">Webview / Tautan Web</span>
                                          )}
                                          {materi.apakah_wajib ? (
                                            <span className="px-2 py-0.5 bg-rose-400/20 text-rose-200 border border-rose-300/30 rounded-md text-[10px] font-bold uppercase tracking-wider">Wajib</span>
                                          ) : (
                                            <span className="px-2 py-0.5 bg-white/[0.08] text-slate-300 border border-white/[0.12] rounded-md text-[10px] font-bold uppercase tracking-wider">Opsional</span>
                                          )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                                          <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {materi.durasi_menit} Menit</span>
                                          <span className="flex items-center gap-1.5"><File className="w-3.5 h-3.5" /> {materi.tipe_materi === 'h5p' ? 'VIDEO INTERAKTIF (H5P)' : materi.tipe_materi === 'scorm' ? 'VIDEO INTERAKTIF (SCORM)' : materi.tipe_materi === 'tautan_web' ? 'MATERI WEB (WEBVIEW)' : (materi.tipe_materi || '').replace('_', ' ').toUpperCase()}</span>
                                        </div>
                                      </div>
                                      {getStorageUrl(materi.tautan_atau_berkas) ? (
                                        <a href={getStorageUrl(materi.tautan_atau_berkas)} target="_blank" rel="noreferrer" className="w-full sm:w-auto mt-3 sm:mt-0 px-4 py-2 bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.14] text-white rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer">
                                          <Eye className="w-4 h-4" /> Lihat
                                        </a>
                                      ) : (
                                        <span className="w-full sm:w-auto mt-3 sm:mt-0 px-4 py-2 bg-white/[0.03] border border-white/[0.08] text-slate-500 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shrink-0 cursor-not-allowed select-none" title="Berkas materi belum tersedia">
                                          <Eye className="w-4 h-4" /> Belum Ada Berkas
                                        </span>
                                      )}
                                    </div>
                                  ))}
                                  {kuisList.map((k, kIdx) => (
                                    <div key={`kuis-${k.kuis_id || kIdx}`} className="p-4 hover:bg-white/[0.04] transition-colors flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                      <div className="w-10 h-10 rounded-xl border border-purple-300/30 flex items-center justify-center shrink-0 bg-purple-400/15 text-purple-300">
                                        <HelpCircle className="w-5 h-5" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                          <h4 className="font-semibold text-white text-sm truncate">{k.judul_kuis}</h4>
                                          <span className="px-2 py-0.5 bg-white/[0.08] text-slate-300 border border-white/[0.12] rounded-md text-[10px] font-bold uppercase tracking-wider">Kuis</span>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-slate-400">
                                          <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {k.durasi_menit} Menit</span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="p-8 text-center text-slate-400">
                                  <p className="text-sm">Belum ada materi atau kuis untuk modul ini.</p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Post Test */}
                      {(() => {
                        const postTestList = Array.isArray(course.post_tests)
                          ? course.post_tests
                          : Array.isArray(course.postTests)
                          ? course.postTests
                          : (course.post_test || course.postTest)
                          ? [course.post_test || course.postTest]
                          : [];

                        if (postTestList.length === 0) return null;

                        return (
                          <div className="bg-amber-500/[0.06] border border-amber-400/25 rounded-2xl overflow-hidden">
                            <div className="p-5 border-b border-amber-400/20 bg-amber-500/[0.08]">
                              <h3 className="font-bold text-amber-200 text-lg mb-1 font-urbanist">Evaluasi Akhir (Post Test)</h3>
                              <p className="text-sm text-amber-200/80">Evaluasi yang harus diselesaikan setelah semua modul selesai.</p>
                            </div>
                            <div className="divide-y divide-white/[0.08] p-0">
                              {postTestList.map((pt, ptIdx) => (
                                <div key={`pt-${pt.post_test_id || ptIdx}`} className="p-4 hover:bg-amber-500/[0.06] transition-colors flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                  <div className="w-10 h-10 rounded-xl border border-amber-300/30 flex items-center justify-center shrink-0 bg-amber-400/15 text-amber-300">
                                    <FileText className="w-5 h-5" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h4 className="font-semibold text-white text-sm truncate">{pt.judul_post_test}</h4>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-slate-400">
                                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {pt.durasi_menit} Menit</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                      <div className="w-16 h-16 bg-white/[0.06] border border-white/[0.1] rounded-2xl flex items-center justify-center text-slate-400 mb-4">
                        <BookOpen className="w-8 h-8" />
                      </div>
                      <h3 className="text-lg font-bold text-white mb-2">Modul & Materi Kosong</h3>
                      <p className="text-sm text-slate-400 max-w-sm">Kursus ini belum memiliki modul atau materi yang terdaftar pada sistem.</p>
                    </div>
                  )}
                </div>

                <div className="p-4 sm:p-5 bg-white/[0.03] border-t border-white/[0.1] flex justify-end shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowMateriModal(false)}
                    className="px-6 py-2.5 bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.12] text-white rounded-2xl text-sm font-semibold transition-all w-full sm:w-auto cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default CourseReview;
