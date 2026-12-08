import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  X,
  ArrowLeft,
} from 'lucide-react';
import { getRoleAwareDisplayName, getRoleLabel } from '../../utils/auth';
import NotificationBell from '../../components/NotificationBell';

export default function KmsLayout({
  currentSubPath,
  auth,
  onNavigate,
  onOpenLogin,
  onLogout,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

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
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('portal');
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 rounded-lg text-xs font-semibold text-[#4B5563] hover:text-[#1D315F] hover:bg-[#F4F7FB] transition-colors shrink-0"
              title="Kembali ke Portal Buleleng ASN CORPU"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Portal</span>
            </a>

            <span className="h-5 w-px bg-[#E5E7EB] hidden sm:inline-block" aria-hidden="true" />

            <a
              href="/kms"
              onClick={(e) => handleLinkClick(e, '/kms')}
              className="inline-flex items-center gap-2.5 min-h-[44px] text-[#1D315F] font-bold tracking-tight whitespace-nowrap shrink-0"
            >
              <span className="w-9 h-9 rounded-lg bg-[#1D315F] text-white flex items-center justify-center shrink-0">
                <BookMarked className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-sm sm:text-base font-extrabold text-[#1D315F]">KMS ASN CORPU</span>
                <span className="text-[11px] font-medium text-[#4B5563]">Repository Pengetahuan</span>
              </span>
            </a>
          </div>

          <div className="flex items-center gap-3 shrink-0">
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
                className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold whitespace-nowrap hover:bg-[#00554F] transition-colors"
              >
                <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kontribusi Pengetahuan</span>
              </button>
            )}

            {auth.authenticated ? (
              <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] bg-[#F4F7FB] text-left hover:border-[#1D315F] transition-colors"
                  title="Buka Dashboard LMS"
                >
                  {auth.isAdminBkpsdm ? (
                    <ShieldCheck className="w-4 h-4 text-[#006A63] shrink-0" aria-hidden="true" />
                  ) : (
                    <UserCheck className="w-4 h-4 text-[#1D315F] shrink-0" aria-hidden="true" />
                  )}
                  <span className="flex flex-col leading-tight max-w-[160px]">
                    <span className="text-xs font-bold text-[#1D315F] truncate">{displayName}</span>
                    <span className="text-[11px] text-[#4B5563] truncate">{getRoleLabel(auth.activeRole)}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Keluar dari sesi"
                  title="Keluar"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:text-red-700 hover:border-red-300 transition-colors"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenLogin(currentSubPath)}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1D315F] text-white text-sm font-semibold hover:bg-[#152549] transition-colors"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Masuk LMS</span>
              </button>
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

        <div className="hidden lg:block border-t border-[#E5E7EB] bg-[#F4F7FB]/70">
          <nav aria-label="Navigasi KMS" className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2">
            {navItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={item.active ? 'page' : undefined}
                className={`inline-flex items-center min-h-[44px] px-3.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  item.active
                    ? 'border-[#5661F6] text-[#1D315F]'
                    : 'border-transparent text-[#4B5563] hover:text-[#1D315F] hover:border-[#D1D5DB]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`block w-full px-3 py-3 rounded-lg text-sm font-semibold ${
                  item.active ? 'bg-[#F4F7FB] text-[#1D315F]' : 'text-[#4B5563]'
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
                className="w-full flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#006A63] text-white text-sm font-semibold"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>Kontribusi Pengetahuan</span>
              </button>
            )}
            {auth.authenticated && (
              <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between">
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
