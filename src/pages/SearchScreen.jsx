import React from 'react';
import { useNavigate } from 'react-router-dom';
import useSearchCatalog from '../hooks/useSearchCatalog';
import useRandomPick from '../hooks/useRandomPick';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchHeader from '../components/search/SearchHeader';
import FilterBar from '../components/search/FilterBar';
import CatalogSkeleton from '../components/search/CatalogSkeleton';
import PersonGrid from '../components/search/PersonGrid';
import MediaGrid from '../components/search/MediaGrid';
import Pagination from '../components/search/Pagination';
import EmptyResults from '../components/search/EmptyResults';
import RandomPickModal from '../components/search/RandomPickModal';

const SearchScreen = () => {
  const navigate = useNavigate();
  const search = useSearchCatalog();
  const { mediaType, loading, items, totalPages } = search;

  const { randomPick, isPickingRandom, randomize, clearRandomPick } = useRandomPick({
    mediaType,
    selectedGenre: search.selectedGenre,
    selectedYear: search.selectedYear,
    minRating: search.minRating,
  });

  const handleViewRandomPick = () => {
    const targetPath =
      randomPick.media_type === 'tv' ? `/tv/${randomPick.id}` : `/movie/${randomPick.id}`;
    clearRandomPick();
    navigate(targetPath);
  };

  const catalogKey = `${mediaType}-${search.page}-${search.selectedGenre}-${search.selectedYear}-${search.minRating}-${search.sortBy}-${search.activeQuery}`;

  return (
    <div className="bg-[#090D16] min-h-screen text-[#F1F5F9] flex flex-col relative overflow-x-hidden">
      {/* Subtle Ambient Top Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-red-950/20 via-[#090D16]/60 to-transparent"
      />

      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-16 relative z-10">
        <SearchHeader
          pageHeading={search.pageHeading}
          loading={loading}
          typeLabel={search.typeLabel}
          itemCount={items.length}
          totalResults={search.totalResults}
          showRandomizer={mediaType !== 'person'}
          isPickingRandom={isPickingRandom}
          onRandomize={randomize}
        />

        {/* Panel Kontrol Terpadu & Minimalis */}
        <FilterBar
          mediaType={mediaType}
          onSwitchMediaType={search.switchMediaType}
          genres={search.genres}
          selectedGenre={search.selectedGenre}
          selectedYear={search.selectedYear}
          minRating={search.minRating}
          sortBy={search.sortBy}
          sortDisabled={Boolean(search.activeQuery.trim())}
          activeQuery={search.activeQuery}
          onClearQuery={search.clearQuery}
          onGenreChange={search.changeGenre}
          onYearChange={search.changeYear}
          onRatingChange={search.changeMinRating}
          onSortChange={search.changeSortBy}
          onReset={search.resetFilters}
        />

        {/* Hasil Katalog: skeleton saat memuat, animasi panel & kartu beruntun saat data siap */}
        {loading ? (
          <CatalogSkeleton />
        ) : (
          <div key={catalogKey} className="animate-panel-enter">
            {items.length > 0 ? (
              <>
                {mediaType === 'person' ? (
                  <PersonGrid people={items} stagger />
                ) : (
                  <MediaGrid items={items} mediaType={mediaType} stagger />
                )}

                {totalPages > 1 && (
                  <Pagination
                    page={search.page}
                    totalPages={totalPages}
                    onPrev={search.goToPreviousPage}
                    onNext={search.goToNextPage}
                  />
                )}
              </>
            ) : (
              <EmptyResults typeLabel={search.typeLabel} onReset={search.resetFilters} />
            )}
          </div>
        )}
      </main>

      {randomPick && (
        <RandomPickModal
          pick={randomPick}
          isPicking={isPickingRandom}
          onClose={clearRandomPick}
          onRandomizeAgain={randomize}
          onViewDetail={handleViewRandomPick}
        />
      )}

      <Footer />
    </div>
  );
};

export default SearchScreen;