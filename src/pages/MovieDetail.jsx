import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useSearchParams } from 'react-router-dom';
import { getDisplayTitle, getSecondaryTitle } from '../utils/title';
import { useAuth } from '../context/AuthContext';
import useMediaDetail from '../hooks/useMediaDetail';
import useJournal from '../hooks/useJournal';
import useWindowScrolled from '../hooks/useWindowScrolled';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PosterImage from '../components/PosterImage';
import DetailSkeleton from '../components/detail/DetailSkeleton';
import DetailNotFound from '../components/detail/DetailNotFound';
import DetailHero from '../components/detail/DetailHero';
import HeroActions from '../components/detail/HeroActions';
import Synopsis from '../components/detail/Synopsis';
import TrailerPlayer from '../components/detail/TrailerPlayer';
import SeasonList from '../components/detail/SeasonList';
import CastCarousel from '../components/detail/CastCarousel';
import JournalPanel from '../components/detail/JournalPanel';
import WhereToWatch from '../components/detail/WhereToWatch';
import ProductionInfo from '../components/detail/ProductionInfo';
import { CollectionSection, RecommendationSection } from '../components/detail/RelatedSections';
import { HiPlay, HiPlus, HiCheck, HiCheckCircle, HiStar } from 'react-icons/hi2';

const MovieDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const showStickyBar = useWindowScrolled(420);
  const [isTheaterMode, setIsTheaterMode] = useState(false);

  const mediaType = location.pathname.startsWith('/tv/') ? 'tv' : 'movie';
  const shouldAutoPlay = searchParams.get('play') === 'true';

  const { user } = useAuth();
  const {
    loading,
    detail,
    cast,
    videos,
    mainTrailerKey,
    recommendations,
    collectionData,
    watchProviders,
  } = useMediaDetail(mediaType, id);

  // Lompat instan ke atas halaman tanpa bentrok dengan CSS scroll-behavior: smooth global
  useEffect(() => {
    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    htmlEl.style.scrollBehavior = prevBehavior;
    setIsTheaterMode(false);
  }, [id, mediaType]);

  // Tutup Theater Mode dengan tombol Escape
  useEffect(() => {
    if (!isTheaterMode) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsTheaterMode(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTheaterMode]);

  const title = getDisplayTitle(detail);
  const releaseDate = detail?.release_date || detail?.first_air_date || '';
  const releaseYear = releaseDate ? releaseDate.slice(0, 4) : 'TBA';
  const secondaryTitle = getSecondaryTitle(detail);
  const localizedTitle = detail?.localizedTitle || '';
  const normalizeText = (val) => val.trim().toLowerCase();
  const showLocalizedTitle =
    localizedTitle &&
    normalizeText(localizedTitle) !== normalizeText(title) &&
    normalizeText(localizedTitle) !== normalizeText(secondaryTitle);

  // Perbarui judul tab browser saat detail tayangan berhasil dimuat
  useEffect(() => {
    if (!detail?.id || !title) return undefined;
    const previousTitle = document.title;
    document.title = `${title}${releaseYear !== 'TBA' ? ` (${releaseYear})` : ''} — CINEMAXII`;
    return () => {
      document.title = previousTitle;
    };
  }, [detail?.id, title, releaseYear]);

  const journal = useJournal({ detail, mediaType, title, releaseDate });

  if (loading) return <DetailSkeleton />;
  if (!detail) return <DetailNotFound />;

  const validSeasons =
    mediaType === 'tv' ? (detail.seasons || []).filter((s) => s.episode_count > 0) : [];
  const isStickyVisible = showStickyBar && !isTheaterMode;

  return (
    <div className="bg-[#090D16] min-h-screen text-[#F1F5F9] flex flex-col relative">
      <Navbar />

      {/* Theater Mode Dim-Lights Backdrop Overlay */}
      {isTheaterMode && (
        <div
          onClick={() => setIsTheaterMode(false)}
          aria-hidden="true"
          className="fixed inset-0 bg-black/80 backdrop-blur-[2px] z-30 transition-opacity duration-300"
        />
      )}

      {/* Sticky Quick-Action Sub-Bar */}
      <div
        aria-hidden={!isStickyVisible}
        className={`fixed top-16 inset-x-0 z-40 bg-[#090D16]/90 backdrop-blur-xl border-b border-white/10 shadow-2xl shadow-black/50 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isStickyVisible
            ? 'translate-y-0 opacity-100'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <PosterImage
              path={detail.poster_path}
              title={title}
              size="w92"
              showTitle={false}
              className="w-7 h-10 object-cover rounded-md border border-white/15 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#F1F5F9] truncate">{title}</p>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                <span>{releaseYear}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                  <HiStar className="w-3 h-3" />
                  {detail.vote_average ? detail.vote_average.toFixed(1) : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {mainTrailerKey && (
              <a
                href="#video-player-section"
                tabIndex={isStickyVisible ? 0 : -1}
                aria-label="Loncat ke trailer"
                title="Tonton Trailer"
                className="inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-semibold h-8 px-2.5 sm:px-3.5 rounded-full active:scale-95 transition-all"
              >
                <HiPlay className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Trailer</span>
              </a>
            )}
            <button
              type="button"
              onClick={journal.toggleWatchlist}
              disabled={journal.isSaving}
              tabIndex={isStickyVisible ? 0 : -1}
              aria-pressed={journal.journalStatus === 'watchlist'}
              aria-label={
                journal.journalStatus === 'watchlist' ? 'Di Watchlist' : 'Tambah ke Watchlist'
              }
              title={
                journal.journalStatus === 'watchlist' ? 'Di Watchlist' : 'Tambah ke Watchlist'
              }
              className={`inline-flex items-center justify-center gap-1.5 h-8 px-2.5 sm:px-3.5 rounded-full text-xs font-semibold border active:scale-95 transition-all disabled:opacity-60 disabled:cursor-wait ${
                journal.journalStatus === 'watchlist'
                  ? 'bg-red-600/20 border-red-500/50 text-red-300'
                  : 'bg-white/5 border-white/15 text-[#F1F5F9] hover:bg-white/10'
              }`}
            >
              {journal.journalStatus === 'watchlist' ? (
                <>
                  <HiCheck className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span className="hidden sm:inline">Di Watchlist</span>
                </>
              ) : (
                <>
                  <HiPlus className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Watchlist</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={journal.markAsWatched}
              disabled={journal.isSaving}
              tabIndex={isStickyVisible ? 0 : -1}
              aria-pressed={journal.journalStatus === 'watched'}
              aria-label={
                journal.journalStatus === 'watched' ? 'Sudah Ditonton' : 'Tandai Selesai'
              }
              title={journal.journalStatus === 'watched' ? 'Sudah Ditonton' : 'Tandai Selesai'}
              className={`inline-flex items-center justify-center gap-1.5 h-8 px-2.5 sm:px-3.5 rounded-full text-xs font-semibold border active:scale-95 transition-all disabled:opacity-60 disabled:cursor-wait ${
                journal.journalStatus === 'watched'
                  ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-white/5 border-white/15 text-[#F1F5F9] hover:bg-white/10'
              }`}
            >
              <HiCheckCircle
                className={`w-3.5 h-3.5 shrink-0 ${
                  journal.journalStatus === 'watched' ? 'text-emerald-400' : 'text-slate-400'
                }`}
              />
              <span className="hidden md:inline">
                {journal.journalStatus === 'watched' ? 'Sudah Ditonton' : 'Selesai'}
              </span>
            </button>
          </div>
        </div>
      </div>

      <DetailHero
        key={`${mediaType}-${detail.id}`}
        detail={detail}
        mediaType={mediaType}
        title={title}
        secondaryTitle={secondaryTitle}
        releaseYear={releaseYear}
      >
        <HeroActions
          hasTrailer={Boolean(mainTrailerKey)}
          journalStatus={journal.journalStatus}
          isSaving={journal.isSaving}
          onToggleWatchlist={journal.toggleWatchlist}
          onMarkAsWatched={journal.markAsWatched}
        />
      </DetailHero>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
          {/* Kolom Kiri */}
          <div className="flex-1 min-w-0">
            <Synopsis detail={detail} />

            {mainTrailerKey && (
              <TrailerPlayer
                key={`${mediaType}-${detail.id}`}
                videos={videos}
                mainTrailerKey={mainTrailerKey}
                title={title}
                shouldAutoPlay={shouldAutoPlay}
                isTheaterMode={isTheaterMode}
                onToggleTheaterMode={() => setIsTheaterMode((prev) => !prev)}
              />
            )}

            {validSeasons.length > 0 && (
              <SeasonList seasons={validSeasons} fallbackPosterPath={detail.poster_path} />
            )}

            {cast.length > 0 && <CastCarousel cast={cast} />}
          </div>

          {/* Kolom Kanan: Jurnal Personal, Platform Streaming & Info Produksi */}
          <aside className="w-full lg:w-80 shrink-0 space-y-6">
            {user && journal.journalStatus && (
              <JournalPanel
                userRating={journal.userRating}
                onRatingChange={journal.setUserRating}
                reviewText={journal.reviewText}
                onReviewChange={journal.setReviewText}
                isSaving={journal.isSaving}
                onSave={journal.saveNotes}
                onClear={journal.clearNotes}
                onRemove={journal.removeFromCollection}
                hasUnsavedChanges={journal.hasUnsavedChanges}
              />
            )}

            <WhereToWatch watchProviders={watchProviders} />

            <ProductionInfo
              detail={detail}
              mediaType={mediaType}
              localizedTitle={showLocalizedTitle ? localizedTitle : ''}
            />
          </aside>
        </div>

        {collectionData && collectionData.parts?.length > 1 && (
          <div className="animate-panel-enter">
            <CollectionSection collection={collectionData} currentId={detail.id} />
          </div>
        )}

        {recommendations.length > 0 && (
          <RecommendationSection items={recommendations} mediaType={mediaType} />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MovieDetail;