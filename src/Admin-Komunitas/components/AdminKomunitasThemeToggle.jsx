import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useAdminKomunitasTheme } from '../utils/adminKomunitasTheme';

const AdminKomunitasThemeToggle = () => {
  const { isDark, toggleTheme } = useAdminKomunitasTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
      title={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
      data-testid="komunitas-theme-toggle"
      className={`komunitas-theme-toggle-btn min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] md:min-w-0 md:px-3.5 inline-flex items-center justify-center gap-2 rounded-full border transition-all duration-200 cursor-pointer shrink-0 ${
        isDark
          ? 'backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/80 border-white/[0.12] text-amber-300 hover:text-amber-200 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400'
          : 'backdrop-blur-[12px] bg-white/80 hover:bg-white border-slate-200/90 text-[#1D4ED8] hover:text-[#1E40AF] shadow-xs focus-visible:outline-2 focus-visible:outline-[#1D4ED8] focus-visible:outline-offset-2'
      }`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline text-xs font-semibold whitespace-nowrap">Mode Terang</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline text-xs font-semibold whitespace-nowrap">Mode Gelap</span>
        </>
      )}
    </button>
  );
};

export default AdminKomunitasThemeToggle;
