import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useAdminBkpsdmTheme } from '../utils/adminBkpsdmTheme';

const AdminBkpsdmThemeToggle = () => {
  const { isLight, toggleTheme } = useAdminBkpsdmTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isLight}
      aria-label={isLight ? 'Beralih ke Mode Gelap' : 'Beralih ke Mode Terang'}
      title={isLight ? 'Beralih ke Mode Gelap' : 'Beralih ke Mode Terang'}
      data-testid="admin-theme-toggle"
      className={`admin-theme-toggle-btn min-h-11 min-w-11 sm:min-h-10 sm:min-w-10 md:min-w-0 md:px-3.5 inline-flex items-center justify-center gap-2 rounded-full border transition-all duration-200 cursor-pointer shrink-0 ${
        isLight
          ? 'backdrop-blur-[12px] bg-white/80 hover:bg-white border-slate-200/90 text-[#1D4ED8] hover:text-[#1E40AF] shadow-xs focus-visible:outline-2 focus-visible:outline-[#1D4ED8] focus-visible:outline-offset-2'
          : 'backdrop-blur-[16px] bg-slate-900/65 hover:bg-slate-900/80 border-white/[0.12] text-amber-300 hover:text-amber-200 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400'
      }`}
    >
      {isLight ? (
        <>
          <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline text-xs font-semibold whitespace-nowrap">Mode Gelap</span>
        </>
      ) : (
        <>
          <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline text-xs font-semibold whitespace-nowrap">Mode Terang</span>
        </>
      )}
    </button>
  );
};

export default AdminBkpsdmThemeToggle;
