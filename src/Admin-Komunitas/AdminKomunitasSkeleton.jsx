import React from 'react';

const AdminKomunitasSkeleton = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1d24] via-[#14161c] to-[#101217] flex font-sans relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="fixed -top-24 left-1/4 w-[42rem] h-[42rem] bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed -bottom-16 left-1/3 w-[36rem] h-[36rem] bg-teal-500/[0.14] rounded-full blur-[180px] pointer-events-none -z-10" />

      {/* Sidebar Skeleton (Floating dock) */}
      <div className="hidden lg:flex w-20 lg:my-3 lg:ml-4 backdrop-blur-3xl bg-[#1c2029]/90 border border-white/20 h-[calc(100vh-1.5rem)] rounded-3xl fixed left-0 top-0 flex-col z-50 p-3 items-center">
        <div className="w-11 h-11 rounded-2xl bg-white/15 animate-pulse shrink-0 mb-6" />
        <div className="flex-1 space-y-4 w-full flex flex-col items-center">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-11 h-11 rounded-2xl bg-white/10 animate-pulse" />
          ))}
        </div>
        <div className="w-11 h-11 rounded-2xl bg-white/10 animate-pulse mt-auto" />
      </div>

      {/* Main Content Skeleton */}
      <div className="flex-1 lg:ml-28 flex flex-col min-h-screen w-full overflow-hidden">
        {/* Header Skeleton */}
        <div className="h-16 backdrop-blur-3xl bg-white/[0.04] border-b border-white/15 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10">
          <div className="w-40 sm:w-72 md:w-96 h-9 bg-white/10 rounded-full animate-pulse border border-white/15" />
          <div className="w-9 h-9 rounded-full bg-white/15 animate-pulse" />
        </div>

        {/* Dashboard Content Skeleton */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto space-y-8">
          {/* Hero Banner Skeleton */}
          <div className="h-36 backdrop-blur-3xl bg-white/[0.08] border border-white/20 rounded-3xl p-6 flex flex-col justify-center space-y-3 animate-pulse">
            <div className="h-4 bg-teal-500/25 rounded-full w-32" />
            <div className="h-7 bg-white/20 rounded-2xl w-72" />
            <div className="h-4 bg-white/10 rounded w-96 max-w-full" />
          </div>
          
          {/* Stat Cards Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="backdrop-blur-3xl bg-white/[0.08] p-6 rounded-3xl border border-white/20 flex flex-col justify-between h-40 animate-pulse">
                <div className="flex justify-between items-start">
                  <div className="h-3.5 bg-white/15 rounded w-24" />
                  <div className="w-9 h-9 rounded-2xl bg-white/15" />
                </div>
                <div>
                  <div className="h-8 bg-white/25 rounded-xl w-24 mb-2" />
                  <div className="h-3 bg-white/15 rounded w-32" />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart Skeleton */}
            <div className="backdrop-blur-3xl bg-white/[0.08] p-6 rounded-3xl border border-white/20 lg:col-span-2 h-80 animate-pulse flex flex-col justify-between">
              <div className="flex justify-between items-center mb-6">
                <div className="h-5 bg-white/20 rounded w-48" />
                <div className="h-6 bg-white/15 rounded-full w-28" />
              </div>
              <div className="flex-1 bg-white/[0.04] rounded-2xl border border-white/10" />
            </div>

            {/* Recent Activity Skeleton */}
            <div className="backdrop-blur-3xl bg-white/[0.08] p-6 rounded-3xl border border-white/20 h-80 animate-pulse flex flex-col justify-between">
              <div className="h-5 bg-white/20 rounded w-40 mb-6" />
              <div className="space-y-3.5 flex-1">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex gap-3.5 items-center">
                    <div className="w-9 h-9 rounded-2xl bg-white/15 shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-3.5 bg-white/20 rounded w-full" />
                      <div className="h-3 bg-white/10 rounded w-20" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Table Skeleton */}
          <div className="backdrop-blur-3xl bg-white/[0.08] rounded-3xl border border-white/20 overflow-hidden h-72 animate-pulse p-6 flex flex-col justify-between">
            <div className="flex justify-between items-center mb-6">
              <div className="h-5 bg-white/20 rounded w-56" />
              <div className="h-8 bg-white/15 rounded-2xl w-36" />
            </div>
            <div className="flex-1 bg-white/[0.04] rounded-2xl border border-white/10" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminKomunitasSkeleton;
