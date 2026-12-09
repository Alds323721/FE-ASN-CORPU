import React, { useState, useRef, useEffect } from 'react';
import { LogOut, ArrowLeftRight, Check, ChevronDown } from 'lucide-react';
import api from '../api/axios';
import userImg from '../assets/user.png';
import {
  logout,
  getUser,
  getUserRoles,
  getActiveRole,
  setActiveRole,
  canSwitchRole,
  getRoleLabel,
  getRoleAwareDisplayName,
} from '../utils/auth';
import NotificationBell from './NotificationBell';
import { useAdminBkpsdmTheme } from '../Admin-BKPSDM/utils/adminBkpsdmTheme';

const AdminBkpsdmProfile = ({ currentUser, onNavigate, variant = 'sidebar' }) => {
  const { isLight } = useAdminBkpsdmTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const user = currentUser || getUser() || {};
  const userRoles = getUserRoles();
  const hasMultipleRoles = canSwitchRole();
  const currentActiveRole = getActiveRole() || user?.active_role || user?.peran || 'admin_bkpsdm';
  const isRootRole = currentActiveRole === 'root';
  const displayName = getRoleAwareDisplayName(currentActiveRole, user?.nama_lengkap);
  const roleSubtitleMap = {
    root: 'Admin System (Root)',
    admin_bkpsdm: 'Super Admin',
    admin_komunitas: 'Admin Komunitas',
    peserta: 'Peserta',
  };
  const roleSubtitle = roleSubtitleMap[currentActiveRole] || getRoleLabel(currentActiveRole);

  const roleLabels = {
    root: { label: 'Admin System (Root)', badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
    admin_bkpsdm: { label: 'Admin BKPSDM', badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
    admin_komunitas: { label: 'Admin Komunitas', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    peserta: { label: 'Peserta Pembelajaran', badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30' }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRoleSwitch = async (targetRole) => {
    if (targetRole === currentActiveRole) {
      setIsOpen(false);
      return;
    }

    if (!userRoles.includes(targetRole)) {
      alert('Akses Ditolak: Anda tidak diizinkan masuk ke peran ini.');
      return;
    }

    try {
      await api.post('/switch-role', { target_role: targetRole }).catch(() => {});
      setActiveRole(targetRole);
      setIsOpen(false);

      if (targetRole === 'root') {
        if (typeof onNavigate === 'function') {
          onNavigate('admin-system');
        } else {
          window.location.href = '/admin-system';
        }
      } else if (targetRole === 'admin_bkpsdm') {
        if (typeof onNavigate === 'function') {
          onNavigate('admin');
        } else {
          window.location.href = '/admin';
        }
      } else if (targetRole === 'admin_komunitas') {
        if (typeof onNavigate === 'function') {
          onNavigate('admin-komunitas');
        } else {
          window.location.href = '/admin-komunitas';
        }
      } else {
        if (typeof onNavigate === 'function') {
          onNavigate('dashboard');
        } else {
          window.location.href = '/';
        }
      }
    } catch (err) {
      console.error('Gagal beralih peran:', err);
    }
  };

  const handleLogout = () => {
    setIsOpen(false);
    if (typeof onNavigate === 'function') {
      onNavigate('logout');
      return;
    }
    logout(() => {
      window.location.href = '/';
    });
  };

  const avatarUrl = user?.foto_profil_url || user?.avatar || userImg;

  if (variant === 'header') {
    return (
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div
          className={`p-0.5 rounded-full border flex items-center justify-center ${
            isLight
              ? 'backdrop-blur-[12px] bg-white/80 border-slate-200/90 shadow-xs'
              : 'backdrop-blur-[16px] bg-slate-900/65 border-white/[0.08] shadow-sm'
          }`}
        >
          <NotificationBell onNavigate={onNavigate} isDark={!isLight} />
        </div>
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`flex items-center gap-2.5 p-1.5 pr-3 rounded-full transition-all border group cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
              isLight
                ? 'backdrop-blur-[12px] bg-white/80 hover:bg-white border-slate-200/90 shadow-xs focus-visible:ring-[#1D4ED8]'
                : 'backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/80 border-white/[0.08] focus-visible:ring-teal-400'
            }`}
            title="Klik untuk melihat menu profil & beralih peran"
          >
            <div
              className={`w-8 h-8 rounded-full border flex items-center justify-center overflow-hidden shrink-0 transition-colors shadow-sm ${
                isLight
                  ? (isRootRole ? 'bg-indigo-50 border-indigo-300' : 'bg-[#EFF6FF] border-[#93C5FD]')
                  : (isRootRole ? 'bg-indigo-500/20 border-indigo-400' : 'bg-teal-500/20 border-teal-400')
              }`}
            >
              <img
                src={avatarUrl}
                alt="Admin"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = userImg;
                }}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden sm:flex flex-col items-start leading-tight text-left">
              <span
                className={`text-xs font-bold truncate max-w-[120px] transition-colors ${
                  isLight ? 'text-[#1E293B] group-hover:text-[#1D4ED8]' : 'text-white group-hover:text-teal-300'
                }`}
              >
                {displayName}
              </span>
              <span
                className={`text-[10px] font-semibold ${
                  isLight
                    ? (isRootRole ? 'text-indigo-700' : 'text-[#1D4ED8]')
                    : (isRootRole ? 'text-indigo-300' : 'text-teal-400')
                }`}
              >
                {roleSubtitle}
              </span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                isLight
                  ? (isOpen ? 'rotate-180 text-[#1D4ED8]' : 'text-[#475569] group-hover:text-[#1E293B]')
                  : (isOpen ? 'rotate-180 text-teal-400' : 'text-slate-400 group-hover:text-slate-200')
              }`}
            />
          </button>

          {isOpen && (
            <div
              className={`absolute right-0 top-full mt-2 w-64 max-w-[calc(100dvw-1.5rem)] backdrop-blur-2xl rounded-2xl border py-2 z-[70] animate-in fade-in slide-in-from-top-2 duration-150 ${
                isLight
                  ? 'bg-white/95 shadow-xl border-slate-200/90'
                  : 'bg-[#0f141d]/95 shadow-2xl border-white/15'
              }`}
            >
              <div className={`px-4 py-3 border-b ${isLight ? 'border-slate-200/80' : 'border-white/[0.08]'}`}>
                <p className={`text-sm font-bold truncate ${isLight ? 'text-[#1E293B]' : 'text-white'}`}>
                  {displayName}
                </p>
                <p className={`text-xs font-mono mt-0.5 ${isLight ? 'text-[#475569]' : 'text-slate-400'}`}>
                  {user?.nip ? `NIP: ${user.nip}` : getRoleLabel(currentActiveRole)}
                </p>
              </div>

              {hasMultipleRoles ? (
                <div className={`px-3 py-2 border-b ${isLight ? 'border-slate-200/80 bg-slate-50/70' : 'border-white/[0.08] bg-white/[0.02]'}`}>
                  <div className={`flex items-center gap-1.5 text-xs font-bold mb-1.5 px-1 ${isLight ? 'text-[#1D4ED8]' : 'text-teal-300'}`}>
                    <ArrowLeftRight className={`w-3.5 h-3.5 ${isLight ? 'text-[#1D4ED8]' : 'text-teal-400'}`} />
                    <span>Beralih Peran:</span>
                  </div>
                  <div className="space-y-1">
                    {userRoles.map((role) => {
                      const isActive = role === currentActiveRole;
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => handleRoleSwitch(role)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                            isActive
                              ? isLight
                                ? (role === 'root' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-[#1D4ED8] text-white shadow-sm')
                                : (role === 'root' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'bg-teal-600 text-white shadow-md shadow-teal-600/30')
                              : isLight
                                ? 'text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1E293B]'
                                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          <span>{roleLabels[role]?.label || role}</span>
                          {isActive && <Check className="w-3.5 h-3.5 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className={`px-4 py-2 text-[11px] italic border-b ${isLight ? 'text-[#475569] border-slate-200/80' : 'text-slate-500 border-white/[0.08]'}`}>
                  Peran tunggal (Ditetapkan oleh Sistem)
                </div>
              )}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`w-full px-4 py-2 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                    isLight
                      ? 'text-[#B91C1C] hover:bg-[#FEE2E2]/70'
                      : 'text-rose-400 hover:bg-rose-500/10'
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                  Keluar Platform
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Default: variant === 'sidebar'
  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between gap-2 p-2 -m-1 rounded-2xl border border-transparent transition-all text-left focus:outline-none focus-visible:ring-2 group cursor-pointer ${
          isLight
            ? 'hover:bg-white/80 hover:border-slate-200/80 focus-visible:ring-[#1D4ED8]'
            : 'hover:bg-white/[0.06] hover:border-white/10 focus-visible:ring-teal-400'
        }`}
        title="Klik untuk melihat menu profil & beralih peran"
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div
            className={`w-9 h-9 rounded-full border flex items-center justify-center overflow-hidden shrink-0 transition-colors shadow-sm ${
              isLight
                ? (isRootRole ? 'bg-indigo-50 border-indigo-300' : 'bg-[#EFF6FF] border-[#93C5FD]')
                : (isRootRole ? 'bg-indigo-500/20 border-indigo-400' : 'bg-teal-500/20 border-teal-400')
            }`}
          >
            <img
              src={avatarUrl}
              alt="Admin"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = userImg;
              }}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="overflow-hidden">
            <h2
              className={`font-bold text-xs sm:text-sm truncate w-28 transition-colors ${
                isLight ? 'text-[#1E293B] group-hover:text-[#1D4ED8]' : 'text-white group-hover:text-teal-300'
              }`}
            >
              {displayName}
            </h2>
            <p
              className={`text-[11px] font-semibold truncate w-28 ${
                isLight
                  ? (isRootRole ? 'text-indigo-700' : 'text-[#1D4ED8]')
                  : (isRootRole ? 'text-indigo-300' : 'text-teal-400')
              }`}
            >
              {roleSubtitle}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            isLight
              ? (isOpen ? 'rotate-180 text-[#1D4ED8]' : 'text-[#475569] group-hover:text-[#1E293B]')
              : (isOpen ? 'rotate-180 text-teal-400' : 'text-slate-400 group-hover:text-slate-200')
          }`}
        />
      </button>

      {isOpen && (
        <div
          className={`absolute left-0 right-0 top-full mt-2 w-64 backdrop-blur-2xl rounded-2xl border py-2 z-[70] animate-in fade-in slide-in-from-top-2 duration-150 ${
            isLight
              ? 'bg-white/95 shadow-xl border-slate-200/90'
              : 'bg-[#0f141d]/95 shadow-2xl border-white/15'
          }`}
        >
          <div className={`px-4 py-3 border-b ${isLight ? 'border-slate-200/80' : 'border-white/[0.08]'}`}>
            <p className={`text-sm font-bold truncate ${isLight ? 'text-[#1E293B]' : 'text-white'}`}>
              {displayName}
            </p>
            <p className={`text-xs font-mono mt-0.5 ${isLight ? 'text-[#475569]' : 'text-slate-400'}`}>
              {user?.nip ? `NIP: ${user.nip}` : getRoleLabel(currentActiveRole)}
            </p>
          </div>

          {hasMultipleRoles ? (
            <div className={`px-3 py-2 border-b ${isLight ? 'border-slate-200/80 bg-slate-50/70' : 'border-white/[0.08] bg-white/[0.02]'}`}>
              <div className={`flex items-center gap-1.5 text-xs font-bold mb-1.5 px-1 ${isLight ? 'text-[#1D4ED8]' : 'text-teal-300'}`}>
                <ArrowLeftRight className={`w-3.5 h-3.5 ${isLight ? 'text-[#1D4ED8]' : 'text-teal-400'}`} />
                <span>Beralih Peran:</span>
              </div>
              <div className="space-y-1">
                {userRoles.map((role) => {
                  const isActive = role === currentActiveRole;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleRoleSwitch(role)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        isActive
                          ? isLight
                            ? (role === 'root' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-[#1D4ED8] text-white shadow-sm')
                            : (role === 'root' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'bg-teal-600 text-white shadow-md shadow-teal-600/30')
                          : isLight
                            ? 'text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1E293B]'
                            : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <span>{roleLabels[role]?.label || role}</span>
                      {isActive && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className={`px-4 py-2 text-[11px] italic border-b ${isLight ? 'text-[#475569] border-slate-200/80' : 'text-slate-500 border-white/[0.08]'}`}>
              Peran tunggal (Ditetapkan oleh Sistem)
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className={`w-full px-4 py-2 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                isLight
                  ? 'text-[#B91C1C] hover:bg-[#FEE2E2]/70'
                  : 'text-rose-400 hover:bg-rose-500/10'
              }`}
            >
              <LogOut className="w-4 h-4" />
              Keluar Platform
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBkpsdmProfile;
