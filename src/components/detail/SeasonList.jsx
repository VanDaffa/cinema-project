import React, { useState } from 'react';
import SectionHeading from './SectionHeading';
import PosterImage from '../PosterImage';

// Daftar season khusus serial TV (dengan tombol expand/collapse jika > 4 season)
const SeasonList = ({ seasons, fallbackPosterPath }) => {
  const [expanded, setExpanded] = useState(false);
  const hasMore = seasons.length > 4;
  const visibleSeasons = expanded || !hasMore ? seasons : seasons.slice(0, 4);

  return (
    <section className="mb-12">
      <div className="flex items-center justify-between gap-3 mb-5">
        <SectionHeading className="mb-0">Daftar Season ({seasons.length})</SectionHeading>
        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-semibold text-red-400 hover:text-red-300 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 transition-colors"
          >
            {expanded ? 'Tampilkan Lebih Ringkas' : `Lihat Semua (${seasons.length})`}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {visibleSeasons.map((season) => (
          <div
            key={season.id}
            className="flex gap-4 bg-[#111827]/80 border border-white/10 rounded-2xl p-3.5 items-center"
          >
            <PosterImage
              path={season.poster_path || fallbackPosterPath}
              title={season.name}
              size="w300"
              showTitle={false}
              className="w-16 h-24 object-cover rounded-xl bg-[#090D16] shrink-0 border border-white/10"
            />
            <div className="min-w-0 flex-1">
              <h3 className="text-sm sm:text-base font-bold text-[#F1F5F9] truncate">
                {season.name}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {season.air_date ? season.air_date.slice(0, 4) : 'TBA'} •{' '}
                <span className="text-slate-200 font-semibold">{season.episode_count} Episode</span>
              </p>
              {season.overview && (
                <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                  {season.overview}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SeasonList;
