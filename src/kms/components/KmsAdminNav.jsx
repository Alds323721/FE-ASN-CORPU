import React from 'react';
import { BarChart3, BookOpenCheck, FolderKanban, ClipboardList } from 'lucide-react';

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
    <nav aria-label="Menu Admin KMS BKPSDM" className="flex flex-wrap gap-2 pb-4 border-b border-[#E5E7EB]">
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
            className={`inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg text-sm font-semibold border transition-colors ${
              tab.active
                ? 'bg-[#1D315F] text-white border-[#1D315F]'
                : 'bg-white text-[#1D315F] border-[#E5E7EB] hover:bg-[#F4F7FB]'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span>{tab.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
