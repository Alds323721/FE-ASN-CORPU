import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, ArrowLeftRight, Check, Shield, ChevronDown } from 'lucide-react';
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

const AdminKomunitasProfile = ({ currentUser, communityName, onNavigate }) => {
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

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Tombol Profil Interaktif */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-2 p-2 -m-2 rounded-2xl hover:bg-white/[0.06] border border-transparent hover:border-white/10 transition-all text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 group cursor-pointer"
        title="Klik untuk melihat menu profil & beralih peran"
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-full bg-teal-500/15 border border-teal-500/30 flex items-center justify-center overflow-hidden shrink-0 group-hover:border-teal-400 transition-colors shadow-sm">
            <img
              src={user?.foto_profil_url || user?.avatar || userImg}
              alt="Admin"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = userImg;
              }}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="overflow-hidden">
            <h2 className="font-bold text-white text-sm truncate max-w-[140px] group-hover:text-teal-300 transition-colors" title={displayName}>
              {displayName}
            </h2>
            <p className="text-xs text-slate-400 truncate max-w-[140px]" title={user?.unit_kerja || user?.jabatan || (communityName || 'Unit Kerja Belum Diatur')}>
              {user?.unit_kerja || user?.jabatan || (communityName || 'Unit Kerja Belum Diatur')}
            </p>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-teal-400' : 'group-hover:text-slate-200'}`} />
      </button>

      {/* Dropdown Menu Glassmorphism */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-3 w-64 backdrop-blur-2xl bg-[#0f141d]/95 rounded-2xl shadow-2xl border border-white/15 py-2 z-[70] animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header Identitas */}
          <div className="px-4 py-3 border-b border-white/[0.08]">
            <p className="text-sm font-bold text-white truncate" title={displayName}>
              {displayName}
            </p>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              NIP: {user?.nip || '-'}
            </p>
            <div className="mt-2.5 flex flex-col gap-1.5">
              <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border w-fit ${roleLabels[currentActiveRole]?.badge || 'bg-white/10 text-slate-300 border-white/10'}`}>
                <Shield className="w-3 h-3" />
                Peran: {roleLabels[currentActiveRole]?.label || getRoleLabel(currentActiveRole)}
              </span>
              {user?.unit_kerja && (
                <span className="text-[11px] text-slate-300 truncate flex items-center gap-1 font-medium" title={user.unit_kerja}>
                  🏢 {user.unit_kerja}
                </span>
              )}
              {communityName && (
                <span className="text-[11px] text-slate-400 truncate flex items-center gap-1" title={communityName}>
                  👥 {communityName}
                </span>
              )}
            </div>
          </div>

          {/* OPSI BERALIH PERAN */}
          {hasMultipleRoles ? (
            <div className="px-3 py-2 border-b border-white/[0.08] bg-white/[0.02]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-teal-300 mb-1.5 px-1">
                <ArrowLeftRight className="w-3.5 h-3.5 text-teal-400" />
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
                          ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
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
            <div className="px-4 py-2 text-[11px] text-slate-500 italic border-b border-white/[0.08]">
              Peran tunggal (Ditetapkan oleh Admin BKPSDM)
            </div>
          )}

          {/* Menu Logout */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                logout(() => {
                  if (typeof onNavigate === 'function') onNavigate('landing');
                  else window.location.href = '/';
                });
              }}
              className="w-full px-4 py-2 text-left text-xs font-semibold text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 transition-colors cursor-pointer"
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

export default AdminKomunitasProfile;
