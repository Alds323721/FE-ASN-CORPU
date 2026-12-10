import React from 'react';
import KmsAdminNav from './KmsAdminNav';

export default function KmsAdminHeader({
  title,
  description,
  currentPath,
  onNavigate,
  actions = null,
}) {
  return (
    <div className="kms-reveal">
      <div
        className="border-b border-[#1D315F]/20 text-white"
        style={{
          background: 'linear-gradient(115deg, #0F2043 0%, #1D315F 70%, #1B3B6F 100%)',
        }}
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-2xl sm:text-[1.75rem] font-extrabold text-white tracking-tight leading-tight">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-[#E2E8F0] leading-relaxed max-w-2xl">
                {description}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {actions}
            </div>
          )}
        </div>
      </div>

      <KmsAdminNav currentPath={currentPath} onNavigate={onNavigate} />
    </div>
  );
}
