import React from 'react';
import { HiSparkles } from 'react-icons/hi2';

// Judul halaman, ringkasan hasil yang informatif, dan tombol acak bergaya glass
const SearchHeader = ({
  pageHeading,
  loading,
  typeLabel,
  itemCount,
  totalResults,
  showRandomizer,
  isPickingRandom,
  onRandomize,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
    <div>
      <div className="flex items-center gap-3">
        <span className="w-1 h-7 bg-gradient-to-b from-red-500 to-rose-600 rounded-full shrink-0" />
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9] tracking-tight">
          {pageHeading}
        </h1>
      </div>
      <p className="text-xs sm:text-sm text-slate-400 mt-1.5 pl-4 transition-opacity duration-300">
        {loading
          ? `Menyiapkan katalog ${typeLabel.toLowerCase()}...`
          : `Menampilkan ${itemCount} dari ${totalResults.toLocaleString('id-ID')} ${typeLabel.toLowerCase()}`}
      </p>
    </div>

    {showRandomizer && (
      <button
        type="button"
        onClick={onRandomize}
        disabled={isPickingRandom}
        title={`Rekomendasikan 1 ${typeLabel.toLowerCase()} secara acak sesuai filter`}
        className="group inline-flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.09] active:scale-[0.98] text-slate-200 hover:text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full border border-white/10 hover:border-red-500/40 shadow-lg shadow-black/20 transition-all duration-300 self-start sm:self-auto shrink-0 disabled:opacity-60"
      >
        <HiSparkles
          className={`w-4 h-4 text-red-400 transition-transform duration-500 ${
            isPickingRandom ? 'animate-spin' : 'group-hover:rotate-12 group-hover:scale-110'
          }`}
        />
        <span>{isPickingRandom ? 'Memilih...' : `Pilihkan ${typeLabel} Acak`}</span>
      </button>
    )}
  </div>
);

export default SearchHeader;