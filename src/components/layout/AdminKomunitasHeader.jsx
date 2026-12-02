import React from 'react';
import { Menu, Search, HelpCircle, X } from 'lucide-react';
import NotificationBell from '../NotificationBell';
import userImg from '../../assets/user.png';
import { getUser, getActiveRole, getRoleAwareDisplayName } from '../../utils/auth';

const AdminKomunitasHeader = ({
  setIsOpen,
  isSidebarOpen = false,
  searchQuery = '',
  setSearchQuery,
  placeholder = 'Cari pelatihan atau modul...',
  onNavigate,
  filterSlot = null,
}) => {
  const user = getUser() || {};
  const activeRole = getActiveRole() || user?.active_role || user?.peran || 'admin_komunitas';
  const displayName = getRoleAwareDisplayName(activeRole, user?.nama_lengkap);
  const hasSearch = typeof setSearchQuery === 'function';

  return (
    <header className="sticky top-0 z-30 backdrop-blur-[16px] bg-white/75 border-b border-white/85 min-h-16 py-2 sm:py-0 sm:h-16 flex items-center justify-between gap-3 px-4 sm:px-5 lg:px-6 transition-all shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={() => typeof setIsOpen === 'function' && setIsOpen(true)}
          aria-expanded={isSidebarOpen}
          className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-2 px-2.5 text-[#475569] hover:text-[#1E293B] hover:bg-white/80 rounded-[12px] border border-slate-200/70 transition-colors cursor-pointer shrink-0"
          aria-label="Buka Menu Navigasi"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
          <span className="text-xs font-semibold sm:inline hidden">Menu</span>
        </button>

        {hasSearch ? (
          <div className="relative flex-1 max-w-md flex items-center bg-white/80 focus-within:bg-white/95 rounded-[12px] border border-white/90 shadow-[0_4px_14px_rgba(15,23,42,0.04)] focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#1D4ED8]/15 transition-all">
            <Search className="w-4 h-4 text-[#475569] ml-3.5 shrink-0 pointer-events-none" aria-hidden="true" />
            <label htmlFor="header-search-input" className="sr-only">
              {placeholder}
            </label>
            <input
              id="header-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full px-3 py-2.5 bg-transparent text-xs sm:text-[13px] text-[#1E293B] placeholder-[#475569] focus:outline-none min-h-[40px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Bersihkan pencarian"
                className="p-1.5 mr-1 text-[#475569] hover:text-[#1E293B] rounded-[8px] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {filterSlot && (
              <div className="pr-1.5 border-l border-slate-200/70 pl-1.5 flex items-center shrink-0">
                {filterSlot}
              </div>
            )}
          </div>
        ) : (
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#475569] truncate">
              Portal Pengelola Komunitas
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {typeof onNavigate === 'function' && (
          <button
            type="button"
            onClick={() => onNavigate('pusat-bantuan')}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#475569] hover:text-[#1D4ED8] hover:bg-white/80 transition-colors cursor-pointer"
            title="Pusat Bantuan"
            aria-label="Buka Pusat Bantuan"
          >
            <HelpCircle className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        <NotificationBell onNavigate={onNavigate} isDark={false} />

        <div
          className="hidden sm:flex items-center gap-2.5 pl-2 ml-1 border-l border-slate-200/70"
          title={displayName}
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
            className="w-9 h-9 rounded-full object-cover border border-white shadow-sm bg-[#EFF6FF]"
          />
        </div>
      </div>
    </header>
  );
};

export default AdminKomunitasHeader;
