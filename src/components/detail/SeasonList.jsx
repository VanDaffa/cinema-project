import React, { useMemo, useState } from 'react';
import { HiChevronDown, HiStar } from 'react-icons/hi2';
import SectionHeading from './SectionHeading';
import PosterImage from '../PosterImage';

// Daftar season khusus serial TV (dengan tombol expand/collapse jika > 4 season)
const SeasonList = ({ seasons, fallbackPosterPath }) => {
  const [expanded, setExpanded] = useState(false);

  // Urutkan season reguler (1, 2, 3...) terlebih dahulu, taruh "Specials" (0) di akhir
  const sortedSeasons = useMemo(
    () =>
      [...seasons].sort((a, b) => {
        const numA = a.season_number ?? 9999;
        const numB = b.season_number ?? 9999;
        if (numA === 0 && numB !== 0) return 1;
        if (numB === 0 && numA !== 0) return -1;
        return numA - numB;
      }),
    [seasons],
  );

  const hasMore = sortedSeasons.length > 4;
  const visibleSeasons = expanded || !hasMore ? sortedSeasons : sortedSeasons.slice(0, 4);

  return (
    <section style={{ '--stagger-index': 4 }} className="mb-12 animate-card-reveal">
      <SectionHeading
        badge={`${sortedSeasons.length} season`}
        rightSlot={
          hasMore ? (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <span>{expanded ? 'Ringkas' : `Lihat Semua (${sortedSeasons.length})`}</span>
              <HiChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-300 ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          ) : null
        }
        className="mb-5"
      >
        Daftar Season
      </SectionHeading>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {visibleSeasons.map((season, idx) => {
          const isSpecial = season.season_number === 0;
          return (
            <div
              key={season.id}
              style={{ '--stagger-index': Math.min(idx, 7) }}
              className="flex gap-4 bg-[#111827]/80 hover:bg-[#111827] border border-white/10 hover:border-white/20 rounded-2xl p-3.5 items-center transition-colors animate-card-reveal"
            >
              <PosterImage
                path={season.poster_path || fallbackPosterPath}
                title={season.name}
                size="w300"
                showTitle={false}
                className="w-16 h-24 object-cover rounded-xl bg-[#090D16] shrink-0 border border-white/10"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-[#F1F5F9] truncate">
                    {season.name}
                  </h3>
                  {isSpecial && (
                    <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300">
                      Spesial
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 mt-1 tabular-nums">
                  <span>{season.air_date ? season.air_date.slice(0, 4) : 'TBA'}</span>
                  <span>•</span>
                  <span className="text-slate-200 font-semibold">
                    {season.episode_count} Episode
                  </span>
                  {season.vote_average > 0 && (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                        <HiStar className="w-3 h-3" />
                        {season.vote_average.toFixed(1)}
                      </span>
                    </>
                  )}
                </div>
                {season.overview && (
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                    {season.overview}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default SeasonList;