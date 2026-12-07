import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const buildPageNumbers = (currentPage, lastPage) => {
  const safeLast = Math.max(1, Number(lastPage) || 1);
  const safeCurrent = Math.min(Math.max(1, Number(currentPage) || 1), safeLast);

  if (safeLast <= 7) {
    return Array.from({ length: safeLast }, (_, index) => index + 1);
  }
  if (safeCurrent <= 3) {
    return [1, 2, 3, 4, '...', safeLast];
  }
  if (safeCurrent >= safeLast - 2) {
    return [1, '...', safeLast - 3, safeLast - 2, safeLast - 1, safeLast];
  }
  return [1, '...', safeCurrent - 1, safeCurrent, safeCurrent + 1, '...', safeLast];
};

const FeedbackPagination = ({
  currentPage,
  lastPage,
  total,
  from,
  to,
  itemLabel = 'ulasan',
  ariaLabel = 'Navigasi halaman',
  disabled = false,
  hideWhenSinglePage = false,
  onPageChange
}) => {
  const safeTotal = Number(total) || 0;
  const safeLastPage = Math.max(1, Number(lastPage) || 1);
  const safeCurrentPage = Math.min(Math.max(1, Number(currentPage) || 1), safeLastPage);

  if (safeTotal <= 0 || (hideWhenSinglePage && safeLastPage <= 1)) {
    return null;
  }

  const pages = buildPageNumbers(safeCurrentPage, safeLastPage);

  const handleSelectPage = (page) => {
    if (disabled || !onPageChange) return;
    const clamped = Math.min(Math.max(1, Number(page) || 1), safeLastPage);
    if (clamped !== safeCurrentPage) {
      onPageChange(clamped);
    }
  };

  return (
    <div className="pt-4 mt-4 border-t border-slate-200/70 flex flex-col sm:flex-row items-center justify-between gap-3">
      <p className="text-xs text-[#475569] text-center sm:text-left">
        Menampilkan <strong className="text-[#1E293B]">{from || 0} - {to || 0}</strong> dari{' '}
        <strong className="text-[#1E293B]">{safeTotal.toLocaleString('id-ID')}</strong> {itemLabel}
      </p>

      <nav aria-label={ariaLabel} className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => handleSelectPage(safeCurrentPage - 1)}
          disabled={disabled || safeCurrentPage <= 1}
          aria-label="Halaman sebelumnya"
          className="px-3 py-1.5 rounded-[10px] text-xs font-semibold bg-white/80 text-[#1E293B] border border-slate-200/80 hover:bg-white transition-colors inline-flex items-center gap-1 min-h-[44px] sm:min-h-[36px] min-w-[44px] sm:min-w-[36px] justify-center cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        {pages.map((page, index) =>
          page === '...' ? (
            <span
              key={`dots-${index}`}
              className="px-2 py-1 text-xs font-semibold text-[#475569] select-none"
              aria-hidden="true"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => handleSelectPage(page)}
              disabled={disabled}
              aria-label={`Halaman ${page}`}
              aria-current={page === safeCurrentPage ? 'page' : undefined}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-colors min-h-[44px] sm:min-h-[36px] min-w-[44px] sm:min-w-[36px] inline-flex items-center justify-center cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                page === safeCurrentPage
                  ? 'bg-[#1D4ED8] text-white border border-[#1D4ED8] shadow-xs'
                  : 'bg-white/80 text-[#1E293B] border border-slate-200/80 hover:bg-white'
              }`}
            >
              {page}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => handleSelectPage(safeCurrentPage + 1)}
          disabled={disabled || safeCurrentPage >= safeLastPage}
          aria-label="Halaman berikutnya"
          className="px-3 py-1.5 rounded-[10px] text-xs font-semibold bg-white/80 text-[#1E293B] border border-slate-200/80 hover:bg-white transition-colors inline-flex items-center gap-1 min-h-[44px] sm:min-h-[36px] min-w-[44px] sm:min-w-[36px] justify-center cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
};

export default FeedbackPagination;
