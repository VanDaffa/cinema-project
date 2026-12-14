import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HiPlay, HiChevronLeft, HiChevronRight, HiMoon, HiSun } from 'react-icons/hi2';
import useCarouselScroll from '../../hooks/useCarouselScroll';
import SectionHeading from './SectionHeading';

const VIDEO_CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'Trailer', label: 'Trailer' },
  { id: 'Teaser', label: 'Teaser' },
  { id: 'other', label: 'Klip & BTS' },
];

// Pemutar trailer YouTube + filter kategori + Mode Bioskop (dim lights)
const TrailerPlayer = ({
  videos,
  mainTrailerKey,
  title,
  shouldAutoPlay,
  isTheaterMode: controlledTheaterMode,
  onToggleTheaterMode,
}) => {
  const [activeVideoKey, setActiveVideoKey] = useState(mainTrailerKey);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [localTheaterMode, setLocalTheaterMode] = useState(false);

  const isTheaterMode =
    controlledTheaterMode !== undefined ? controlledTheaterMode : localTheaterMode;
  const toggleTheater =
    onToggleTheaterMode || (() => setLocalTheaterMode((prev) => !prev));

  const sectionRef = useRef(null);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'all') return videos;
    if (selectedCategory === 'Trailer') return videos.filter((v) => v.type === 'Trailer');
    if (selectedCategory === 'Teaser') return videos.filter((v) => v.type === 'Teaser');
    return videos.filter((v) => v.type !== 'Trailer' && v.type !== 'Teaser');
  }, [videos, selectedCategory]);

  const { ref, isLeftEnd, isRightEnd, update, scrollBy } = useCarouselScroll(filteredVideos.length);

  // Gulir otomatis ke pemutar video saat dibuka via tombol "Play Trailer"
  useEffect(() => {
    if (shouldAutoPlay) {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [shouldAutoPlay]);

  return (
    <section
      id="video-player-section"
      ref={sectionRef}
      className={`mb-12 scroll-mt-24 relative transition-all ${
        isTheaterMode ? 'z-40' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <SectionHeading className="mb-0">Trailer & Klip Video</SectionHeading>

        <button
          type="button"
          onClick={toggleTheater}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
            isTheaterMode
              ? 'bg-amber-500/20 border-amber-400/50 text-amber-300 shadow-lg'
              : 'bg-[#111827]/85 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
          }`}
        >
          {isTheaterMode ? (
            <>
              <HiSun className="w-4 h-4 text-amber-300" />
              <span>Nyalakan Lampu</span>
            </>
          ) : (
            <>
              <HiMoon className="w-4 h-4 text-slate-400" />
              <span>Mode Bioskop</span>
            </>
          )}
        </button>
      </div>

      <div
        className={`aspect-video rounded-2xl overflow-hidden shadow-2xl border bg-[#090D16] transition-all ${
          isTheaterMode ? 'border-white/25 ring-2 ring-red-500/30' : 'border-white/10'
        }`}
      >
        <iframe
          className="w-full h-full"
          src={`https://www.youtube-nocookie.com/embed/${activeVideoKey}${
            shouldAutoPlay ? '?autoplay=1&mute=1' : ''
          }`}
          title={`${title} Video Player`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>

      {/* Filter Kategori Video & Carousel Klip Tambahan */}
      {videos.length > 1 && (
        <div className="mt-4">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-2">
            {VIDEO_CATEGORIES.map((cat) => {
              const count =
                cat.id === 'all'
                  ? videos.length
                  : cat.id === 'Trailer'
                    ? videos.filter((v) => v.type === 'Trailer').length
                    : cat.id === 'Teaser'
                      ? videos.filter((v) => v.type === 'Teaser').length
                      : videos.filter((v) => v.type !== 'Trailer' && v.type !== 'Teaser').length;

              if (count === 0 && cat.id !== 'all') return null;

              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors shrink-0 ${
                    isActive
                      ? 'bg-red-600 text-white'
                      : 'bg-[#111827]/85 text-slate-300 hover:text-white border border-white/10'
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative flex items-center mt-2">
            {!isLeftEnd && (
              <button
                type="button"
                onClick={() => scrollBy(-320)}
                aria-label="Geser klip ke kiri"
                className="absolute -left-3 z-20 bg-[#090D16]/90 hover:bg-red-600 text-white p-1.5 rounded-full border border-white/15 shadow-md backdrop-blur-md"
              >
                <HiChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div
              ref={ref}
              onScroll={update}
              className="flex gap-3 overflow-x-auto scrollbar-hide py-1 w-full"
            >
              {filteredVideos.slice(0, 12).map((vid) => {
                const isSelected = vid.key === activeVideoKey;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setActiveVideoKey(vid.key)}
                    className={`w-44 shrink-0 text-left rounded-xl overflow-hidden border transition-all bg-[#111827]/90 ${
                      isSelected
                        ? 'border-red-500 ring-1 ring-red-500'
                        : 'border-white/10 hover:border-white/25 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="aspect-video relative bg-[#090D16]">
                      <img
                        src={`https://img.youtube.com/vi/${vid.key}/mqdefault.jpg`}
                        alt={vid.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="p-1.5 rounded-full bg-[#090D16]/85 text-white border border-white/15">
                          <HiPlay className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 block">
                        {vid.type}
                      </span>
                      <p className="text-xs font-medium text-[#F1F5F9] line-clamp-1 mt-0.5">
                        {vid.name}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {!isRightEnd && (
              <button
                type="button"
                onClick={() => scrollBy(320)}
                aria-label="Geser klip ke kanan"
                className="absolute -right-3 z-20 bg-[#090D16]/90 hover:bg-red-600 text-white p-1.5 rounded-full border border-white/15 shadow-md backdrop-blur-md"
              >
                <HiChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default TrailerPlayer;
