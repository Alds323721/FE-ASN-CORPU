import React from 'react';
import adminKomunitasBg from '../assets/admin-komunitas-bg.webp';

const AdminKomunitasSkeleton = ({ variant = 'dashboard' }) => {
  return (
    <div className="admin-komunitas-shell min-h-screen flex w-full bg-gradient-to-br from-[#F3F5F9] via-[#EAEFF7] to-[#F3F5F9] relative overflow-x-hidden">
      <img
        src={adminKomunitasBg}
        alt=""
        aria-hidden="true"
        width={1024}
        height={571}
        className="fixed inset-0 w-full h-full object-cover object-center pointer-events-none select-none z-0"
      />
      <div aria-hidden="true" className="fixed inset-0 bg-[#F3F5F9]/25 pointer-events-none z-0" />

      {/* Compact Closed Sidebar Skeleton (matches default collapsed state) */}
      <div className="hidden lg:flex fixed left-0 top-0 lg:my-3 lg:ml-4 z-50 h-[calc(100vh-1.5rem)] w-20 rounded-3xl bg-white/75 backdrop-blur-[16px] border border-white/90 shadow-[0_20px_50px_rgba(15,23,42,0.08)] flex-col items-center py-4 px-2.5 space-y-5 shrink-0">
        <div className="w-14 h-9 rounded-[12px] bg-white/85 border border-[#F1F5F9] animate-pulse shrink-0" />
        <div className="space-y-2 flex-1 w-full flex flex-col items-center pt-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-11 h-11 rounded-[12px] bg-white/70 animate-pulse" />
          ))}
        </div>
        <div className="space-y-2 w-full flex flex-col items-center">
          <div className="w-11 h-11 rounded-[12px] bg-blue-100/75 animate-pulse" />
          <div className="w-11 h-11 rounded-[12px] bg-white/70 animate-pulse" />
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="relative z-10 flex-1 flex flex-col min-h-screen w-full min-w-0 lg:ml-28">
        {/* Header Skeleton */}
        <div className="sticky top-0 z-30 h-16 backdrop-blur-[16px] bg-white/75 border-b border-white/85 flex items-center justify-between px-4 sm:px-5 lg:px-6 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
          <div className="w-48 sm:w-80 h-10 bg-white rounded-[12px] border border-[#E2E8F0] animate-pulse" />
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-white/80 animate-pulse" />
            <div className="w-9 h-9 rounded-full bg-white/80 animate-pulse" />
          </div>
        </div>

        {variant === 'detail' ? (
          <div className="flex-1 p-4 sm:p-5 lg:p-6 w-full" aria-busy="true" aria-label="Memuat detail kursus Admin Komunitas">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Back button & course heading */}
                <div className="space-y-3">
                  <div className="h-4 w-52 bg-slate-200/80 rounded animate-pulse" />
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="h-8 w-72 bg-slate-200/90 rounded-lg animate-pulse" />
                    <div className="h-6 w-24 bg-emerald-100/80 rounded-[8px] animate-pulse" />
                    <div className="h-6 w-20 bg-blue-100/80 rounded-[8px] animate-pulse" />
                  </div>
                </div>

                {/* Course Basic Info Skeleton */}
                <div className="ui-clean-card overflow-hidden animate-pulse">
                  <div className="px-6 py-4 border-b border-white/75 bg-white/45 flex justify-between items-center">
                    <div className="h-5 w-44 bg-slate-200/85 rounded" />
                    <div className="h-4 w-32 bg-slate-200/70 rounded" />
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                      <div className="w-full sm:w-56 h-32 rounded-[12px] bg-white/70 border border-white/85 shrink-0" />
                      <div className="space-y-2.5 flex-1 w-full">
                        <div className="h-9 w-40 rounded-[10px] bg-white/80" />
                        <div className="h-3.5 w-3/4 rounded bg-slate-200/75" />
                      </div>
                    </div>
                    <div className="h-11 rounded-[12px] bg-white/75 w-full" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="h-11 rounded-[12px] bg-white/75" />
                      <div className="h-11 rounded-[12px] bg-white/75" />
                    </div>
                    <div className="h-24 rounded-[12px] bg-white/75 w-full" />
                  </div>
                </div>

                {/* Syllabus Section Skeleton */}
                <div className="ui-clean-card overflow-hidden animate-pulse">
                  <div className="px-6 py-4 border-b border-white/75 bg-white/45 flex justify-between items-center">
                    <div className="h-5 w-52 bg-slate-200/85 rounded" />
                    <div className="h-9 w-32 bg-blue-100/80 rounded-[10px]" />
                  </div>
                  <div className="p-6 space-y-3">
                    {[...Array(3)].map((_, idx) => (
                      <div key={idx} className="ui-glass-subcard p-4 rounded-[14px] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-blue-100/80" />
                          <div className="h-4 w-56 bg-slate-200/80 rounded" />
                        </div>
                        <div className="h-6 w-20 bg-white/80 rounded" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 p-4 sm:p-5 lg:p-6 w-full space-y-6 sm:space-y-8" aria-busy="true" aria-label="Memuat halaman Admin Komunitas">
            {/* Heading Skeleton */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="h-3 bg-blue-200/70 rounded w-40 animate-pulse" />
                <div className="h-7 bg-slate-200/90 rounded-lg w-64 animate-pulse" />
                <div className="h-4 bg-slate-200/70 rounded w-96 max-w-full animate-pulse" />
              </div>
              <div className="flex gap-2">
                <div className="h-11 w-36 bg-blue-200/70 rounded-[12px] animate-pulse" />
                <div className="h-11 w-11 bg-white rounded-[12px] animate-pulse" />
              </div>
            </div>

            {/* Stat Cards Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="ui-clean-card p-5 h-36 flex flex-col justify-between animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#EFF6FF]" />
                    <div className="h-3 bg-slate-200 rounded w-24" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-7 bg-slate-200 rounded w-20" />
                    <div className="h-3 bg-slate-100 rounded w-32" />
                  </div>
                </div>
              ))}
            </div>

            {/* Chart & Activity Skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
              <div className="ui-clean-card p-6 lg:col-span-2 h-80 flex flex-col justify-between animate-pulse">
                <div className="flex justify-between items-center">
                  <div className="h-5 bg-slate-200 rounded w-48" />
                  <div className="h-6 bg-[#EFF6FF] rounded-lg w-28" />
                </div>
                <div className="flex-1 mt-5 bg-[#F8FAFC] rounded-[14px]" />
              </div>

              <div className="ui-clean-card p-6 h-80 flex flex-col justify-between animate-pulse">
                <div className="h-5 bg-slate-200 rounded w-40" />
                <div className="space-y-3 flex-1 mt-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex gap-3 items-center p-2.5 rounded-[12px] bg-[#F8FAFC]">
                      <div className="w-9 h-9 rounded-full bg-[#EFF6FF] shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <div className="h-3 bg-slate-200 rounded w-full" />
                        <div className="h-2.5 bg-slate-100 rounded w-20" />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="h-10 bg-[#F4F6FA] rounded-[12px]" />
              </div>
            </div>

            {/* Table Skeleton */}
            <div className="ui-clean-card p-6 h-64 flex flex-col justify-between animate-pulse">
              <div className="flex justify-between items-center">
                <div className="h-5 bg-slate-200 rounded w-56" />
                <div className="h-9 bg-[#F4F6FA] rounded-[12px] w-36" />
              </div>
              <div className="flex-1 mt-4 bg-[#F8FAFC] rounded-[14px]" />
            </div>
          </div>
          )}
      </div>
    </div>
  );
};

export default AdminKomunitasSkeleton;
