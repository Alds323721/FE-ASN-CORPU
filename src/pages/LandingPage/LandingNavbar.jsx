import React, { useEffect, useRef } from 'react';
import logoImg from '../../assets/logo-pemkab-buleleng.webp';
import asnCorpuLogo from '../../assets/ASN-CORPU-logo.webp';
import logoLanRi from '../../assets/logo-lan-ri-sm.webp';
import { LayoutDashboard, LogIn, LogOut } from 'lucide-react';
import {
  getActiveRole,
  getRoleAwareDisplayName,
  getRoleLabel,
  getUser,
  isAuthenticated,
  logout,
} from '../../utils/auth';

export default function LandingNavbar({ onLoginClick, onLogout }) {
  const progressBarRef = useRef(null);
  const authenticated = isAuthenticated();
  const user = authenticated ? getUser() : null;
  const activeRole = authenticated ? getActiveRole() : null;
  const displayName = user ? getRoleAwareDisplayName(activeRole, user?.nama_lengkap) : '';

  useEffect(() => {
    // Fallback scroll progress tracking for browsers without native animation-timeline: scroll()
    if (!window.CSS || !CSS.supports || !CSS.supports('animation-timeline', 'scroll()')) {
      const handleScroll = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollable > 0 && progressBarRef.current) {
          const ratio = Math.min(Math.max(window.scrollY / scrollable, 0), 1);
          progressBarRef.current.style.transform = `scaleX(${ratio})`;
        }
      };
      window.addEventListener('scroll', handleScroll, { passive: true });
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, []);

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs flex items-center justify-between px-4 sm:px-8 py-2.5 h-16 sm:h-18 transition-all animate-entrance-nav">
      {/* Brand Cluster: Logo LAN -> Logo PEMKAB BULELENG -> Logo Buleleng ASN CORPU */}
      <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
        <img
          src={logoLanRi}
          alt="Logo LAN RI"
          width={240}
          height={108}
          decoding="async"
          className="h-7 sm:h-8 w-auto object-contain shrink-0"
        />
        <img
          src={logoImg}
          alt="Logo Pemkab Buleleng"
          width={192}
          height={180}
          decoding="async"
          className="h-8 sm:h-9 w-auto object-contain shrink-0"
        />
        <img
          src={asnCorpuLogo}
          alt="Logo Buleleng ASN Corpu"
          width={192}
          height={192}
          decoding="async"
          className="h-8 sm:h-9 w-auto object-contain shrink-0"
        />
        <span className="hidden min-[520px]:inline font-extrabold text-base sm:text-xl text-[#1D315F] tracking-tight truncate">
          Buleleng ASN Corpu
        </span>
      </div>

      {/* Navigasi menu dihilangkan sesuai permintaan; hanya menyisakan tombol login masuk LMS jika dibutuhkan */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {authenticated ? (
          <>
            <div className="hidden md:flex flex-col text-right leading-tight pr-1">
              <span className="text-xs font-bold text-[#1D315F] truncate max-w-[160px]">{displayName}</span>
              <span className="text-[11px] text-[#4B5563] truncate">{getRoleLabel(activeRole)}</span>
            </div>
            {onLoginClick && (
              <button
                type="button"
                onClick={onLoginClick}
                className="inline-flex items-center gap-2 min-h-[44px] bg-[#006A63] hover:bg-[#00554F] text-white px-4 rounded-xl font-semibold text-xs sm:text-sm shadow-xs transition-all cursor-pointer"
                title="Buka Dasbor LMS"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                <span>Dasbor LMS</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (typeof onLogout === 'function') {
                  onLogout();
                } else {
                  logout();
                }
              }}
              aria-label="Keluar dari sesi"
              title="Keluar dari akun"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold text-[#4B5563] hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </>
        ) : (
          onLoginClick && (
            <button
              type="button"
              onClick={onLoginClick}
              className="group relative inline-flex items-center gap-2 bg-[#1D315F] hover:bg-[#152747] text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-sm shadow-xs hover:shadow-md hover:shadow-[#1D315F]/20 transition-all duration-200 active:scale-[0.98] cursor-pointer border border-[#1D315F]/20"
              title="Masuk ke Akun LMS"
            >
              <span>Masuk</span>
              <LogIn className="w-4 h-4 text-white/90 group-hover:translate-x-0.5 group-hover:text-amber-300 transition-all duration-200" />
            </button>
          )
        )}
      </div>

      {/* Top Scroll Progress Indicator */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="scroll-progress-bar absolute bottom-0 left-0 h-[2.5px] w-full bg-gradient-to-r from-[#1D315F] via-[#2563EB] to-[#D97706] origin-left pointer-events-none"
      />
    </nav>
  );
}
