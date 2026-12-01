import React from 'react';
import ZeroQueryPanel from './ZeroQueryPanel';
import SearchResults from './SearchResults';

// Dropdown pencarian (versi desktop mengambang, versi mobile menyatu di panel)
const SearchDropdown = ({
  isMobile = false,
  show,
  searchTerm,
  isSearching,
  searchError,
  mediaResults,
  personResults,
  trendingQuick,
  searchHistory,
  onPickHistory,
  onRemoveHistoryItem,
  onClearHistory,
  onSelectTrending,
  onSelectMedia,
  onSelectPerson,
  onSubmitAll,
}) => {
  if (!show && !isMobile) return null;

  const trimmed = searchTerm.trim();
  const hasAnyResult = mediaResults.length > 0 || personResults.length > 0;

  return (
    <div
      className={`${
        isMobile
          ? 'mt-2.5 w-full bg-slate-900 border border-slate-700/80 rounded-2xl shadow-xl overflow-hidden'
          : 'absolute right-0 mt-2 w-[26rem] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden z-50'
      }`}
    >
      {!trimmed ? (
        <ZeroQueryPanel
          searchHistory={searchHistory}
          trendingQuick={trendingQuick}
          onPickHistory={onPickHistory}
          onRemoveHistoryItem={onRemoveHistoryItem}
          onClearHistory={onClearHistory}
          onSelectTrending={onSelectTrending}
        />
      ) : isSearching ? (
        <div className="p-5 text-center text-xs text-slate-400">Mencari tayangan & pemeran...</div>
      ) : searchError ? (
        <div className="p-4 text-center text-xs text-red-400">{searchError}</div>
      ) : hasAnyResult ? (
        <SearchResults
          searchTerm={searchTerm}
          mediaResults={mediaResults}
          personResults={personResults}
          onSelectMedia={onSelectMedia}
          onSelectPerson={onSelectPerson}
          onSubmitAll={onSubmitAll}
        />
      ) : (
        <div className="p-5 text-center text-xs text-slate-400">
          Tidak ditemukan tayangan maupun pemeran untuk "{searchTerm}"
        </div>
      )}
    </div>
  );
};

export default SearchDropdown;
