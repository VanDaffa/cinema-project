import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  HiAdjustmentsHorizontal,
  HiArrowPath,
  HiArrowsUpDown,
  HiCalendarDays,
  HiChevronDown,
  HiMagnifyingGlass,
  HiStar,
  HiXMark,
} from "react-icons/hi2";
import MediaTypeSwitch from "./MediaTypeSwitch";

const SORT_LABELS = {
  "popularity.desc": "Paling Populer",
  "vote_average.desc": "Rating Tertinggi",
  "primary_release_date.desc": "Rilis Terbaru",
};

// Panel kontrol eksplorasi minimalis dengan edge-fade genre & indikator aktif meluncur
const FilterBar = ({
  mediaType,
  onSwitchMediaType,
  genres,
  selectedGenre,
  selectedYear,
  minRating,
  sortBy,
  sortDisabled,
  activeQuery = "",
  onClearQuery,
  onGenreChange,
  onYearChange,
  onRatingChange,
  onSortChange,
  onReset,
}) => {
  const isPerson = mediaType === "person";
  const secondaryFilterCount = (selectedYear ? 1 : 0) + (minRating > 0 ? 1 : 0);

  const [isDrawerOpen, setIsDrawerOpen] = useState(secondaryFilterCount > 0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [genreIndicator, setGenreIndicator] = useState({
    left: 0,
    width: 0,
    ready: false,
  });

  const genreScrollRef = useRef(null);
  const genrePillRefs = useRef({});

  useEffect(() => {
    if (secondaryFilterCount > 0) {
      setIsDrawerOpen(true);
    }
  }, [secondaryFilterCount]);

  useEffect(() => {
    if (isPerson) {
      setIsDrawerOpen(false);
    }
  }, [isPerson]);

  // Pantau batas scroll horizontal untuk menampilkan efek memudar di tepi kiri/kanan
  const updateScrollFades = useCallback(() => {
    const el = genreScrollRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);
  }, []);

  // Hitung posisi indikator merah pada pill genre yang sedang aktif
  const updateGenreIndicator = useCallback(() => {
    const activeKey = selectedGenre ? String(selectedGenre) : "all";
    const activeBtn = genrePillRefs.current[activeKey];
    if (!activeBtn) {
      setGenreIndicator((prev) => ({ ...prev, ready: false }));
      return;
    }

    setGenreIndicator({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [selectedGenre]);

  useLayoutEffect(() => {
    updateGenreIndicator();
    updateScrollFades();
  }, [updateGenreIndicator, updateScrollFades, genres, mediaType]);

  // Geser pill genre aktif ke tengah secara lembut saat dipilih atau saat daftar genre baru dimuat
  useEffect(() => {
    if (genres.length === 0) return;
    const activeKey = selectedGenre ? String(selectedGenre) : "all";
    const activeBtn = genrePillRefs.current[activeKey];
    const container = genreScrollRef.current;
    if (!activeBtn || typeof activeBtn.scrollIntoView !== "function") return;

    // Hindari memicu scroll otomatis saat pertama kali dibuka di posisi "Semua Genre"
    if (activeKey === "all" && (!container || container.scrollLeft <= 4))
      return;

    activeBtn.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [selectedGenre, genres.length]);

  useEffect(() => {
    if (isPerson || genres.length === 0) return undefined;
    const el = genreScrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;

    const observer = new ResizeObserver(() => {
      updateScrollFades();
      updateGenreIndicator();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isPerson, genres.length, updateScrollFades, updateGenreIndicator]);

  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: currentYear - 1979 },
    (_, i) => currentYear - i,
  );

  const activeGenreObj = genres.find(
    (g) => String(g.id) === String(selectedGenre),
  );
  const hasNonDefaultSort =
    !isPerson && !sortDisabled && sortBy !== "popularity.desc";
  const hasAnyFilter = Boolean(
    activeQuery.trim() ||
    (!isPerson &&
      (selectedGenre || selectedYear || minRating > 0 || hasNonDefaultSort)),
  );

  return (
    <div className="bg-[#111827]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-5 mb-8 shadow-2xl shadow-black/40 transition-all duration-300">
      {/* Baris 1: Sakelar Kategori + Kontrol Urutkan & Toggle Laci Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <MediaTypeSwitch mediaType={mediaType} onSwitch={onSwitchMediaType} />

          {/* Indikator konteks ketika pengguna datang dari pencarian Navbar */}
          {activeQuery.trim() && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200">
              <HiMagnifyingGlass className="w-3.5 h-3.5 text-red-400 shrink-0" />
              <span className="max-w-[180px] sm:max-w-[260px] truncate">
                Pencarian:{" "}
                <strong className="font-semibold text-white">
                  "{activeQuery.trim()}"
                </strong>
              </span>
              {onClearQuery && (
                <button
                  type="button"
                  onClick={onClearQuery}
                  aria-label="Hapus kata kunci pencarian"
                  className="p-0.5 rounded-md hover:bg-red-500/20 text-red-300 hover:text-white transition-colors"
                >
                  <HiXMark className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Kontrol Kanan: Urutkan + Tombol Filter + Reset Kontekstual */}
        {!isPerson && (
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dropdown Urutkan Minimalis */}
            <div
              title={
                sortDisabled
                  ? "Urutan otomatis menyesuaikan relevansi kata kunci pencarian"
                  : "Urutkan hasil katalog"
              }
              className={`relative inline-flex items-center bg-[#090D16]/90 border border-white/10 rounded-xl px-3 py-2 transition-colors ${
                sortDisabled
                  ? "opacity-50"
                  : "hover:border-white/25 focus-within:border-red-500"
              }`}
            >
              <HiArrowsUpDown className="w-4 h-4 text-slate-400 mr-2 shrink-0 pointer-events-none" />
              <select
                aria-label="Urutkan katalog"
                value={sortBy}
                disabled={sortDisabled}
                onChange={(e) => onSortChange(e.target.value)}
                className="bg-transparent text-[#F1F5F9] text-xs sm:text-sm font-medium pr-5 appearance-none focus:outline-none cursor-pointer disabled:cursor-not-allowed"
              >
                <option value="popularity.desc" className="bg-[#090D16]">
                  Paling Populer
                </option>
                <option value="vote_average.desc" className="bg-[#090D16]">
                  Rating Tertinggi
                </option>
                <option
                  value="primary_release_date.desc"
                  className="bg-[#090D16]"
                >
                  Rilis Terbaru
                </option>
              </select>
              <HiChevronDown className="w-3.5 h-3.5 text-slate-400 -ml-4 pointer-events-none shrink-0" />
            </div>

            {/* Tombol Toggle Laci Filter Lanjutan */}
            <button
              type="button"
              aria-expanded={isDrawerOpen}
              onClick={() => setIsDrawerOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all duration-300 active:scale-[0.98] ${
                isDrawerOpen || secondaryFilterCount > 0
                  ? "bg-white/10 border-white/25 text-white shadow-sm"
                  : "bg-[#090D16]/90 border-white/10 text-slate-300 hover:text-white hover:border-white/25"
              }`}
            >
              <HiAdjustmentsHorizontal className="w-4 h-4 text-red-400" />
              <span>Filter</span>
              {secondaryFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-[11px] font-bold text-white">
                  {secondaryFilterCount}
                </span>
              )}
              <HiChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-300 ${
                  isDrawerOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Tombol Reset (hanya muncul saat ada filter aktif) */}
            {hasAnyFilter && (
              <button
                type="button"
                onClick={onReset}
                title="Kembalikan ke pengaturan awal"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all duration-200 active:scale-[0.98]"
              >
                <HiArrowPath className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Baris 2: Deretan Pill Genre Horizontal dengan Efek Memudar di Tepi & Indikator Meluncur */}
      {!isPerson && genres.length > 0 && (
        <div className="mt-4 pt-3.5 border-t border-white/[0.07] relative">
          {/* Gradasi memudar sisi kiri (muncul saat daftar digeser ke kanan) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 top-3.5 bottom-0 w-10 sm:w-14 z-20 bg-gradient-to-r from-[#111827] via-[#111827]/85 to-transparent transition-opacity duration-300 ${
              canScrollLeft ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Gradasi memudar sisi kanan (petunjuk visual bahwa daftar bisa di-swipe) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute right-0 top-3.5 bottom-0 w-12 sm:w-16 z-20 bg-gradient-to-l from-[#111827] via-[#111827]/85 to-transparent transition-opacity duration-300 ${
              canScrollRight ? "opacity-100" : "opacity-0"
            }`}
          />

          <div
            ref={genreScrollRef}
            onScroll={updateScrollFades}
            className="overflow-x-auto scrollbar-hide pb-0.5 scroll-smooth"
          >
            <div className="relative inline-flex items-center gap-2 min-w-max pr-6">
              {/* Indikator merah yang meluncur mulus antar pill genre */}
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(${genreIndicator.left}px, 0, 0)`,
                  width: `${genreIndicator.width}px`,
                  opacity: genreIndicator.ready ? 1 : 0,
                }}
                className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full bg-gradient-to-r from-red-600 to-rose-600 shadow-sm shadow-red-600/30 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              />

              <button
                ref={(el) => {
                  genrePillRefs.current.all = el;
                }}
                type="button"
                onClick={() => onGenreChange("")}
                className={`relative z-10 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-300 active:scale-95 shrink-0 ${
                  !selectedGenre
                    ? "text-white border border-transparent"
                    : "bg-[#090D16]/75 text-slate-300 hover:text-white border border-white/10 hover:border-white/25"
                }`}
              >
                Semua Genre
              </button>

              {genres.map((genre) => {
                const genreKey = String(genre.id);
                const isSelected = String(selectedGenre) === genreKey;
                return (
                  <button
                    key={genre.id}
                    ref={(el) => {
                      genrePillRefs.current[genreKey] = el;
                    }}
                    type="button"
                    onClick={() => onGenreChange(isSelected ? "" : genreKey)}
                    className={`relative z-10 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-300 active:scale-95 shrink-0 ${
                      isSelected
                        ? "text-white border border-transparent"
                        : "bg-[#090D16]/75 text-slate-300 hover:text-white border border-white/10 hover:border-white/25"
                    }`}
                  >
                    {genre.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Baris 3: Laci Filter Sekunder dengan Transisi Accordion CSS Grid */}
      {!isPerson && (
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDrawerOpen
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden" aria-hidden={!isDrawerOpen}>
            <div className="mt-3.5 pt-3.5 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Filter Tahun Rilis */}
              <label className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <HiCalendarDays className="w-3.5 h-3.5 text-slate-400" />
                  Tahun Rilis
                </span>
                <div className="relative">
                  <select
                    tabIndex={isDrawerOpen ? 0 : -1}
                    value={selectedYear}
                    onChange={(e) => onYearChange(e.target.value)}
                    className="w-full appearance-none bg-[#090D16]/90 text-[#F1F5F9] text-sm rounded-xl px-3.5 py-2.5 pr-9 border border-white/10 hover:border-white/25 focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
                  >
                    <option value="">Semua Tahun</option>
                    {years.map((yr) => (
                      <option key={yr} value={yr}>
                        Tahun {yr}
                      </option>
                    ))}
                  </select>
                  <HiChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </label>

              {/* Filter Rating Minimal dengan Label Ramah Pengguna */}
              <label className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <HiStar className="w-3.5 h-3.5 text-amber-400" />
                  Rating Minimal
                </span>
                <div className="relative">
                  <select
                    tabIndex={isDrawerOpen ? 0 : -1}
                    value={minRating}
                    onChange={(e) => onRatingChange(Number(e.target.value))}
                    className="w-full appearance-none bg-[#090D16]/90 text-[#F1F5F9] text-sm rounded-xl px-3.5 py-2.5 pr-9 border border-white/10 hover:border-white/25 focus:outline-none focus:border-red-500 transition-colors cursor-pointer"
                  >
                    <option value={0}>Semua Rating</option>
                    <option value={6}>6.0+ • Cukup Bagus</option>
                    <option value={7}>7.0+ • Bagus</option>
                    <option value={8}>8.0+ • Pilihan Terbaik</option>
                  </select>
                  <HiChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Baris 4: Ringkasan Chip Filter Aktif yang Bisa Dihapus Satu Per Satu */}
      {hasAnyFilter && (
        <div className="mt-3.5 pt-3 border-t border-white/[0.07] flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-0.5">
            Aktif:
          </span>

          {activeGenreObj && (
            <button
              type="button"
              onClick={() => onGenreChange("")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white/10 border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition-colors"
            >
              <span>{activeGenreObj.name}</span>
              <HiXMark className="w-3.5 h-3.5" />
            </button>
          )}

          {selectedYear && (
            <button
              type="button"
              onClick={() => onYearChange("")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white/10 border border-white/15 text-[#F1F5F9] hover:bg-white/15 transition-colors"
            >
              <span>Tahun {selectedYear}</span>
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

          {hasNonDefaultSort && (
            <button
              type="button"
              onClick={() => onSortChange("popularity.desc")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-sky-500/15 border border-sky-400/30 text-sky-200 hover:bg-sky-500/25 transition-colors"
            >
              <span>Urutan: {SORT_LABELS[sortBy] || sortBy}</span>
              <HiXMark className="w-3.5 h-3.5" />
            </button>
          )}

          {activeQuery.trim() && onClearQuery && (
            <button
              type="button"
              onClick={onClearQuery}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-600/20 border border-red-500/40 text-red-200 hover:bg-red-600/30 transition-colors"
            >
              <span>"{activeQuery.trim()}"</span>
              <HiXMark className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterBar;
