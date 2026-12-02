import React, { useState } from 'react';
import adminKomunitasBg from '../../assets/admin-komunitas-bg.webp';
import AdminKomunitasSidebar from './AdminKomunitasSidebar';
import AdminKomunitasHeader from './AdminKomunitasHeader';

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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

  return (
    <div className="admin-komunitas-shell min-h-dvh bg-gradient-to-br from-[#F3F5F9] via-[#EAEFF7] to-[#F3F5F9] relative p-2 sm:p-4 lg:p-6 flex flex-col">
      {/* Compressed WebP 3D pastel background canvas */}
      <img
        src={adminKomunitasBg}
        alt=""
        aria-hidden="true"
        width={1024}
        height={571}
        fetchPriority="high"
        className="fixed inset-0 w-full h-full object-cover object-center pointer-events-none select-none z-0"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-[#F3F5F9]/25 pointer-events-none z-0"
      />

      {/* Main Frosted Glass App Shell */}
      <div className="app-glass-shell relative z-10 w-full max-w-[1440px] mx-auto flex-1 flex flex-col lg:flex-row overflow-x-clip">
        <AdminKomunitasSidebar
          activeMenu={activeMenu}
          onNavigate={onNavigate}
          onLogout={onLogout}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <AdminKomunitasHeader
            setIsOpen={setIsSidebarOpen}
            isSidebarOpen={isSidebarOpen}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            placeholder={searchPlaceholder}
            onNavigate={onNavigate}
            filterSlot={filterSlot}
          />

          <main className={`flex-1 p-4 sm:p-6 lg:p-8 ${mainClassName}`}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminKomunitasShell;
