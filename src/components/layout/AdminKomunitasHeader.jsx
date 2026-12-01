import React from 'react';
import { Menu, Search } from 'lucide-react';
import NotificationBell from '../NotificationBell';

const AdminKomunitasHeader = ({ setIsOpen, searchQuery = '', setSearchQuery, placeholder = "Cari modul atau materi...", onNavigate }) => (
  <header className="backdrop-blur-2xl bg-[#0a0d14]/70 border-b border-white/[0.08] h-16 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 transition-all">
    <div className="flex items-center gap-4 flex-1">
      <button
        type="button"
        onClick={() => typeof setIsOpen === 'function' && setIsOpen(true)}
        className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-white/[0.08] rounded-xl transition-colors cursor-pointer"
        aria-label="Buka Menu"
      >
        <Menu className="w-5 h-5" />
      </button>
      <div className="relative w-full max-w-md hidden sm:block">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-2 backdrop-blur-md bg-white/[0.04] border border-white/10 rounded-full text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 transition-all shadow-inner"
        />
      </div>
    </div>
    <div className="flex items-center gap-3">
      <div className="p-1 rounded-full backdrop-blur-md bg-white/[0.03] border border-white/10 shadow-sm flex items-center justify-center">
        <NotificationBell onNavigate={onNavigate} isDark />
      </div>
    </div>
  </header>
);

export default AdminKomunitasHeader;
