import React from 'react';
import dashboardBg from '../assets/dashboard_bg.webp';

const AdminLoadingSkeleton = () => {
  return (
    <div className="min-h-screen flex relative overflow-hidden font-sans admin-dashboard-container admin-skeleton-shell">
      {/* Background Wallpaper Layer (Full visibility without cropping or blur) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#060D1A]">
        <img
          src={dashboardBg}
          alt=""
          aria-hidden="true"
          width={1024}
          height={571}
          className="w-full h-full object-fill"
        />
      </div>

      {/* Sidebar Skeleton (Floating dock) */}
      <div className="hidden lg:flex w-20 lg:my-3 lg:ml-4 backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] h-[calc(100vh-1.5rem)] rounded-3xl fixed left-0 top-0 flex-col z-50 p-3 items-center">
        <div className="w-11 h-11 rounded-2xl bg-slate-800/70 admin-skeleton-pulse shrink-0 mb-6" />
        <div className="flex-1 space-y-4 w-full flex flex-col items-center">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="w-11 h-11 rounded-2xl bg-slate-800/60 admin-skeleton-pulse" />
          ))}
        </div>
        <div className="w-11 h-11 rounded-2xl bg-slate-800/60 admin-skeleton-pulse mt-auto" />
      </div>

      {/* Main Content Skeleton */}
      <div className="relative z-10 flex-1 lg:ml-28 flex flex-col min-h-screen w-full overflow-hidden">
        {/* Header Skeleton */}
        <div className="h-16 backdrop-blur-[16px] bg-slate-900/65 border-b border-white/[0.08] flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10">
          <div className="w-40 sm:w-72 md:w-96 h-9 bg-slate-800/60 rounded-full admin-skeleton-pulse border border-white/[0.08]" />
          <div className="w-9 h-9 rounded-full bg-slate-800/70 admin-skeleton-pulse" />
        </div>

        {/* Dashboard Content Skeleton */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto space-y-8">
          <div className="h-36 backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-3xl p-6 flex flex-col justify-center space-y-3 admin-skeleton-pulse">
            <div className="h-4 bg-teal-500/25 rounded-full w-40" />
            <div className="h-7 bg-slate-800/70 rounded-2xl w-64" />
          </div>
          
          {/* Stat Cards Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="backdrop-blur-[16px] bg-slate-900/65 p-6 rounded-3xl border border-white/[0.08] flex flex-col justify-between h-40 admin-skeleton-pulse">
                <div className="flex justify-between items-start">
                  <div className="h-3.5 bg-slate-800/70 rounded w-24" />
                  <div className="w-9 h-9 rounded-2xl bg-slate-800/70" />
                </div>
                <div>
                  <div className="h-8 bg-slate-800/80 rounded-xl w-24 mb-2" />
                  <div className="h-3 bg-slate-800/60 rounded w-32" />
                </div>
              </div>
            ))}
          </div>

          {/* Bottom section Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-3xl p-6 lg:col-span-2 h-80 admin-skeleton-pulse flex flex-col justify-between">
              <div className="flex justify-between items-center mb-6">
                <div className="h-5 bg-slate-800/70 rounded w-48" />
                <div className="h-6 bg-slate-800/60 rounded-full w-28" />
              </div>
              <div className="flex-1 bg-slate-950/45 rounded-2xl border border-white/[0.08]" />
            </div>
            <div className="backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-3xl p-6 h-80 admin-skeleton-pulse flex flex-col justify-between">
              <div className="h-5 bg-slate-800/70 rounded w-40 mb-6" />
              <div className="space-y-3.5 flex-1">
                <div className="h-16 bg-slate-950/45 rounded-2xl border border-white/[0.08]" />
                <div className="h-16 bg-slate-950/45 rounded-2xl border border-white/[0.08]" />
                <div className="h-16 bg-slate-950/45 rounded-2xl border border-white/[0.08]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoadingSkeleton;
