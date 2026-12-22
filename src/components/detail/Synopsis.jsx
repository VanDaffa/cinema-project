import React, { useLayoutEffect, useRef, useState } from 'react';
import { HiChevronDown, HiInformationCircle } from 'react-icons/hi2';
import SectionHeading from './SectionHeading';

const COLLAPSED_LINES = 5;

const Synopsis = ({ detail }) => {
  const overview = detail.overview || '';
  const isEnglishFallback = detail.overviewLanguage === 'en';
  const contentRef = useRef(null);

  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [heights, setHeights] = useState({ collapsed: 122, full: 0 });

  // Reset saat pindah tayangan
  useLayoutEffect(() => {
    setExpanded(false);
  }, [detail?.id, overview]);

  // Ukur tinggi 5 baris & tinggi penuh secara presisi agar animasi max-height mulus
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el || !overview) {
      setIsOverflowing(false);
      return undefined;
    }

    const measure = () => {
      const computed = window.getComputedStyle(el);
      const lineHeight = parseFloat(computed.lineHeight) || 24;
      const collapsed = Math.round(lineHeight * COLLAPSED_LINES);
      const full = el.scrollHeight;

      setHeights({ collapsed, full });
      setIsOverflowing(full > collapsed + 8);
    };

    measure();

    let observer;
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    } else {
      window.addEventListener('resize', measure);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      } else {
        window.removeEventListener('resize', measure);
      }
    };
  }, [overview]);

  const showFooter = isOverflowing || isEnglishFallback;

  return (
    <section
      style={{ '--stagger-index': 2 }}
      className="mb-10 animate-card-reveal"
    >
      <SectionHeading className="mb-4">Sinopsis</SectionHeading>

      <div className="bg-[#111827]/90 backdrop-blur-md border border-white/[0.08] rounded-2xl p-5 sm:p-6 shadow-lg shadow-black/25">
        <div
          style={
            isOverflowing
              ? { maxHeight: `${expanded ? heights.full : heights.collapsed}px` }
              : undefined
          }
          className="relative overflow-hidden transition-[max-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        >
          <p
            id="synopsis-content"
            ref={contentRef}
            className="text-slate-300 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line"
          >
            {overview || 'Sinopsis belum tersedia untuk tayangan ini.'}
          </p>

          {isOverflowing && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#101725] via-[#101725]/80 to-transparent transition-opacity duration-500 ease-out ${
                expanded ? 'opacity-0' : 'opacity-100'
              }`}
            />
          )}
        </div>

        {showFooter && (
          <div className="mt-4 pt-3.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
            {isOverflowing && (
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls="synopsis-content"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 whitespace-nowrap shrink-0 active:scale-95 transition-all"
              >
                <span>{expanded ? 'Tampilkan ringkas' : 'Baca selengkapnya'}</span>
                <HiChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${
                    expanded ? 'rotate-180' : ''
                  }`}
                />
              </button>
            )}

            {isEnglishFallback && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] sm:text-xs text-slate-400 leading-snug">
                <HiInformationCircle className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  Sinopsis bahasa Indonesia belum tersedia, menampilkan versi bahasa Inggris.
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default Synopsis;