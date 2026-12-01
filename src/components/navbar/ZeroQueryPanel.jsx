import React from 'react';
import { HiXMark, HiClock, HiFire } from 'react-icons/hi2';
import { getDisplayTitle } from '../../utils/title';

// Tampilan awal dropdown (belum mengetik): riwayat pencarian + trending hari ini
const ZeroQueryPanel = ({
  searchHistory,
  trendingQuick,
  onPickHistory,
  onRemoveHistoryItem,
  onClearHistory,
  onSelectTrending,
}) => (
  <div className="max-h-[26rem] overflow-y-auto divide-y divide-slate-800/80">
    {searchHistory.length > 0 && (
      <div className="p-3.5">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <HiClock className="w-3.5 h-3.5" />
            <span>Pencarian Terakhir</span>
          </span>
          <button
            type="button"
            onClick={onClearHistory}
            className="text-[11px] text-slate-400 hover:text-red-400 transition-colors"
          >
            Hapus Semua
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {searchHistory.map((term) => (
            <div
              key={term}
              className="inline-flex items-center bg-slate-800 hover:bg-slate-700/90 border border-slate-700 rounded-full text-xs text-slate-200 transition-colors"
            >
              <button
                type="button"
                onClick={() => onPickHistory(term)}
                className="pl-3 pr-1.5 py-1.5 text-left"
              >
                {term}
              </button>
              <button
                type="button"
                onClick={() => onRemoveHistoryItem(term)}
                aria-label={`Hapus ${term}`}
                className="pr-2.5 pl-1 py-1.5 text-slate-400 hover:text-red-400"
              >
                <HiXMark className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    )}

    {trendingQuick.length > 0 && (
      <div className="p-3.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-2 px-1">
          <HiFire className="w-3.5 h-3.5" />
          <span>Trending Hari Ini</span>
        </span>
        <div className="space-y-1">
          {trendingQuick.map((item) => {
            const isTv = item.media_type === 'tv';
            const displayTitle = getDisplayTitle(item);
            return (
              <button
                key={`${item.media_type}_${item.id}`}
                type="button"
                onClick={() => onSelectTrending(item)}
                className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-slate-800/80 transition-colors text-left"
              >
                <span className="text-xs sm:text-sm font-medium text-slate-200 truncate">
                  {displayTitle}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                    isTv
                      ? 'bg-red-600/20 text-red-400 border border-red-500/30'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {isTv ? 'TV' : 'Film'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    )}

    {searchHistory.length === 0 && trendingQuick.length === 0 && (
      <div className="p-4 text-center text-xs text-slate-400">
        Ketik judul film, serial TV, atau nama aktor & aktris...
      </div>
    )}
  </div>
);

export default ZeroQueryPanel;
