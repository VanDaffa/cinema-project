import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { HiPlay, HiChevronLeft, HiChevronRight, HiMoon, HiSun } from 'react-icons/hi2';
import useCarouselScroll from '../../hooks/useCarouselScroll';
import SectionHeading from './SectionHeading';

const VIDEO_CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'Trailer', label: 'Trailer' },
  { id: 'Teaser', label: 'Teaser' },
  { id: 'other', label: 'Klip & BTS' },
];

// Pemutar trailer YouTube + filter kategori beranimasi + Mode Bioskop (dim lights)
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
  const [hasSwitchedClip, setHasSwitchedClip] = useState(false);
  const [localTheaterMode, setLocalTheaterMode] = useState(false);

  const isTheaterMode =
    controlledTheaterMode !== undefined ? controlledTheaterMode : localTheaterMode;
  const toggleTheater =
    onToggleTheaterMode || (() => setLocalTheaterMode((prev) => !prev));

  const sectionRef = useRef(null);
  const tabContainerRef = useRef(null);
  const tabRefs = useRef({});
  const [tabIndicator, setTabIndicator] = useState({ left: 0, width: 0, ready: false });

  useEffect(() => {
    setActiveVideoKey(mainTrailerKey);
    setSelectedCategory('all');
    setHasSwitchedClip(false);
  }, [mainTrailerKey]);

  const availableCategories = useMemo(
    () =>
      VIDEO_CATEGORIES.map((cat) => {
        const count =
          cat.id === 'all'
            ? videos.length
            : cat.id === 'Trailer'
              ? videos.filter((v) => v.type === 'Trailer').length
              : cat.id === 'Teaser'
                ? videos.filter((v) => v.type === 'Teaser').length
                : videos.filter((v) => v.type !== 'Trailer' && v.type !== 'Teaser').length;
        return { ...cat, count };
      }).filter((cat) => cat.count > 0 || cat.id === 'all'),
    [videos],
  );

  // Ukur posisi indikator pil merah untuk kategori aktif
  useLayoutEffect(() => {
    const container = tabContainerRef.current;
    if (!container || videos.length <= 1) return undefined;

    const updateIndicator = () => {
      const activeBtn = tabRefs.current[selectedCategory];
      if (!activeBtn) return;
      setTabIndicator({
        left: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
        ready: true,
      });
    };

    updateIndicator();

    let observer;
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(updateIndicator);
      observer.observe(container);
    } else {
      window.addEventListener('resize', updateIndicator);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      } else {
        window.removeEventListener('resize', updateIndicator);
      }
    };
  }, [selectedCategory, availableCategories, videos.length]);

  const activeVideo = useMemo(
    () => videos.find((v) => v.key === activeVideoKey) || videos[0] || null,
    [videos, activeVideoKey],
  );

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'all') return videos;
    if (selectedCategory === 'Trailer') return videos.filter((v) => v.type === 'Trailer');
    if (selectedCategory === 'Teaser') return videos.filter((v) => v.type === 'Teaser');
    return videos.filter((v) => v.type !== 'Trailer' && v.type !== 'Teaser');
  }, [videos, selectedCategory]);

  const visibleVideos = useMemo(() => filteredVideos.slice(0, 12), [filteredVideos]);

  const { ref, isLeftEnd, isRightEnd, update, scrollBy } = useCarouselScroll(
    visibleVideos.length,
  );

  // Hitung ulang panah kiri/kanan setiap kali hasil filter berubah di DOM
  useEffect(() => {
    const rafId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(rafId);
  }, [selectedCategory, visibleVideos.length, update]);

  // Kembalikan carousel ke awal secara instan saat kategori berubah
  const handleCategoryChange = (catId) => {
    if (catId === selectedCategory) return;
    setSelectedCategory(catId);
    if (ref.current) {
      ref.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  // Gulir otomatis ke pemutar video saat dibuka via tombol "Play Trailer"
  useEffect(() => {
    if (!shouldAutoPlay) return undefined;
    const timer = window.setTimeout(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [shouldAutoPlay]);

  const iframeSrc = useMemo(() => {
    const params = new URLSearchParams({ rel: '0' });
    if (hasSwitchedClip) {
      params.set('autoplay', '1');
    } else if (shouldAutoPlay) {
      params.set('autoplay', '1');
      params.set('mute', '1');
    }
    return `https://www.youtube-nocookie.com/embed/${activeVideoKey}?${params.toString()}`;
  }, [activeVideoKey, hasSwitchedClip, shouldAutoPlay]);

  return (
    <section
      id="video-player-section"
      ref={sectionRef}
      className={`mb-12 scroll-mt-36 relative ${isTheaterMode ? 'z-40' : ''}`}
    >
      <div style={{ '--stagger-index': 3 }} className="animate-card-reveal">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <SectionHeading
            badge={videos.length > 1 ? `${videos.length} video` : undefined}
            className="mb-0"
          >
            Trailer &amp; Klip Video
          </SectionHeading>

          <div className="flex items-center gap-2">
            {isTheaterMode && (
              <span className="hidden sm:inline-block text-[11px] text-slate-400">
                Tekan Esc untuk keluar
              </span>
            )}
            <button
              type="button"
              aria-pressed={isTheaterMode}
              onClick={toggleTheater}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border active:scale-95 transition-all ${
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
        </div>

        <div
          className={`aspect-video rounded-2xl overflow-hidden shadow-2xl border bg-[#090D16] transition-all duration-300 ${
            isTheaterMode ? 'border-white/25 ring-2 ring-red-500/30' : 'border-white/10'
          }`}
        >
          <iframe
            key={activeVideoKey}
            className="w-full h-full"
            src={iframeSrc}
            title={activeVideo?.name ? `${title} — ${activeVideo.name}` : `${title} Video Player`}
            loading={shouldAutoPlay ? 'eager' : 'lazy'}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        {activeVideo && (
          <div className="mt-2.5 flex items-center justify-between gap-3 px-1">
            <p className="text-xs sm:text-sm font-medium text-slate-300 truncate">
              {activeVideo.name}
            </p>
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-400">
              {activeVideo.type}
              {activeVideo.official ? ' • Resmi' : ''}
            </span>
          </div>
        )}

        {/* Filter Kategori Video dengan Sliding Indicator & Carousel Beranimasi */}
        {videos.length > 1 && (
          <div className="mt-4">
            <div className="overflow-x-auto scrollbar-hide pb-2">
              <div ref={tabContainerRef} className="relative inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${tabIndicator.left}px)`,
                    width: `${tabIndicator.width}px`,
                  }}
                  className={`absolute top-0 bottom-0 left-0 rounded-full bg-gradient-to-r from-red-600 to-rose-600 shadow-sm shadow-red-600/25 pointer-events-none transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    tabIndicator.ready ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {availableCategories.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      ref={(el) => {
                        tabRefs.current[cat.id] = el;
                      }}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleCategoryChange(cat.id)}
                      className={`relative z-10 px-3 py-1 rounded-full text-xs font-semibold border transition-colors duration-300 active:scale-95 shrink-0 tabular-nums ${
                        isActive
                          ? 'text-white border-transparent'
                          : 'bg-[#111827]/90 text-slate-300 hover:text-white border-white/10 hover:border-white/25'
                      }`}
                    >
                      {cat.label} ({cat.count})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative flex items-center mt-2">
              {!isLeftEnd && (
                <button
                  type="button"
                  onClick={() => scrollBy(-320)}
                  aria-label="Geser klip ke kiri"
                  className="absolute left-0 sm:-left-3 z-20 bg-[#090D16]/90 hover:bg-red-600 text-white p-1.5 rounded-full border border-white/15 shadow-lg backdrop-blur-md active:scale-95 transition-all"
                >
                  <HiChevronLeft className="w-5 h-5" />
                </button>
              )}

              <div
                ref={ref}
                onScroll={update}
                className="overflow-x-auto scrollbar-hide py-1 w-full"
              >
                <div key={selectedCategory} className="flex gap-3 w-max">
                  {visibleVideos.map((vid, idx) => {
                    const isSelected = vid.key === activeVideoKey;
                    return (
                      <button
                        key={`${selectedCategory}-${vid.id || vid.key}`}
                        type="button"
                        aria-pressed={isSelected}
                        style={{ '--stagger-index': Math.min(idx, 5) }}
                        onClick={() => {
                          setActiveVideoKey(vid.key);
                          setHasSwitchedClip(true);
                        }}
                        className={`w-44 shrink-0 text-left rounded-xl overflow-hidden border transition-all duration-200 bg-[#111827]/90 group animate-card-reveal ${
                          isSelected
                            ? 'border-red-500 ring-1 ring-red-500'
                            : 'border-white/10 hover:border-white/25 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <div className="aspect-video relative bg-[#090D16] overflow-hidden">
                          <img
                            src={`https://img.youtube.com/vi/${vid.key}/mqdefault.jpg`}
                            alt={vid.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            {isSelected ? (
                              <span className="px-2 py-0.5 rounded-full bg-red-600 text-[10px] font-bold text-white shadow">
                                Diputar
                              </span>
                            ) : (
                              <span className="p-1.5 rounded-full bg-[#090D16]/85 text-white border border-white/15 group-hover:bg-red-600 transition-colors">
                                <HiPlay className="w-4 h-4" />
                              </span>
                            )}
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
              </div>

              {!isRightEnd && (
                <button
                  type="button"
                  onClick={() => scrollBy(320)}
                  aria-label="Geser klip ke kanan"
                  className="absolute right-0 sm:-right-3 z-20 bg-[#090D16]/90 hover:bg-red-600 text-white p-1.5 rounded-full border border-white/15 shadow-lg backdrop-blur-md active:scale-95 transition-all"
                >
                  <HiChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default TrailerPlayer;