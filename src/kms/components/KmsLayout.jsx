import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import asnCorpuLogo from '../../assets/ASN-CORPU.png';
import pemkabLogo from '../../assets/logo-removebg-preview 1.png';
import lanRiLogo from '../../assets/logo-lan-ri.webp';
import { getRoleAwareDisplayName, getRoleLabel } from '../../utils/auth';
import NotificationBell from '../../components/NotificationBell';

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

  useEffect(() => {
    if (!mobileMenuOpen && !accountMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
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
                <img src={asnCorpuLogo} alt="ASN CORPU" className="h-8 w-auto object-contain" />
                <img src={pemkabLogo} alt="Pemkab Buleleng" className="h-8 w-auto object-contain" />
                <img src={lanRiLogo} alt="LAN RI" className="h-7 w-auto object-contain" />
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
            {auth.authenticated && <NotificationBell onNavigate={onNavigate} />}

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
              <div className="hidden md:flex items-center gap-2 pl-2 border-l border-[#E5E7EB]">
                <div className="relative" ref={accountMenuRef}>
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                    aria-expanded={accountMenuOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-[#F4F7FB] text-left hover:border-[#1D315F] transition-colors"
                    title="Menu Akun dan Ganti Peran"
                  >
                    {auth.isAdminBkpsdm ? (
                      <ShieldCheck className="w-4 h-4 text-[#006A63] shrink-0" aria-hidden="true" />
                    ) : (
                      <UserCheck className="w-4 h-4 text-[#1D315F] shrink-0" aria-hidden="true" />
                    )}
                    <span className="flex flex-col leading-tight max-w-[140px]">
                      <span className="text-xs font-bold text-[#1D315F] truncate">{displayName}</span>
                      <span className="text-[11px] text-[#4B5563] truncate">{getRoleLabel(auth.activeRole)}</span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#4B5563] shrink-0 transition-transform ${accountMenuOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {accountMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Akun dan ganti peran KMS"
                      className="absolute right-0 mt-2 w-72 rounded-xl border border-[#E5E7EB] bg-white shadow-lg py-2 z-50"
                    >
                      <div className="px-4 py-2.5 border-b border-[#E5E7EB]">
                        <p className="text-xs font-bold text-[#1D315F] truncate">{displayName}</p>
                        <p className="text-[11px] text-[#4B5563] truncate">
                          {auth.user?.unit_kerja || getRoleLabel(auth.activeRole)}
                        </p>
                      </div>

                      {Array.isArray(auth.roles) && auth.roles.length > 1 && typeof onSwitchRole === 'function' && (
                        <div className="px-2 py-2 border-b border-[#E5E7EB] space-y-1">
                          <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4B5563] inline-flex items-center gap-1.5">
                            <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Ganti Peran Aktif</span>
                          </p>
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
                                className={`w-full flex items-center justify-between gap-2 min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                                  isCurrent
                                    ? 'bg-[#F4F7FB] text-[#1D315F]'
                                    : 'text-[#4B5563] hover:bg-[#F4F7FB] hover:text-[#1D315F]'
                                } disabled:opacity-60`}
                              >
                                <span className="truncate">{getRoleLabel(role)}</span>
                                {isCurrent && <Check className="w-3.5 h-3.5 text-[#006A63] shrink-0" aria-hidden="true" />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="px-2 pt-2 space-y-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onNavigate('dashboard');
                          }}
                          className="w-full flex items-center gap-2 min-h-[40px] px-2.5 rounded-lg text-xs font-semibold text-[#1D315F] hover:bg-[#F4F7FB]"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Buka Dashboard LMS</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onLogout();
                          }}
                          className="w-full flex items-center gap-2 min-h-[40px] px-2.5 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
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

      <footer className="border-t border-[#E5E7EB] bg-[#F4F7FB] mt-14">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#4B5563]">
          <div>
            <p className="font-bold text-[#1D315F]">Knowledge Management System (KMS) ASN CORPU</p>
            <p className="text-xs mt-1">BKPSDM Kabupaten Buleleng. Terintegrasi dengan ekosistem pembelajaran LMS ASN CORPU.</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <a href="/kms" onClick={(e) => handleLinkClick(e, '/kms')} className="hover:text-[#1D315F]">
              Beranda KMS
            </a>
            <a href="/kms/repository" onClick={(e) => handleLinkClick(e, '/kms/repository')} className="hover:text-[#1D315F]">
              Repository
            </a>
            <a href="/kms/guidelines" onClick={(e) => handleLinkClick(e, '/kms/guidelines')} className="hover:text-[#1D315F]">
              Panduan Konten
            </a>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('portal');
              }}
              className="hover:text-[#1D315F]"
            >
              Portal Utama
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
