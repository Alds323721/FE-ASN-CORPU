import React, { useState, useRef, useEffect, useId } from 'react';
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
import '../Admin-BKPSDM/admin-bkpsdm-light.css';

const AdminBkpsdmProfile = ({ currentUser, onNavigate, variant = 'sidebar', theme = 'default' }) => {
  const { isLight: isBkpsdmLight } = useAdminBkpsdmTheme();
  const isAdminSystem = theme === 'admin-system';
  const isLight = isAdminSystem || isBkpsdmLight;

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();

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
    root: { label: 'Admin System (Root)', badge: 'bg-teal-50 text-teal-800 border-teal-200' },
    admin_bkpsdm: { label: 'Admin BKPSDM', badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
    admin_komunitas: { label: 'Admin Komunitas', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    peserta: { label: 'Peserta Pembelajaran', badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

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

  const avatarRingClass = isAdminSystem
    ? 'bg-teal-50 border-teal-200'
    : isLight
      ? (isRootRole ? 'bg-indigo-50 border-indigo-300' : 'bg-[#EFF6FF] border-[#93C5FD]')
      : (isRootRole ? 'bg-indigo-500/20 border-indigo-400' : 'bg-teal-500/20 border-teal-400');

  const displayNameClass = isAdminSystem
    ? 'text-slate-900 group-hover:text-teal-800'
    : isLight
      ? 'text-[#1E293B] group-hover:text-[#1D4ED8]'
      : 'text-white group-hover:text-teal-300';

  const roleSubtitleClass = isAdminSystem
    ? 'text-teal-700'
    : isLight
      ? (isRootRole ? 'text-indigo-700' : 'text-[#1D4ED8]')
      : (isRootRole ? 'text-indigo-300' : 'text-teal-400');

  const chevronClass = isAdminSystem
    ? (isOpen ? 'rotate-180 text-teal-700' : 'text-slate-600 group-hover:text-slate-900')
    : isLight
      ? (isOpen ? 'rotate-180 text-[#1D4ED8]' : 'text-[#475569] group-hover:text-[#1E293B]')
      : (isOpen ? 'rotate-180 text-teal-400' : 'text-slate-400 group-hover:text-slate-200');

  const renderDropdownPanel = (positionClass) => (
    <div
      id={menuId}
      className={`absolute ${positionClass} top-full mt-2 w-64 max-w-[calc(100dvw-1.5rem)] rounded-2xl border py-2 z-[70] animate-in fade-in slide-in-from-top-2 duration-150 ${
        isAdminSystem
          ? 'bg-white shadow-xl border-slate-200'
          : isLight
            ? 'backdrop-blur-2xl bg-white/95 shadow-xl border-slate-200/90'
            : 'backdrop-blur-2xl bg-[#0f141d]/95 shadow-2xl border-white/15'
      }`}
    >
      <div
        className={`px-4 py-3 border-b ${
          isAdminSystem
            ? 'border-slate-100'
            : isLight
              ? 'border-slate-200/80'
              : 'border-white/[0.08]'
        }`}
      >
        <p
          className={`text-sm font-bold truncate ${
            isAdminSystem ? 'text-slate-900' : isLight ? 'text-[#1E293B]' : 'text-white'
          }`}
        >
          {displayName}
        </p>
        <p
          className={`text-xs font-mono mt-0.5 ${
            isAdminSystem ? 'text-slate-600' : isLight ? 'text-[#475569]' : 'text-slate-400'
          }`}
        >
          {user?.nip ? `NIP: ${user.nip}` : getRoleLabel(currentActiveRole)}
        </p>
      </div>

      {hasMultipleRoles ? (
        <div
          className={`px-3 py-2.5 border-b ${
            isAdminSystem
              ? 'border-slate-100 bg-slate-50/70'
              : isLight
                ? 'border-slate-200/80 bg-slate-50/70'
                : 'border-white/[0.08] bg-white/[0.02]'
          }`}
        >
          <div
            className={`flex items-center gap-1.5 text-xs font-bold mb-1.5 px-1 ${
              isAdminSystem ? 'text-teal-800' : isLight ? 'text-[#1D4ED8]' : 'text-teal-300'
            }`}
          >
            <ArrowLeftRight
              aria-hidden="true"
              className={`w-3.5 h-3.5 ${
                isAdminSystem ? 'text-teal-700' : isLight ? 'text-[#1D4ED8]' : 'text-teal-400'
              }`}
            />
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
                  className={`w-full min-h-10 text-left px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isAdminSystem
                      ? isActive
                        ? 'bg-teal-700 text-white shadow-xs focus-visible:outline-teal-700'
                        : 'text-slate-700 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-teal-700'
                      : isActive
                        ? isLight
                          ? (role === 'root' ? 'bg-indigo-600 text-white shadow-sm focus-visible:outline-indigo-600' : 'bg-[#1D4ED8] text-white shadow-sm focus-visible:outline-[#1D4ED8]')
                          : (role === 'root' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 focus-visible:outline-indigo-400' : 'bg-teal-600 text-white shadow-md shadow-teal-600/30 focus-visible:outline-teal-400')
                        : isLight
                          ? 'text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1E293B] focus-visible:outline-[#1D4ED8]'
                          : 'text-slate-300 hover:bg-white/[0.06] hover:text-white focus-visible:outline-teal-400'
                  }`}
                >
                  <span>{roleLabels[role]?.label || role}</span>
                  {isActive && <Check aria-hidden="true" className="w-3.5 h-3.5 text-white shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div
          className={`px-4 py-2 text-[11px] italic border-b ${
            isAdminSystem
              ? 'text-slate-600 border-slate-100'
              : isLight
                ? 'text-[#475569] border-slate-200/80'
                : 'text-slate-400 border-white/[0.08]'
          }`}
        >
          Peran tunggal (Ditetapkan oleh Sistem)
        </div>
      )}

      <div className="pt-1">
        <button
          type="button"
          onClick={handleLogout}
          className={`w-full min-h-10 px-4 py-2 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${
            isAdminSystem
              ? 'text-rose-700 hover:bg-rose-50 focus-visible:outline-rose-700'
              : isLight
                ? 'text-[#B91C1C] hover:bg-[#FEE2E2]/70 focus-visible:outline-[#B91C1C]'
                : 'text-rose-400 hover:bg-rose-500/10 focus-visible:outline-rose-400'
          }`}
        >
          <LogOut aria-hidden="true" className="w-4 h-4 shrink-0" />
          <span>Keluar Platform</span>
        </button>
      </div>
    </div>
  );

  if (variant === 'header') {
    return (
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div
          className={`p-0.5 rounded-full border flex items-center justify-center ${
            isAdminSystem
              ? 'bg-white border-slate-200 shadow-2xs'
              : isLight
                ? 'backdrop-blur-[12px] bg-white/80 border-slate-200/90 shadow-xs'
                : 'backdrop-blur-[16px] bg-slate-900/65 border-white/[0.08] shadow-sm'
          }`}
        >
          <NotificationBell onNavigate={onNavigate} isDark={!isLight} />
        </div>
        <div className="relative" ref={dropdownRef}>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls={isOpen ? menuId : undefined}
            className={`min-h-11 flex items-center gap-2.5 p-1.5 pr-3 rounded-full transition-all border group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isAdminSystem
                ? 'bg-white hover:bg-slate-50 border-slate-200 shadow-2xs focus-visible:outline-teal-700'
                : isLight
                  ? 'backdrop-blur-[12px] bg-white/80 hover:bg-white border-slate-200/90 shadow-xs focus-visible:outline-[#1D4ED8]'
                  : 'backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/80 border-white/[0.08] focus-visible:outline-teal-400'
            }`}
            title="Klik untuk melihat menu profil & beralih peran"
          >
            <div
              className={`w-8 h-8 rounded-full border flex items-center justify-center overflow-hidden shrink-0 transition-colors shadow-2xs ${avatarRingClass}`}
            >
              <img
                src={avatarUrl}
                alt={`Foto profil ${displayName}`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = userImg;
                }}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden sm:flex flex-col items-start leading-tight text-left">
              <span className={`text-xs font-bold truncate max-w-[130px] transition-colors ${displayNameClass}`}>
                {displayName}
              </span>
              <span className={`text-[11px] font-semibold ${roleSubtitleClass}`}>
                {roleSubtitle}
              </span>
            </div>
            <ChevronDown
              aria-hidden="true"
              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${chevronClass}`}
            />
          </button>

          {isOpen && renderDropdownPanel('right-0')}
        </div>
      </div>
    );
  }

  // Default: variant === 'sidebar'
  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        className={`w-full min-h-11 flex items-center justify-between gap-2 p-2 -m-1 rounded-xl border border-transparent transition-all text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
          isAdminSystem
            ? 'hover:bg-slate-50 hover:border-slate-200 focus-visible:outline-teal-700'
            : isLight
              ? 'hover:bg-white/80 hover:border-slate-200/80 focus-visible:outline-[#1D4ED8]'
              : 'hover:bg-white/[0.06] hover:border-white/10 focus-visible:outline-teal-400'
        }`}
        title="Klik untuk melihat menu profil & beralih peran"
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div
            className={`w-9 h-9 rounded-full border flex items-center justify-center overflow-hidden shrink-0 transition-colors shadow-2xs ${avatarRingClass}`}
          >
            <img
              src={avatarUrl}
              alt={`Foto profil ${displayName}`}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = userImg;
              }}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="overflow-hidden">
            <h2 className={`font-bold text-xs sm:text-sm truncate w-32 transition-colors ${displayNameClass}`}>
              {displayName}
            </h2>
            <p className={`text-[11px] font-semibold truncate w-32 ${roleSubtitleClass}`}>
              {roleSubtitle}
            </p>
          </div>
        </div>
        <ChevronDown
          aria-hidden="true"
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${chevronClass}`}
        />
      </button>

      {isOpen && renderDropdownPanel('left-0 right-0')}
    </div>
  );
};

export default AdminBkpsdmProfile;
