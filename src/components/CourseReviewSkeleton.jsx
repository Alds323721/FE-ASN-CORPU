import dashboardBg from '../assets/dashboard_bg.webp';
import logoBuleleng from '../assets/logo-removebg-preview 1.png';
import asnCorpuLogo from '../assets/ASN-CORPU.png';

const CourseReviewSkeleton = () => {
  return (
    <div
      className="min-h-screen text-slate-100 flex relative overflow-hidden font-sk-modernist admin-dashboard-container admin-skeleton-shell"
      aria-busy="true"
      aria-label="Memuat halaman tinjauan kursus"
    >
      {/* Background Wallpaper Layer */}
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

      {/* Floating Glass Dock Sidebar Skeleton */}
      <div className="hidden lg:flex w-20 lg:my-3 lg:ml-4 backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] h-[calc(100vh-1.5rem)] rounded-3xl fixed left-0 top-0 flex-col z-50 p-3 items-center">
        <div className="w-11 h-11 rounded-2xl bg-teal-500/15 border border-teal-500/25 admin-skeleton-pulse shrink-0 mb-6" />
        <div className="flex-1 space-y-3.5 w-full flex flex-col items-center">
          {[...Array(7)].map((_, i) => (
            <div
              key={i}
              className={`w-11 h-11 rounded-2xl admin-skeleton-pulse ${
                i === 4
                  ? 'bg-teal-500/25 border border-teal-400/40'
                  : 'bg-slate-800/60 border border-white/[0.04]'
              }`}
            />
          ))}
        </div>
        <div className="w-11 h-11 rounded-2xl bg-slate-800/60 admin-skeleton-pulse mt-auto" />
      </div>

      {/* Main Content Skeleton */}
      <div className="relative z-10 flex-1 lg:ml-28 flex flex-col min-h-screen w-full overflow-hidden">
        {/* Glass Header */}
        <header className="h-16 backdrop-blur-[16px] bg-slate-900/65 border-b border-white/[0.08] flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <h1 className="text-xs sm:text-sm md:text-base font-bold text-white tracking-wider font-stretch-pro">
              Tinjauan & Validasi Kursus
            </h1>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <img src={logoBuleleng} alt="Logo Pemkab Buleleng" className="w-6 h-6 sm:w-7 sm:h-7 object-contain drop-shadow" />
              <img src={asnCorpuLogo} alt="Logo ASN CORPU" className="w-6 h-6 sm:w-7 sm:h-7 object-contain drop-shadow" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800/70 border border-white/[0.08] admin-skeleton-pulse" />
            <div className="h-10 w-36 rounded-full bg-slate-800/70 border border-white/[0.08] admin-skeleton-pulse hidden sm:block" />
          </div>
        </header>

        {/* Body Skeleton matching CourseReview 2-column structure */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto">
          {/* Compact Top Action & Status Bar Skeleton */}
          <div className="backdrop-blur-[16px] bg-slate-900/65 border border-white/[0.08] rounded-3xl p-4 sm:p-5 mb-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
              <div className="h-9 w-52 rounded-2xl bg-white/[0.08] border border-white/[0.1] admin-skeleton-pulse" />
              <div className="h-4 w-64 rounded-full bg-slate-800/70 admin-skeleton-pulse" />
            </div>
            <div className="h-8 w-36 rounded-full bg-amber-500/15 border border-amber-400/25 admin-skeleton-pulse shrink-0" />
          </div>

          {/* 2-Column Review Cards Skeleton */}
          <div className="flex flex-col lg:flex-row gap-6 mb-8">
            {/* Left Main Cards Column */}
            <div className="flex-1 space-y-6">
              {/* Informasi Utama Kursus Card Skeleton */}
              <div className="backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6 space-y-6">
                <div className="h-5 w-48 rounded-xl bg-slate-700/70 admin-skeleton-pulse" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2.5">
                    <div className="h-3 w-24 rounded bg-slate-800/80 admin-skeleton-pulse" />
                    <div className="h-5 w-56 rounded-lg bg-slate-700/70 admin-skeleton-pulse" />
                  </div>
                  <div className="space-y-2.5">
                    <div className="h-3 w-40 rounded bg-slate-800/80 admin-skeleton-pulse" />
                    <div className="h-5 w-44 rounded-lg bg-slate-700/70 admin-skeleton-pulse" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 pt-2">
                  {[...Array(4)].map((_, idx) => (
                    <div key={idx} className="space-y-2.5">
                      <div className="h-3 w-20 rounded bg-slate-800/80 admin-skeleton-pulse" />
                      <div className="h-9 w-28 rounded-xl bg-white/[0.06] border border-white/[0.1] admin-skeleton-pulse" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Deskripsi & Capaian Card Skeleton */}
              <div className="backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6 space-y-5">
                <div className="h-5 w-44 rounded-xl bg-slate-700/70 admin-skeleton-pulse" />
                <div className="space-y-2">
                  <div className="h-3.5 w-24 rounded bg-slate-800/80 admin-skeleton-pulse" />
                  <div className="h-4 w-full rounded bg-slate-800/60 admin-skeleton-pulse" />
                  <div className="h-4 w-3/4 rounded bg-slate-800/60 admin-skeleton-pulse" />
                </div>
                <div className="space-y-2">
                  <div className="h-3.5 w-36 rounded bg-slate-800/80 admin-skeleton-pulse" />
                  <div className="h-4 w-5/6 rounded bg-slate-800/60 admin-skeleton-pulse" />
                </div>
                <div className="pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded bg-slate-700/70 admin-skeleton-pulse" />
                    <div className="h-3 w-52 rounded bg-slate-800/70 admin-skeleton-pulse" />
                  </div>
                  <div className="h-10 w-44 rounded-2xl bg-teal-500/20 border border-teal-400/30 admin-skeleton-pulse" />
                </div>
              </div>

              {/* Format Sertifikat & TTE Card Skeleton */}
              <div className="backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-white/[0.06] border border-white/[0.1] admin-skeleton-pulse" />
                    <div className="space-y-2">
                      <div className="h-4 w-56 rounded bg-slate-700/70 admin-skeleton-pulse" />
                      <div className="h-3 w-72 rounded bg-slate-800/70 admin-skeleton-pulse hidden sm:block" />
                    </div>
                  </div>
                  <div className="h-7 w-32 rounded-full bg-white/[0.08] admin-skeleton-pulse" />
                </div>
                <div className="h-20 rounded-2xl bg-white/[0.04] border border-white/[0.08] admin-skeleton-pulse" />
              </div>

              {/* Ulasan & Rating Card Skeleton */}
              <div className="backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-400/25 admin-skeleton-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 w-44 rounded bg-slate-700/70 admin-skeleton-pulse" />
                    <div className="h-3 w-64 rounded bg-slate-800/70 admin-skeleton-pulse hidden sm:block" />
                  </div>
                </div>
                <div className="h-14 rounded-2xl bg-white/[0.03] border border-dashed border-white/[0.12] admin-skeleton-pulse" />
              </div>
            </div>

            {/* Right Surat Pernyataan Card Skeleton */}
            <div className="w-full lg:w-80 shrink-0">
              <div className="backdrop-blur-[16px] bg-slate-900/65 rounded-3xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-6 h-full flex flex-col space-y-5">
                <div className="space-y-2.5">
                  <div className="h-5 w-36 rounded-xl bg-slate-700/70 admin-skeleton-pulse" />
                  <div className="h-3.5 w-full rounded bg-slate-800/70 admin-skeleton-pulse" />
                  <div className="h-3.5 w-3/4 rounded bg-slate-800/70 admin-skeleton-pulse" />
                </div>
                <div className="flex-1 min-h-[220px] border-2 border-dashed border-white/[0.12] rounded-2xl bg-white/[0.03] admin-skeleton-pulse" />
                <div className="h-11 w-full rounded-2xl bg-white/[0.08] border border-white/[0.12] admin-skeleton-pulse" />
              </div>
            </div>
          </div>

          {/* Bottom Action Footer Skeleton */}
          <div className="flex flex-col sm:flex-row justify-end items-center gap-3 border-t border-white/[0.1] pt-6">
            <div className="h-11 w-full sm:w-44 rounded-2xl bg-rose-500/15 border border-rose-400/25 admin-skeleton-pulse" />
            <div className="h-11 w-full sm:w-48 rounded-2xl bg-teal-500/25 border border-teal-400/35 admin-skeleton-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseReviewSkeleton;
