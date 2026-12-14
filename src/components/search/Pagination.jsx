import React from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';

const Pagination = ({ page, totalPages, onPrev, onNext }) => (
  <div className="mt-12 flex items-center justify-center gap-4">
    <button
      type="button"
      disabled={page <= 1}
      onClick={onPrev}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111827]/90 hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none text-sm font-medium text-[#F1F5F9] border border-white/10 transition-colors"
    >
      <HiChevronLeft className="w-4 h-4" />
      <span>Sebelumnya</span>
    </button>

    <span className="text-sm text-slate-300 font-medium px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
      Halaman <span className="text-[#F1F5F9] font-bold">{page}</span> dari{' '}
      <span className="text-[#F1F5F9] font-bold">{totalPages}</span>
    </span>

    <button
      type="button"
      disabled={page >= totalPages}
      onClick={onNext}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111827]/90 hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none text-sm font-medium text-[#F1F5F9] border border-white/10 transition-colors"
    >
      <span>Berikutnya</span>
      <HiChevronRight className="w-4 h-4" />
    </button>
  </div>
);

export default Pagination;
