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
  getRoleAwareDisplayName,
} from '../utils/auth';
import { useAdminKomunitasTheme } from '../Admin-Komunitas/utils/adminKomunitasTheme';

const AdminKomunitasProfile = ({ currentUser, communityName, onNavigate }) => {
  const { isDark } = useAdminKomunitasTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [user, setUser] = useState(() => currentUser || getUser() || {});

  useEffect(() => {
    if (currentUser) {
      setUser(currentUser);
    } else {
      const u = getUser();
      if (u) setUser(u);
    }
  }, [currentUser]);

  const userRoles = getUserRoles();
  const hasMultipleRoles = canSwitchRole();
  const currentActiveRole = getActiveRole() || user?.active_role || user?.peran || 'admin_komunitas';
  const displayName = getRoleAwareDisplayName(currentActiveRole, user?.nama_lengkap);

  const roleLabels = {
    root: { label: 'Admin System (Root)', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    admin_bkpsdm: { label: 'Admin BKPSDM', badge: 'bg-red-50 text-[#B91C1C] border-red-200' },
    admin_komunitas: { label: 'Admin Komunitas', badge: 'bg-[#EFF6FF] text-[#1D4ED8] border-blue-200' },
    peserta: { label: 'Peserta Pembelajaran', badge: 'bg-[#DCFCE7] text-[#15803D] border-emerald-200' }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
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
      await api.post('/switch-role', { target_role: targetRole }).catch(() => { });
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

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={`w-full flex items-center justify-between gap-2 p-2 rounded-[12px] ios-glass transition-all text-left group cursor-pointer min-h-[44px] ${
          isDark ? 'hover:bg-white/[0.08]' : 'hover:bg-white/50'
        }`}
        title="Klik untuk melihat menu profil & beralih peran"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-full border flex items-center justify-center overflow-hidden shrink-0 ${
              isDark
                ? 'bg-teal-500/20 border-teal-400/50'
                : 'bg-[#EFF6FF] border-blue-200'
            }`}
          >
            <img
              src={user?.foto_profil_url || user?.avatar || userImg}
              alt={displayName}
              width={36}
              height={36}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = userImg;
              }}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h2
              className={`font-semibold text-[13px] truncate transition-colors ${
                isDark
                  ? 'text-white group-hover:text-teal-300'
                  : 'text-[#1E293B] group-hover:text-[#1D4ED8]'
              }`}
              title={displayName}
            >
              {displayName}
            </h2>
            <p
              className={`text-[11px] truncate ${isDark ? 'text-slate-300' : 'text-[#475569]'}`}
              title={user?.unit_kerja || user?.jabatan || (communityName || 'Unit Kerja Belum Diatur')}
            >
              {user?.unit_kerja || user?.jabatan || (communityName || 'Unit Kerja Belum Diatur')}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            isDark
              ? (isOpen ? 'rotate-180 text-teal-400' : 'text-slate-400 group-hover:text-slate-200')
              : (isOpen ? 'rotate-180 text-[#1D4ED8]' : 'text-[#475569] group-hover:text-[#1E293B]')
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className={`absolute left-0 right-0 top-full mt-2 w-64 rounded-[20px] border py-2 z-[70] ${
            isDark
              ? 'backdrop-blur-2xl bg-[#0f141d]/95 shadow-2xl border-white/15'
              : 'bg-white shadow-[0_20px_45px_rgba(15,23,42,0.12)] border-[#E2E8F0]'
          }`}
        >
          <div className={`px-4 py-3 border-b ${isDark ? 'border-white/[0.08]' : 'border-[#F1F5F9]'}`}>
            <p className={`text-sm font-semibold truncate ${isDark ? 'text-white' : 'text-[#1E293B]'}`} title={displayName}>
              {displayName}
            </p>
            <p className={`text-xs font-mono mt-0.5 ${isDark ? 'text-slate-400' : 'text-[#475569]'}`}>
              NIP: {user?.nip || '-'}
            </p>
          </div>

          {hasMultipleRoles ? (
            <div className={`px-3 py-2 border-b ${isDark ? 'border-white/[0.08] bg-white/[0.02]' : 'border-[#F1F5F9] bg-[#F8FAFC]'}`}>
              <div className={`flex items-center gap-1.5 text-xs font-semibold mb-1.5 px-1 ${isDark ? 'text-teal-300' : 'text-[#1D4ED8]'}`}>
                <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Beralih Peran:</span>
              </div>
              <div className="space-y-1">
                {userRoles.map((role) => {
                  const isActive = role === currentActiveRole;
                  return (
                    <button
                      key={role}
                      type="button"
                      role="menuitem"
                      onClick={() => handleRoleSwitch(role)}
                      className={`w-full text-left px-2.5 py-2 rounded-[10px] text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer min-h-[36px] ${
                        isActive
                          ? isDark
                            ? 'bg-teal-600 text-white'
                            : 'bg-[#1D4ED8] text-white'
                          : isDark
                            ? 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                            : 'text-[#475569] hover:bg-white hover:text-[#1E293B]'
                      }`}
                    >
                      <span>{roleLabels[role]?.label || role}</span>
                      {isActive && <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className={`px-4 py-2 text-[11px] border-b ${isDark ? 'text-slate-400 border-white/[0.08]' : 'text-[#475569] border-[#F1F5F9]'}`}>
              Peran tunggal (Ditetapkan oleh Admin BKPSDM)
            </div>
          )}

          <div className="pt-1 px-2">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                if (typeof onNavigate === 'function') {
                  onNavigate('logout');
                  return;
                }
                logout(() => {
                  window.location.href = '/';
                });
              }}
              className={`w-full px-3 py-2 rounded-[10px] text-left text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer min-h-[40px] ${
                isDark
                  ? 'text-rose-400 hover:bg-rose-500/10'
                  : 'text-[#B91C1C] hover:bg-[#FEE2E2]/70'
              }`}
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar Platform</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminKomunitasProfile;
