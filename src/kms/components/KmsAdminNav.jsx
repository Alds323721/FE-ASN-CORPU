import React from 'react';
import { BarChart3, BookOpenCheck, ClipboardList, FolderKanban } from 'lucide-react';

export default function KmsAdminNav({ currentPath, onNavigate }) {
  const tabs = [
    {
      label: 'Dashboard & Audit',
      path: '/kms/admin',
      active: currentPath === '/kms/admin',
      Icon: BarChart3,
    },
    {
      label: 'Pengajuan & Publikasi',
      path: '/kms/admin/submissions',
      active: currentPath.startsWith('/kms/admin/submissions'),
      Icon: ClipboardList,
    },
    {
      label: 'Kategori & Reviewer SME',
      path: '/kms/admin/categories',
      active: currentPath.startsWith('/kms/admin/categories'),
      Icon: FolderKanban,
    },
    {
      label: 'Panduan & Pengaturan',
      path: '/kms/admin/guidelines',
      active: currentPath.startsWith('/kms/admin/guidelines'),
      Icon: BookOpenCheck,
    },
  ];

  return (
    <nav
      aria-label="Menu Admin KMS BKPSDM"
      className="bg-white border-b border-[#E5E7EB]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="kms-tablist -mb-px py-1 gap-1.5 sm:gap-2">
          {tabs.map((tab) => {
            const Icon = tab.Icon;
            return (
              <a
                key={tab.path}
                href={tab.path}
                aria-current={tab.active ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tab.path);
                }}
                className={`kms-tab relative inline-flex items-center gap-2 min-h-[44px] px-3.5 sm:px-4 rounded-t-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                  tab.active
                    ? 'text-[#1D315F] bg-[#F8FAFC]'
                    : 'text-[#4B5563] hover:text-[#1D315F] hover:bg-[#F8FAFC]/70'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${tab.active ? 'text-[#0369A1]' : 'text-[#4B5563]'}`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
                {tab.active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0369A1]"
                  />
                )}
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
