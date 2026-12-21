import React from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';

// Navigasi halaman responsif: ringkas satu baris di mobile, label penuh di tablet/desktop
const Pagination = ({ page, totalPages, onPrev, onNext }) => {
  const isFirstPage = page <= 1;
  const isLastPage = page >= totalPages;

  return (
    <nav
      aria-label="Navigasi halaman katalog"
      className="mt-10 sm:mt-12 flex items-center justify-center gap-2.5 sm:gap-3 w-full"
    >
      {/* Tombol Sebelumnya */}
      <button
        type="button"
        onClick={onPrev}
        disabled={isFirstPage}
        aria-label="Halaman sebelumnya"
        className="inline-flex items-center justify-center w-10 h-10 sm:w-auto sm:h-10 sm:px-4 sm:gap-1.5 rounded-xl bg-[#111827]/90 border border-white/10 text-xs sm:text-sm font-medium text-[#F1F5F9] hover:bg-white/[0.08] hover:border-red-500/40 active:scale-95 transition-all duration-200 disabled:opacity-35 disabled:pointer-events-none shrink-0"
      >
        <HiChevronLeft className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">Sebelumnya</span>
      </button>

      {/* Indikator Halaman Satu Baris */}
      <div className="inline-flex items-center justify-center h-10 px-4 sm:px-5 rounded-xl bg-[#111827]/75 backdrop-blur-md border border-white/10 text-xs sm:text-sm text-slate-400 whitespace-nowrap tabular-nums">
        <span>
          Halaman{' '}
          <strong className="font-semibold text-[#F1F5F9]">
            {page.toLocaleString('id-ID')}
          </strong>{' '}
          dari{' '}
          <span className="font-medium text-slate-300">
            {totalPages.toLocaleString('id-ID')}
          </span>
        </span>
      </div>

      {/* Tombol Berikutnya */}
      <button
        type="button"
        onClick={onNext}
        disabled={isLastPage}
        aria-label="Halaman berikutnya"
        className="inline-flex items-center justify-center w-10 h-10 sm:w-auto sm:h-10 sm:px-4 sm:gap-1.5 rounded-xl bg-[#111827]/90 border border-white/10 text-xs sm:text-sm font-medium text-[#F1F5F9] hover:bg-white/[0.08] hover:border-red-500/40 active:scale-95 transition-all duration-200 disabled:opacity-35 disabled:pointer-events-none shrink-0"
      >
        <span className="hidden sm:inline">Berikutnya</span>
        <HiChevronRight className="w-4 h-4 shrink-0" />
      </button>
    </nav>
  );
};

export default Pagination;