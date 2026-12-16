import React, { useState } from 'react';
import adminKomunitasBg from '../../assets/admin-komunitas-bg.webp';
import adminKomunitasDarkBg from '../../assets/Gemini_Generated_Image-optimized.webp';
import AdminKomunitasSidebar from './AdminKomunitasSidebar';
import AdminKomunitasHeader from './AdminKomunitasHeader';
import { useAdminKomunitasTheme } from '../../Admin-Komunitas/utils/adminKomunitasTheme';
import '../../Admin-Komunitas/admin-komunitas-dark.css';

const AdminKomunitasShell = ({
  activeMenu = 'admin-komunitas',
  onNavigate,
  onLogout,
  searchQuery,
  setSearchQuery,
  searchPlaceholder,
  filterSlot = null,
  mainClassName = '',
  children,
}) => {
  const { theme, isDark } = useAdminKomunitasTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

  return (
    <div
      data-komunitas-theme={theme}
      className={`admin-komunitas-shell min-h-screen flex w-full relative overflow-x-hidden ${
        isDark ? 'bg-[#060D1A]' : 'bg-gradient-to-b from-[#F6FCFE] via-[#F4FAFE] to-[#F0F9FD]'
      }`}
    >
      {/* Uncropped sharp WebP background canvas */}
      <img
        src={isDark ? adminKomunitasDarkBg : adminKomunitasBg}
        alt=""
        aria-hidden="true"
        width={isDark ? 1376 : 1024}
        height={isDark ? 768 : 571}
        fetchPriority="high"
        className={`fixed inset-0 w-full h-full object-center pointer-events-none select-none z-0 ${
          isDark ? 'object-cover' : 'object-contain'
        }`}
      />

      <AdminKomunitasSidebar
        activeMenu={activeMenu}
        onNavigate={onNavigate}
        onLogout={onLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      <div
        className={`relative z-10 flex-1 flex flex-col min-h-screen w-full min-w-0 transition-all duration-300 ease-out ${
          isSidebarCollapsed ? 'lg:ml-28' : 'lg:ml-72'
        }`}
      >
        <AdminKomunitasHeader
          setIsOpen={setIsSidebarOpen}
          isSidebarOpen={isSidebarOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          placeholder={searchPlaceholder}
          onNavigate={onNavigate}
          filterSlot={filterSlot}
        />

        <main className={`flex-1 p-6 lg:p-8 w-full ${mainClassName}`}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminKomunitasShell;
