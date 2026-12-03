import React from 'react';

export const GlassStatCardSkeleton = ({ count = 4, className = 'mb-6 sm:mb-8' }) => (
  <div
    className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 ${className}`}
    aria-busy="true"
    aria-label="Memuat statistik kartu"
  >
    {[...Array(count)].map((_, idx) => (
      <div key={idx} className="ui-clean-card ios-glass p-5 sm:p-6 flex flex-col justify-between animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100/80 shrink-0" />
          <div className="h-3 bg-slate-200/80 rounded w-24" />
        </div>
        <div className="mt-4 sm:mt-5 space-y-2">
          <div className="h-7 bg-slate-200/90 rounded-md w-20" />
          <div className="h-1 bg-blue-100/70 rounded-full w-full" />
          <div className="h-3 bg-slate-200/70 rounded w-32" />
        </div>
      </div>
    ))}
  </div>
);

export const GlassTableRowsSkeleton = ({ rows = 5, cols = 6, hasAvatar = true }) => (
  <>
    {[...Array(rows)].map((_, rIdx) => (
      <tr key={rIdx} className="animate-pulse">
        {[...Array(cols)].map((__, cIdx) => (
          <td key={cIdx} className="px-6 py-4">
            {cIdx === 0 && hasAvatar ? (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-100/80 shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3.5 bg-slate-200/85 rounded w-36 max-w-full" />
                  <div className="h-2.5 bg-slate-200/65 rounded w-24" />
                </div>
              </div>
            ) : cIdx === cols - 1 ? (
              <div className="h-8 w-20 bg-blue-100/80 rounded-[10px] mx-auto" />
            ) : (
              <div className="h-3.5 bg-slate-200/75 rounded w-24 max-w-full" />
            )}
          </td>
        ))}
      </tr>
    ))}
  </>
);

export const GlassCourseGridSkeleton = ({ count = 6 }) => (
  <>
    {[...Array(count)].map((_, idx) => (
      <div
        key={idx}
        className="ui-clean-card overflow-hidden flex flex-col animate-pulse"
        aria-hidden="true"
      >
        <div className="h-44 bg-white/55 relative border-b border-white/70">
          <div className="absolute bottom-3 left-3 h-6 w-32 rounded-[8px] bg-white/85" />
          <div className="absolute top-3 right-3 h-9 w-9 rounded-[10px] bg-white/85" />
        </div>
        <div className="p-5 flex-1 flex flex-col space-y-4">
          <div className="flex gap-2">
            <div className="h-5 w-16 rounded-[8px] bg-emerald-100/70" />
            <div className="h-5 w-24 rounded-[8px] bg-blue-100/70" />
          </div>
          <div className="space-y-2 flex-1">
            <div className="h-5 bg-slate-200/85 rounded w-11/12" />
            <div className="h-5 bg-slate-200/80 rounded w-3/4" />
            <div className="flex gap-3 pt-1">
              <div className="h-3.5 bg-slate-200/65 rounded w-24" />
              <div className="h-3.5 bg-slate-200/65 rounded w-20" />
            </div>
          </div>
          <div className="flex items-center justify-between py-3 border-t border-b border-white/75">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-100/80" />
              <div className="h-3.5 bg-slate-200/80 rounded w-20" />
            </div>
            <div className="space-y-1 text-right">
              <div className="h-2.5 bg-slate-200/65 rounded w-20 ml-auto" />
              <div className="h-3.5 bg-blue-200/75 rounded w-10 ml-auto" />
            </div>
          </div>
          <div className="h-10 bg-blue-200/65 rounded-[12px] w-full mt-auto" />
        </div>
      </div>
    ))}
  </>
);

export const GlassQuestionListSkeleton = ({ count = 4 }) => (
  <div className="space-y-5" aria-busy="true" aria-label="Memuat butir bank soal">
    {[...Array(count)].map((_, idx) => (
      <div key={idx} className="ui-glass-subcard p-4 sm:p-5 rounded-[14px] space-y-3 animate-pulse">
        <div className="flex items-start justify-between gap-4">
          <div className="h-4 bg-slate-200/85 rounded w-3/4" />
          <div className="w-8 h-8 rounded-[8px] bg-white/80 shrink-0" />
        </div>
        <div className="border-l-2 border-white/80 pl-4 space-y-2">
          <div className="h-8 bg-white/70 rounded-[10px] w-full" />
          <div className="h-8 bg-white/70 rounded-[10px] w-11/12" />
          <div className="h-8 bg-white/70 rounded-[10px] w-4/5" />
        </div>
      </div>
    ))}
  </div>
);

export const GlassFaqListSkeleton = ({ count = 5 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Memuat daftar FAQ">
    {[...Array(count)].map((_, idx) => (
      <div key={idx} className="ui-glass-subcard p-4 rounded-[12px] flex items-center justify-between gap-4 animate-pulse">
        <div className="space-y-2 flex-1">
          <div className="h-4 w-24 rounded-[8px] bg-blue-100/80" />
          <div className="h-4 w-4/5 rounded bg-slate-200/80" />
        </div>
        <div className="w-5 h-5 rounded bg-slate-200/70 shrink-0" />
      </div>
    ))}
  </div>
);
