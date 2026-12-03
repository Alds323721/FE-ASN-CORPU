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
    <div className="admin-komunitas-shell min-h-screen flex w-full bg-gradient-to-b from-[#F6FCFE] via-[#F4FAFE] to-[#F0F9FD] relative overflow-x-hidden">
      {/* Uncropped sharp WebP light technology background canvas */}
      <img
        src={adminKomunitasBg}
        alt=""
        aria-hidden="true"
        width={1024}
        height={571}
        fetchPriority="high"
        className="fixed inset-0 w-full h-full object-contain object-center pointer-events-none select-none z-0"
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
