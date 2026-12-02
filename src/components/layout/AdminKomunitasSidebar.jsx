import { useState, useEffect } from 'react';
import api from '../../api/axios';
import logoImg from '../../assets/logo-removebg-preview 1.png';
import asnCorpuLogo from '../../assets/ASN-CORPU.png';
import AdminKomunitasProfile from '../AdminKomunitasProfile';
import { logout } from '../../utils/auth';
import {
  LayoutDashboard,
  GraduationCap,
  BarChart2,
  Book,
  HelpCircle,
  HeadphonesIcon,
  LogOut,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const AdminKomunitasSidebar = ({
  activeMenu = 'admin-komunitas',
  onNavigate,
  onLogout,
  isOpen,
  setIsOpen,
  isCollapsed: controlledIsCollapsed,
  setIsCollapsed: controlledSetIsCollapsed
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(true);
  const isCollapsed = controlledIsCollapsed !== undefined ? controlledIsCollapsed : internalCollapsed;
  const setIsCollapsed = controlledSetIsCollapsed || setInternalCollapsed;

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  });
  const [communityName, setCommunityName] = useState('');

  useEffect(() => {
    try {
      api.get('/me').then(res => {
        if (res.data) {
          setCurrentUser(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
        }
      }).catch(() => {});

      api.get('/admin-komunitas/komunitas-saya').then(res => {
        if (res.data?.data?.length > 0) {
          const own = res.data.data.find(k => !k.is_umum) || res.data.data[0];
          setCommunityName(own.nama_komunitas);
        }
      }).catch(() => {});
    } catch {
      // ignore initial profile sync error
    }
  }, []);

  const handleClose = () => {
    if (typeof setIsOpen === 'function') {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  const menuItems = [
    { id: 'admin-komunitas', label: 'Dashboard', hint: 'Ringkasan aktivitas & grafik tren', icon: LayoutDashboard },
    { id: 'pelatihan-saya', label: 'Pelatihan Saya', hint: 'Kelola materi, modul & kuis', icon: GraduationCap },
    { id: 'laporan-progress', label: 'Laporan Progress', hint: 'Pantau nilai & progres peserta', icon: BarChart2 },
    { id: 'katalog-kursus', label: 'Katalog Kursus', hint: 'Jelajahi pelatihan komunitas', icon: Book },
    { id: 'pusat-bantuan', label: 'Pusat Bantuan', hint: 'FAQ & tiket bantuan BKPSDM', icon: HelpCircle },
  ];

  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-slate-900/35 z-40 lg:hidden"
          onClick={handleClose}
        />
      )}

      <aside
        aria-label="Sidebar Admin Komunitas"
        className={`fixed left-0 top-0 lg:my-3 lg:ml-4 z-50 h-screen lg:h-[calc(100vh-1.5rem)] flex flex-col transition-all duration-300 ease-out bg-white/95 lg:bg-white/75 lg:backdrop-blur-[16px] border border-white/90 shadow-[0_20px_50px_rgba(15,23,42,0.08)] rounded-r-3xl lg:rounded-3xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${
          isCollapsed ? 'w-64 lg:w-20' : 'w-64'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white border border-slate-200 text-[#475569] hover:text-[#1D4ED8] hover:border-blue-200 items-center justify-center shadow-sm transition-colors cursor-pointer z-30"
          title={isCollapsed ? 'Buka Sidebar' : 'Ciutkan Sidebar'}
          aria-label={isCollapsed ? 'Buka Sidebar' : 'Ciutkan Sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>

        {/* Logo & Profile Header */}
        <div className={`border-b border-slate-200/70 flex items-center justify-between gap-2 relative ${isCollapsed ? 'p-4 lg:px-2 lg:py-4' : 'p-4 sm:p-5'}`}>
          <div className={`flex-1 min-w-0 ${isCollapsed ? 'lg:hidden' : 'block'}`}>
            <div className="flex items-center gap-2.5 mb-3.5">
              <div className="px-2 py-1.5 rounded-[12px] bg-white border border-[#F1F5F9] shrink-0 flex items-center gap-1.5 shadow-[0_4px_10px_rgba(15,23,42,0.04)]">
                <img src={logoImg} alt="Logo BKPSDM" width={24} height={24} className="w-6 h-6 object-contain" />
                <span aria-hidden="true" className="w-px h-4 bg-slate-200" />
                <img src={asnCorpuLogo} alt="Logo ASN CORPU" width={24} height={24} className="w-6 h-6 object-contain" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-[#1E293B] text-xs leading-tight tracking-tight truncate">
                  Buleleng ASN Corpu
                </p>
                <p className="text-[11px] text-[#1D4ED8] font-semibold">
                  Admin Komunitas
                </p>
              </div>
            </div>

            <AdminKomunitasProfile currentUser={currentUser} communityName={communityName} onNavigate={onNavigate} />
          </div>

          {isCollapsed && (
            <div className="hidden lg:flex relative group mx-auto">
              <div className="px-1.5 py-1.5 rounded-[12px] bg-white border border-[#F1F5F9] flex items-center gap-1 shadow-[0_4px_10px_rgba(15,23,42,0.04)]">
                <img src={logoImg} alt="Logo BKPSDM" width={20} height={20} className="w-5 h-5 object-contain" />
                <span aria-hidden="true" className="w-px h-4 bg-slate-200" />
                <img src={asnCorpuLogo} alt="Logo ASN CORPU" width={20} height={20} className="w-5 h-5 object-contain" />
              </div>
              <div
                role="tooltip"
                className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-[10px] bg-white/95 text-[#1E293B] text-xs font-semibold whitespace-nowrap border border-blue-100 shadow-lg opacity-0 -translate-x-1 scale-95 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100 transition-all duration-150 z-50"
              >
                Buleleng ASN Corpu · Admin Komunitas
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[12px] text-[#475569] hover:text-[#1E293B] hover:bg-[#F4F6FA] transition-colors cursor-pointer"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Menu Items */}
        <nav
          className={`flex-1 py-4 px-3 space-y-1.5 transition-all duration-200 ${
            isCollapsed ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden'
          }`}
          aria-label="Navigasi Admin Komunitas"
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
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.label}
                  className={`relative w-full flex items-center rounded-[12px] text-[13px] transition-all duration-150 cursor-pointer min-h-[44px] ${
                    isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5'
                  } ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] font-bold shadow-2xs'
                      : 'text-[#475569] hover:text-[#1E293B] hover:bg-white/80 font-medium'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#1D4ED8] rounded-r-[4px]"
                    />
                  )}
                  <Icon
                    aria-hidden="true"
                    className={`w-[18px] h-[18px] shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                      isActive ? 'text-[#1D4ED8]' : 'text-[#475569] group-hover:text-[#1D4ED8]'
                    }`}
                  />
                  <span className={`text-left truncate leading-tight ${isCollapsed ? 'lg:hidden' : 'block'}`}>
                    {item.label}
                  </span>
                </button>

                {isCollapsed && (
                  <div
                    role="tooltip"
                    className="hidden lg:flex items-center gap-2.5 absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3.5 py-2 rounded-[12px] bg-white text-[#1E293B] whitespace-nowrap border border-blue-100/90 shadow-[0_12px_28px_-6px_rgba(30,58,138,0.18)] opacity-0 -translate-x-1.5 scale-95 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:translate-x-0 group-focus-within:scale-100 transition-all duration-150 ease-out z-50"
                  >
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#2563EB] to-[#8B5CF6] shrink-0"
                    />
                    <span className="flex flex-col leading-tight">
                      <span className="text-xs font-bold text-[#1E293B]">{item.label}</span>
                      <span className="text-[10px] text-[#475569] font-medium mt-0.5">{item.hint}</span>
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-slate-200/70 space-y-1.5 mt-auto">
          <div className="relative group">
            <button
              type="button"
              onClick={() => {
                if (onNavigate) onNavigate('pusat-bantuan');
                if (window.innerWidth < 1024) handleClose();
              }}
              className={`w-full flex items-center rounded-[12px] text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-blue-100/80 border border-blue-200/70 transition-all duration-150 cursor-pointer min-h-[44px] ${
                isCollapsed ? 'justify-center p-2.5' : 'justify-center gap-2 px-3.5 py-2.5'
              }`}
              aria-label="Bantuan Teknis"
            >
              <HeadphonesIcon className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110" aria-hidden="true" />
              <span className={isCollapsed ? 'lg:hidden' : 'block'}>Bantuan Teknis</span>
            </button>

            {isCollapsed && (
              <div
                role="tooltip"
                className="hidden lg:flex items-center gap-2 absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3.5 py-2 rounded-[12px] bg-white text-[#1D4ED8] text-xs font-semibold whitespace-nowrap border border-blue-100 shadow-[0_12px_28px_-6px_rgba(30,58,138,0.18)] opacity-0 -translate-x-1.5 scale-95 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:translate-x-0 group-focus-within:scale-100 transition-all duration-150 z-50"
              >
                Bantuan Teknis
              </div>
            )}
          </div>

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
              className={`w-full flex items-center rounded-[12px] text-xs font-semibold text-[#475569] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/70 transition-all duration-150 cursor-pointer min-h-[44px] ${
                isCollapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3.5 py-2.5'
              }`}
              aria-label="Keluar"
            >
              <LogOut className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110" aria-hidden="true" />
              <span className={isCollapsed ? 'lg:hidden' : 'block'}>Keluar</span>
            </button>

            {isCollapsed && (
              <div
                role="tooltip"
                className="hidden lg:flex items-center gap-2 absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3.5 py-2 rounded-[12px] bg-white text-[#B91C1C] text-xs font-semibold whitespace-nowrap border border-red-100 shadow-[0_12px_28px_-6px_rgba(185,28,28,0.15)] opacity-0 -translate-x-1.5 scale-95 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:translate-x-0 group-focus-within:scale-100 transition-all duration-150 z-50"
              >
                Keluar Platform
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminKomunitasSidebar;
