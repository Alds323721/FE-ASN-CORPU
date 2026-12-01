import { useState, useEffect } from 'react';
import api from '../../api/axios';
import logoImg from '../../assets/logo-removebg-preview 1.png';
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
  const [internalCollapsed, setInternalCollapsed] = useState(false);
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
      }).catch(() => { });

      api.get('/admin-komunitas/komunitas-saya').then(res => {
        if (res.data?.data?.length > 0) {
          const own = res.data.data.find(k => !k.is_umum) || res.data.data[0];
          setCommunityName(own.nama_komunitas);
        }
      }).catch(() => { });
    } catch { }
  }, []);

  const menuItems = [
    { id: 'admin-komunitas', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pelatihan-saya', label: 'Pelatihan Saya', icon: GraduationCap },
    { id: 'laporan-progress', label: 'Laporan Progress', icon: BarChart2 },
    { id: 'katalog-kursus', label: 'Katalog Kursus', icon: Book },
    { id: 'pusat-bantuan', label: 'Pusat Bantuan', icon: HelpCircle },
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
        className={`fixed left-0 top-0 lg:my-3 lg:ml-4 z-50 h-screen lg:h-[calc(100vh-1.5rem)] flex flex-col transition-all duration-300 ease-out backdrop-blur-3xl bg-white/[0.08] hover:bg-white/[0.11] border border-white/20 border-t-white/35 shadow-[0_20px_50px_rgba(0,0,0,0.35)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${
          isCollapsed ? 'w-64 lg:w-20 rounded-r-3xl lg:rounded-3xl' : 'w-64 rounded-r-3xl lg:rounded-3xl'
        }`}
      >
        {/* Logo & Profile Section */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2 relative">
          <div className={`flex-1 min-w-0 ${isCollapsed ? 'lg:hidden' : 'block'}`}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-2xl bg-white/[0.08] border border-white/15 p-1 shrink-0 flex items-center justify-center shadow-md">
                <img src={logoImg} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h1 className="font-extrabold text-white text-xs leading-tight tracking-tight">
                  Buleleng ASN Corpu
                </h1>
                <p className="text-[10px] text-teal-400 font-semibold tracking-wide">
                  Admin Komunitas
                </p>
              </div>
            </div>

            <AdminKomunitasProfile currentUser={currentUser} communityName={communityName} onNavigate={onNavigate} />
          </div>

          {/* Mini Logo Icon when collapsed on desktop */}
          {isCollapsed && (
            <div className="hidden lg:flex w-11 h-11 mx-auto rounded-2xl bg-white/[0.08] border border-white/15 p-1.5 items-center justify-center shadow-md">
              <img src={logoImg} alt="Logo" className="w-full h-full object-contain" />
            </div>
          )}

          {/* Mobile close button */}
          <button
            type="button"
            onClick={handleClose}
            className="lg:hidden p-1 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Desktop Collapse / Expand Toggle Button */}
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex absolute -right-3.5 top-6 w-7 h-7 rounded-full bg-slate-900 border border-white/20 text-slate-300 hover:text-white hover:bg-slate-800 items-center justify-center shadow-lg transition-transform duration-200 hover:scale-110 cursor-pointer z-20"
            title={isCollapsed ? "Buka Sidebar" : "Ciutkan Sidebar"}
            aria-label={isCollapsed ? "Buka Sidebar" : "Ciutkan Sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Navigation Menu Items */}
        <nav className="flex-1 py-4 px-3 space-y-2 overflow-y-auto overflow-x-hidden scrollbar-none" aria-label="Navigasi Menu Admin">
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
                  className={`w-full flex items-center rounded-2xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-3'
                  } ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-500/25 to-teal-500/10 text-teal-300 border border-teal-400/40 shadow-lg shadow-teal-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.08] border border-transparent'
                  }`}
                  aria-label={item.label}
                >
                  <div className={`p-1.5 rounded-xl transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400 group-hover:text-white'
                  }`}>
                    <Icon className="w-4 h-4 shrink-0" />
                  </div>

                  <span className={`text-left truncate leading-tight tracking-wide ${isCollapsed ? 'lg:hidden' : 'block'}`}>
                    {item.label}
                  </span>

                  {isActive && (
                    <span className={`ml-auto w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.9)] ${
                      isCollapsed ? 'hidden' : 'block'
                    }`} />
                  )}
                </button>

                {/* Floating Interactive Tooltip in Collapsed Mode */}
                {isCollapsed && (
                  <div className="hidden lg:block absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl backdrop-blur-2xl bg-slate-900/95 text-white text-xs font-semibold whitespace-nowrap border border-white/20 shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 z-50">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                      <span>{item.label}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-white/10 space-y-1.5 mt-auto">
          {/* Bantuan Teknis */}
          <div className="relative group">
            <button
              type="button"
              onClick={() => {
                if (onNavigate) onNavigate('pusat-bantuan');
                if (window.innerWidth < 1024) handleClose();
              }}
              className={`w-full flex items-center rounded-2xl text-xs font-bold text-teal-300 backdrop-blur-2xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/30 transition-all shadow-sm cursor-pointer ${
                isCollapsed ? 'justify-center p-3' : 'justify-center gap-2 px-3.5 py-2.5'
              }`}
              title="Bantuan Teknis"
              aria-label="Bantuan Teknis"
            >
              <HeadphonesIcon className="w-4 h-4 shrink-0" />
              <span className={isCollapsed ? 'lg:hidden' : 'block'}>Bantuan Teknis</span>
            </button>

            {isCollapsed && (
              <div className="hidden lg:block absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl backdrop-blur-2xl bg-slate-900/95 text-teal-300 text-xs font-semibold whitespace-nowrap border border-teal-400/30 shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 z-50">
                Bantuan Teknis
              </div>
            )}
          </div>

          {/* Keluar */}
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
              className={`w-full flex items-center rounded-2xl text-xs font-semibold text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 border border-transparent hover:border-rose-500/30 transition-all cursor-pointer ${
                isCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
              }`}
              title="Keluar"
              aria-label="Keluar"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className={isCollapsed ? 'lg:hidden' : 'block'}>Keluar</span>
            </button>

            {isCollapsed && (
              <div className="hidden lg:block absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl backdrop-blur-2xl bg-slate-900/95 text-rose-300 text-xs font-semibold whitespace-nowrap border border-rose-500/30 shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 z-50">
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
