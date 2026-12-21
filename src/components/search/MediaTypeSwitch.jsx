import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HiFilm, HiTv, HiUsers } from 'react-icons/hi2';

const CATEGORIES = [
  { id: 'movie', label: 'Film', icon: HiFilm },
  { id: 'tv', label: 'Serial TV', icon: HiTv },
  { id: 'person', label: 'Pemeran', icon: HiUsers },
];

// Sakelar 3 kategori dengan indikator latar meluncur (sliding pill) yang halus
const MediaTypeSwitch = ({ mediaType, onSwitch }) => {
  const containerRef = useRef(null);
  const tabRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  const updateIndicator = useCallback(() => {
    const activeEl = tabRefs.current[mediaType];
    if (!activeEl) return;

    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true,
    });
  }, [mediaType]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(updateIndicator);
    observer.observe(container);
    return () => observer.disconnect();
  }, [updateIndicator]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Kategori Katalog"
      className="relative inline-flex p-1 rounded-xl bg-[#090D16]/90 border border-white/10 shrink-0 self-start"
    >
      {/* Indikator aktif yang meluncur di belakang tab */}
      <span
        aria-hidden="true"
        style={{
          transform: `translate3d(${indicator.left}px, 0, 0)`,
          width: `${indicator.width}px`,
          opacity: indicator.ready ? 1 : 0,
        }}
        className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg bg-gradient-to-r from-red-600 to-rose-600 shadow-md shadow-red-600/25 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
      />

      {CATEGORIES.map(({ id, label, icon: Icon }) => {
        const isActive = mediaType === id;
        return (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSwitch(id)}
            className={`relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors duration-300 active:scale-[0.97] ${
              isActive ? 'text-white' : 'text-slate-400 hover:text-[#F1F5F9]'
            }`}
          >
            <Icon
              className={`w-4 h-4 transition-transform duration-300 ${
                isActive ? 'scale-105 text-white' : ''
              }`}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default MediaTypeSwitch;