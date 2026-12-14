import React from 'react';
import { HiArrowPath, HiXMark } from 'react-icons/hi2';

// Filter genre (pills + dropdown), tahun, rating minimum, urutan, dan chip filter aktif
const FilterBar = ({
  genres,
  selectedGenre,
  selectedYear,
  minRating,
  sortBy,
  sortDisabled,
  activeQuery = '',
  onClearQuery,
  onGenreChange,
  onYearChange,
  onRatingChange,
  onSortChange,
  onReset,
}) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1979 }, (_, i) => currentYear - i);

  const activeGenreObj = genres.find((g) => String(g.id) === String(selectedGenre));
  const hasAnyFilter = Boolean(
    activeQuery.trim() || selectedGenre || selectedYear || minRating > 0 || sortBy !== 'popularity.desc',
  );

  return (
    <div className="mt-4 pt-4 border-t border-white/10 space-y-3.5">
      {/* Horizontal Quick Genre Pills */}
      {genres.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
          <button
            type="button"
            onClick={() => onGenreChange('')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
              !selectedGenre
                ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
                : 'bg-[#090D16]/85 text-slate-300 hover:text-white border border-white/10 hover:border-white/25'
            }`}
          >
            Semua Genre
          </button>
          {genres.map((genre) => {
            const isSelected = String(selectedGenre) === String(genre.id);
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => onGenreChange(isSelected ? '' : String(genre.id))}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                  isSelected
                    ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
                    : 'bg-[#090D16]/85 text-slate-300 hover:text-white border border-white/10 hover:border-white/25'
                }`}
              >
                {genre.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Dropdown Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
        <select
          value={selectedGenre}
          onChange={(e) => onGenreChange(e.target.value)}
          className="w-full bg-[#090D16]/90 text-[#F1F5F9] text-sm rounded-xl px-3.5 py-2.5 border border-white/10 focus:outline-none focus:border-red-500"
        >
          <option value="">Semua Genre</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <select
          value={selectedYear}
          onChange={(e) => onYearChange(e.target.value)}
          className="w-full bg-[#090D16]/90 text-[#F1F5F9] text-sm rounded-xl px-3.5 py-2.5 border border-white/10 focus:outline-none focus:border-red-500"
        >
          <option value="">Semua Tahun</option>
          {years.map((yr) => (
            <option key={yr} value={yr}>
              Tahun {yr}
            </option>
          ))}
        </select>

        <select
          value={minRating}
          onChange={(e) => onRatingChange(Number(e.target.value))}
          className="w-full bg-[#090D16]/90 text-[#F1F5F9] text-sm rounded-xl px-3.5 py-2.5 border border-white/10 focus:outline-none focus:border-red-500"
        >
          <option value={0}>Semua Rating</option>
          <option value={6}>Rating ≥ 6.0</option>
          <option value={7}>Rating ≥ 7.0</option>
          <option value={8}>Rating ≥ 8.0</option>
        </select>

        <select
          value={sortBy}
          disabled={sortDisabled}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full bg-[#090D16]/90 text-[#F1F5F9] text-sm rounded-xl px-3.5 py-2.5 border border-white/10 focus:outline-none focus:border-red-500 disabled:opacity-50"
        >
          <option value="popularity.desc">Paling Populer</option>
          <option value="vote_average.desc">Rating Tertinggi</option>
          <option value="primary_release_date.desc">Rilis Terbaru</option>
        </select>

        <button
          type="button"
          onClick={onReset}
          className="w-full inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-sm font-medium py-2.5 px-4 rounded-xl border border-white/10 transition-colors"
        >
          <HiArrowPath className="w-4 h-4" />
          <span>Reset Filter</span>
        </button>
      </div>

      {/* Dismissible Active Filter Chips */}
      {hasAnyFilter && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Filter Aktif:
          </span>

          {activeQuery.trim() && onClearQuery && (
            <button
              type="button"
              onClick={onClearQuery}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-600/20 border border-red-500/40 text-red-200 hover:bg-red-600/30 transition-colors"
            >
              <span>Kata kunci: "{activeQuery.trim()}"</span>
              <HiXMark className="w-3.5 h-3.5" />
            </button>
          )}

          {activeGenreObj && (
            <button
              type="button"
              onClick={() => onGenreChange('')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white/10 border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition-colors"
            >
              <span>Genre: {activeGenreObj.name}</span>
              <HiXMark className="w-3.5 h-3.5" />
            </button>
          )}

          {selectedYear && (
            <button
              type="button"
              onClick={() => onYearChange('')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white/10 border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition-colors"
            >
              <span>Tahun: {selectedYear}</span>
              <HiXMark className="w-3.5 h-3.5" />
            </button>
          )}

          {minRating > 0 && (
            <button
              type="button"
              onClick={() => onRatingChange(0)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 border border-amber-400/30 text-amber-200 hover:bg-amber-500/25 transition-colors"
            >
              <span>Rating ≥ {minRating.toFixed(1)}</span>
              <HiXMark className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterBar;
