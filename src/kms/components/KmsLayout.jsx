import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  X,
} from 'lucide-react';
import asnCorpuLogo from '../../assets/ASN-CORPU.png';
import pemkabLogo from '../../assets/logo-removebg-preview 1.png';
import lanRiLogo from '../../assets/logo-lan-ri.webp';
import userImg from '../../assets/user.png';
import { getRoleAwareDisplayName, getRoleLabel } from '../../utils/auth';
import NotificationBell from '../../components/NotificationBell';
import KmsFooter from './KmsFooter';

export default function KmsLayout({
  currentSubPath,
  auth,
  onNavigate,
  onOpenLogin,
  onSwitchRole,
  onLogout,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);
  const accountTriggerRef = useRef(null);
  const accountMenuPanelRef = useRef(null);
  const focusFirstOnOpenRef = useRef(false);
  const accountMenuId = useId();
  const accountTriggerId = useId();

  useEffect(() => {
    if (!mobileMenuOpen && !accountMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        const wasAccountOpen = accountMenuOpen;
        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
        if (wasAccountOpen) {
          accountTriggerRef.current?.focus();
        }
      }
    };
    const handleClickOutside = (e) => {
      if (accountMenuOpen && accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileMenuOpen, accountMenuOpen]);

  useEffect(() => {
    if (!accountMenuOpen || !focusFirstOnOpenRef.current) return;
    focusFirstOnOpenRef.current = false;
    const panel = accountMenuPanelRef.current;
    if (!panel) return;
    const firstItem = panel.querySelector(
      'button[role="menuitem"]:not(:disabled), button[role="menuitemradio"]:not(:disabled)'
    );
    firstItem?.focus();
  }, [accountMenuOpen]);

  const handleAccountTriggerKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusFirstOnOpenRef.current = true;
      setAccountMenuOpen(true);
    }
  };

  const handleAccountMenuKeyDown = (e) => {
    if (e.key === 'Tab') {
      setAccountMenuOpen(false);
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const panel = accountMenuPanelRef.current;
    if (!panel) return;
    const items = Array.from(
      panel.querySelectorAll(
        'button[role="menuitem"]:not(:disabled), button[role="menuitemradio"]:not(:disabled)'
      )
    );
    if (items.length === 0) return;

    e.preventDefault();
    const currentIdx = items.indexOf(document.activeElement);
    let nextIdx = 0;
    if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;
    else if (e.key === 'ArrowDown') nextIdx = currentIdx < 0 ? 0 : (currentIdx + 1) % items.length;
    else if (e.key === 'ArrowUp') nextIdx = currentIdx <= 0 ? items.length - 1 : currentIdx - 1;
    items[nextIdx]?.focus();
  };

  const handleLinkClick = (e, targetPath) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(targetPath);
  };

  const navItems = [
    { label: 'Beranda', path: '/kms', active: currentSubPath === '/kms' },
    { label: 'Repository', path: '/kms/repository', active: currentSubPath.startsWith('/kms/repository') || currentSubPath.startsWith('/kms/knowledge') },
    { label: 'Panduan Konten', path: '/kms/guidelines', active: currentSubPath.startsWith('/kms/guidelines') },
  ];

  if (auth.authenticated) {
    if (auth.canContribute) {
      navItems.push({
        label: 'Kontribusi Saya',
        path: '/kms/my-contributions',
        active: currentSubPath.startsWith('/kms/my-contributions') || currentSubPath.startsWith('/kms/contribute') || currentSubPath.startsWith('/kms/contributions'),
      });
    }
    if (auth.isReviewer) {
      navItems.push({
        label: 'Penugasan Review',
        path: '/kms/review',
        active: currentSubPath.startsWith('/kms/review'),
      });
    }
    if (auth.isAdminBkpsdm) {
      navItems.push({
        label: 'Kelola KMS',
        path: '/kms/admin',
        active: currentSubPath.startsWith('/kms/admin'),
      });
    }
  }

  const displayName = auth.user
    ? getRoleAwareDisplayName(auth.activeRole, auth.user.nama_lengkap)
    : '';
  const avatarUrl = auth.user?.foto_profil_url || auth.user?.avatar || userImg;

  return (
    <div className="kms-shell min-h-screen flex flex-col bg-white text-[#111827]">
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white">
        <div className="w-full px-3 sm:px-4 lg:px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('portal');
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] pl-1.5 pr-2.5 rounded-lg text-xs font-semibold text-[#4B5563] hover:text-[#1D315F] hover:bg-[#F4F7FB] transition-colors shrink-0"
              title="Kembali ke Portal Buleleng ASN CORPU"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Portal</span>
            </a>

            <span className="h-5 w-px bg-[#E5E7EB] hidden sm:inline-block" aria-hidden="true" />

            <a
              href="/kms"
              onClick={(e) => handleLinkClick(e, '/kms')}
              className="inline-flex items-center gap-2 min-h-[44px] text-[#1D315F] font-bold tracking-tight whitespace-nowrap shrink-0"
            >
              <span className="inline-flex items-center gap-1.5 shrink-0">
                <img src={lanRiLogo} alt="Logo LAN RI" width={28} height={28} className="h-7 w-auto object-contain" />
                <img src={pemkabLogo} alt="Logo Pemkab Buleleng" width={32} height={32} className="h-8 w-auto object-contain" />
                <img src={asnCorpuLogo} alt="Logo Buleleng ASN Corpu" width={32} height={32} className="h-8 w-auto object-contain" />
              </span>
              <span className="hidden sm:flex flex-col leading-none">
                <span className="text-sm sm:text-base font-extrabold text-[#1D315F]">KMS ASN CORPU</span>
                <span className="text-[11px] font-medium text-[#4B5563]">Repository Pengetahuan</span>
              </span>
            </a>
          </div>

          <nav aria-label="Navigasi KMS" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={item.active ? 'page' : undefined}
                className={`inline-flex items-center min-h-[44px] px-3.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                  item.active
                    ? 'bg-[#F4F7FB] text-[#1D315F] underline decoration-2 decoration-[#1D315F] underline-offset-4'
                    : 'text-[#4B5563] hover:text-[#1D315F] hover:bg-[#F4F7FB]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {auth.authenticated && <NotificationBell onNavigate={onNavigate} theme="kms" />}

            {(!auth.authenticated || auth.canContribute) && (
              <button
                type="button"
                onClick={() => {
                  if (auth.authenticated) {
                    onNavigate('/kms/contribute');
                  } else {
                    onOpenLogin('/kms/contribute');
                  }
                }}
                className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[#1D315F] text-white text-sm font-semibold whitespace-nowrap hover:bg-[#152549] transition-colors"
              >
                <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kontribusi Pengetahuan</span>
              </button>
            )}

            {auth.authenticated && (
              <div className="flex items-center pl-1 sm:pl-2 sm:border-l border-[#E5E7EB]">
                <div className="relative" ref={accountMenuRef}>
                  <button
                    ref={accountTriggerRef}
                    id={accountTriggerId}
                    type="button"
                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                    onKeyDown={handleAccountTriggerKeyDown}
                    aria-expanded={accountMenuOpen}
                    aria-haspopup="menu"
                    aria-controls={accountMenuOpen ? accountMenuId : undefined}
                    aria-label={`Menu profil ${displayName}`}
                    title={`${displayName} (${getRoleLabel(auth.activeRole)})`}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full transition-colors"
                  >
                    <span
                      className={`w-9 h-9 rounded-full bg-[#F4F7FB] border-2 overflow-hidden flex items-center justify-center transition-colors ${
                        accountMenuOpen
                          ? 'border-[#1D315F] ring-2 ring-[#0369A1]/25'
                          : 'border-[#CBD5E1] hover:border-[#1D315F]'
                      }`}
                    >
                      <img
                        src={avatarUrl}
                        alt=""
                        aria-hidden="true"
                        width={36}
                        height={36}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = userImg;
                        }}
                        className="w-full h-full object-cover"
                      />
                    </span>
                  </button>

                  {accountMenuOpen && (
                    <div
                      ref={accountMenuPanelRef}
                      id={accountMenuId}
                      role="menu"
                      aria-labelledby={accountTriggerId}
                      onKeyDown={handleAccountMenuKeyDown}
                      className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-[#E5E7EB] bg-white shadow-xl py-2 z-50"
                    >
                      <div className="px-4 py-3">
                        <p className="text-sm font-bold text-[#1D315F] truncate">{displayName}</p>
                        <p className="kms-mono text-xs text-[#4B5563] mt-0.5 truncate">
                          NIP: {auth.user?.nip || '-'}
                        </p>
                        {auth.user?.unit_kerja && (
                          <p className="text-xs text-[#4B5563] mt-0.5 truncate">
                            {auth.user.unit_kerja}
                          </p>
                        )}
                      </div>

                      <hr aria-hidden="true" className="border-[#E5E7EB]" />

                      {Array.isArray(auth.roles) && auth.roles.length > 1 && typeof onSwitchRole === 'function' && (
                        <>
                          <div className="px-3 py-2.5 bg-[#F8FAFC] space-y-1.5">
                            <p className="px-1 text-xs font-bold text-[#1D315F] inline-flex items-center gap-1.5">
                              <ArrowLeftRight className="w-3.5 h-3.5 text-[#0369A1]" aria-hidden="true" />
                              <span>Beralih Peran</span>
                            </p>
                            <div role="group" aria-label="Pilih peran aktif" className="space-y-1">
                              {auth.roles.map((role) => {
                                const isCurrent = role === auth.activeRole;
                                return (
                                  <button
                                    key={role}
                                    type="button"
                                    role="menuitemradio"
                                    aria-checked={isCurrent}
                                    disabled={Boolean(auth.switchingRole)}
                                    onClick={async () => {
                                      if (!isCurrent) {
                                        await onSwitchRole(role);
                                      }
                                      setAccountMenuOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-between gap-2 min-h-[38px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                                      isCurrent
                                        ? 'bg-[#1D315F] text-white'
                                        : 'text-[#1D315F] hover:bg-[#F0F9FF] hover:text-[#0369A1]'
                                    } disabled:opacity-60`}
                                  >
                                    <span className="truncate">{getRoleLabel(role)}</span>
                                    {isCurrent && <Check className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          <hr aria-hidden="true" className="border-[#E5E7EB]" />
                        </>
                      )}

                      <div className="px-2 pt-1.5 space-y-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onNavigate('dashboard');
                          }}
                          className="w-full flex items-center gap-2.5 min-h-[42px] px-2.5 rounded-lg text-sm font-semibold text-[#1D315F] hover:bg-[#F4F7FB] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#0369A1] shrink-0" aria-hidden="true" />
                          <span>Buka Dashboard LMS</span>
                        </button>

                        <hr aria-hidden="true" className="my-1 border-[#E5E7EB]" />

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onLogout();
                          }}
                          className="w-full flex items-center gap-2.5 min-h-[42px] px-2.5 rounded-lg text-sm font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                        >
                          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Keluar</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border border-[#E5E7EB] text-[#1D315F]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`block w-full px-3 py-3 rounded-lg text-sm font-semibold ${item.active ? 'bg-[#F4F7FB] text-[#1D315F]' : 'text-[#4B5563]'
                  }`}
              >
                {item.label}
              </a>
            ))}
            {(!auth.authenticated || auth.canContribute) && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (auth.authenticated) {
                    onNavigate('/kms/contribute');
                  } else {
                    onOpenLogin('/kms/contribute');
                  }
                }}
                className="w-full flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] hover:bg-[#152549] text-white text-sm font-semibold transition-colors"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>Kontribusi Pengetahuan</span>
              </button>
            )}
            {auth.authenticated && (
              <div className="pt-3 border-t border-[#E5E7EB] space-y-3">
                {Array.isArray(auth.roles) && auth.roles.length > 1 && typeof onSwitchRole === 'function' && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                      Ganti Peran Aktif
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {auth.roles.map((role) => {
                        const isCurrent = role === auth.activeRole;
                        return (
                          <button
                            key={role}
                            type="button"
                            disabled={Boolean(auth.switchingRole)}
                            onClick={async () => {
                              if (!isCurrent) {
                                await onSwitchRole(role);
                              }
                              setMobileMenuOpen(false);
                            }}
                            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border text-xs font-semibold ${
                              isCurrent
                                ? 'bg-[#1D315F] text-white border-[#1D315F]'
                                : 'bg-white text-[#1D315F] border-[#E5E7EB]'
                            }`}
                          >
                            <span>{getRoleLabel(role)}</span>
                            {isCurrent && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="text-xs font-semibold text-[#1D315F] underline min-h-[44px]"
                  >
                    Ke Dashboard LMS ({displayName})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogout();
                    }}
                    className="text-xs font-semibold text-red-700 min-h-[44px] px-2"
                  >
                    Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        {children}
      </main>

      <KmsFooter auth={auth} currentSubPath={currentSubPath} onNavigate={onNavigate} />
    </div>
  );
}
