import React from 'react';
import { HiStar } from 'react-icons/hi2';
import { getDisplayTitle } from '../../utils/title';
import PosterImage from '../PosterImage';

const MediaResultItem = ({ item, onSelect }) => {
  const isTv = item.media_type === 'tv';
  const displayTitle = getDisplayTitle(item);
  const rawDate = item.release_date || item.first_air_date;
  const year = rawDate ? rawDate.split('-')[0] : 'TBA';

  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full flex items-center gap-3 p-3 hover:bg-slate-800/80 transition-colors text-left"
    >
      <PosterImage
        path={item.poster_path}
        title={displayTitle}
        size="w92"
        showTitle={false}
        className="w-10 h-14 object-cover rounded-lg bg-slate-800 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white truncate">{displayTitle}</p>
        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
              isTv
                ? 'bg-red-600/20 text-red-400 border border-red-500/30'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}
          >
            {isTv ? 'Serial TV' : 'Film'}
          </span>
          <span>{year}</span>
          <span>•</span>
          <span className="flex items-center gap-1 text-amber-400 font-medium">
            <HiStar className="w-3.5 h-3.5" />
            {item.vote_average ? item.vote_average.toFixed(1) : 'N/A'}
          </span>
        </div>
      </div>
    </button>
  );
};

export default MediaResultItem;
