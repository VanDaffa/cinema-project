import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { cachedGet } from '../services/tmdb';
import useNearViewport from '../hooks/useNearViewport';
import MovieCard from './MovieCard';
import PosterImage from './PosterImage';
import { getDisplayTitle } from '../utils/title';
import { HiChevronLeft, HiChevronRight, HiStar } from 'react-icons/hi2';

const Row = ({
  title,
  fetchUrl,
  isLargeRow = false,
  isRanked = false,
  variant = 'poster',
  icon = null,
  genreId = '',
  mediaType = '',
  hideViewAll = false,
}) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLeftEnd, setIsLeftEnd] = useState(true);
  const [isRightEnd, setIsRightEnd] = useState(false);

  const sliderRef = useRef(null);
  const [sectionRef, isNear] = useNearViewport();
  const resolvedMediaType =
    mediaType || (fetchUrl?.includes('/tv') ? 'tv' : fetchUrl?.includes('/movie') ? 'movie' : '');

  useEffect(() => {
    if (!isNear) return undefined;
    let isMounted = true;

    async function fetchData() {
      setLoading(true);
      try {
        const request = await cachedGet(fetchUrl);
        const filtered = (request.data.results || []).filter((m) => m.poster_path);
        if (isMounted) {
          setMovies(isRanked ? filtered.slice(0, 10) : filtered);
        }
      } catch (error) {
        console.error(`Gagal memuat baris "${title}":`, error);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [fetchUrl, title, isNear, isRanked]);

  const handleScroll = () => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setIsLeftEnd(scrollLeft <= 2);
    setIsRightEnd(Math.ceil(scrollLeft + clientWidth) >= scrollWidth - 2);
  };

  useEffect(() => {
    handleScroll();
  }, [movies]);

  const slideLeft = () => {
    if (!sliderRef.current) return;
    const distance = sliderRef.current.clientWidth * 0.75;
    sliderRef.current.scrollBy({ left: -distance, behavior: 'smooth' });
  };

  const slideRight = () => {
    if (!sliderRef.current) return;
    const distance = sliderRef.current.clientWidth * 0.75;
    sliderRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  const resolvedGenreId =
    genreId ||
    (() => {
      const match = fetchUrl?.match(/with_genres=(\d+)/);
      return match ? match[1] : '';
    })();

  const searchParams = new URLSearchParams();
  if (resolvedMediaType) searchParams.set('type', resolvedMediaType);
  if (resolvedGenreId) searchParams.set('genre', resolvedGenreId);
  if (title) searchParams.set('title', title);
  const exploreLink = `/search?${searchParams.toString()}`;

  const isLandscape = variant === 'landscape';

  const cardWidthClass = isLandscape
    ? 'w-64 sm:w-72 md:w-80 shrink-0'
    : isLargeRow
      ? 'w-44 sm:w-48 md:w-52 shrink-0'
      : 'w-36 sm:w-40 md:w-44 shrink-0';

  return (
    <section ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-9 relative z-20">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <span className="w-1 h-6 bg-red-600 rounded-full shrink-0" />
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#F1F5F9] flex items-center gap-2">
            {icon && <span className="text-xl">{icon}</span>}
            <span>{title}</span>
          </h2>
          {isRanked && (
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-600/15 border border-red-500/30 text-red-400">
              Top 10
            </span>
          )}
        </div>

        {!hideViewAll && (
          <Link
            to={exploreLink}
            className="text-xs sm:text-sm font-medium text-slate-400 hover:text-red-400 transition-colors shrink-0"
          >
            Lihat Semua &gt;
          </Link>
        )}
      </div>

      <div className="relative flex items-center">
        {!isLeftEnd && movies.length > 0 && (
          <button
            type="button"
            onClick={slideLeft}
            aria-label="Geser ke kiri"
            className="absolute -left-3 sm:-left-4 z-30 bg-[#090D16]/90 hover:bg-red-600 text-white p-2 rounded-full border border-white/15 shadow-xl backdrop-blur-md transition-colors"
          >
            <HiChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          ref={sliderRef}
          onScroll={handleScroll}
          className={`flex items-stretch ${isRanked ? 'gap-5 pl-2 sm:pl-3 pr-2' : 'gap-4'} overflow-x-auto overflow-y-hidden scrollbar-hide pt-4 pb-5 w-full`}
        >
          {loading
            ? Array.from({ length: 7 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`${cardWidthClass} ${
                    isLandscape ? 'aspect-video' : 'aspect-[2/3]'
                  } rounded-2xl bg-[#111827]/80 border border-white/5 animate-pulse`}
                />
              ))
            : movies.map((movie, index) => {
                if (isLandscape) {
                  const itemType =
                    resolvedMediaType ||
                    movie?.media_type ||
                    (movie?.first_air_date && !movie?.release_date ? 'tv' : 'movie');
                  const itemTitle = getDisplayTitle(movie);
                  const releaseYear = (movie?.release_date || movie?.first_air_date || 'TBA').slice(
                    0,
                    4,
                  );
                  const detailPath =
                    itemType === 'tv' ? `/tv/${movie.id}` : `/movie/${movie.id}`;

                  return (
                    <Link
                      key={movie.id}
                      to={detailPath}
                      className={`${cardWidthClass} group relative block rounded-2xl overflow-hidden bg-[#111827] border border-white/10 hover:border-white/25 shadow-xl transition-all duration-300 hover:-translate-y-1`}
                    >
                      <div className="aspect-video w-full relative overflow-hidden bg-[#090D16]">
                        <PosterImage
                          path={movie.backdrop_path || movie.poster_path}
                          title={itemTitle}
                          size="w780"
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/35 to-transparent" />

                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 bg-[#090D16]/85 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded-lg text-xs font-semibold text-amber-400">
                            <HiStar className="w-3.5 h-3.5" />
                            {movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
                          </span>
                          <span className="bg-white/10 backdrop-blur-md border border-white/15 px-2 py-0.5 rounded-lg text-[11px] font-medium text-slate-200">
                            {releaseYear}
                          </span>
                        </div>

                        <div className="absolute inset-x-0 bottom-0 p-3.5">
                          <h3 className="text-sm font-bold text-[#F1F5F9] line-clamp-1 group-hover:text-red-400 transition-colors">
                            {itemTitle}
                          </h3>
                        </div>
                      </div>
                    </Link>
                  );
                }

                if (isRanked) {
                  return (
                    <div key={movie.id} className="flex items-end shrink-0 group/rank">
                      <span
                        aria-hidden="true"
                        className="relative z-20 pointer-events-none text-6xl sm:text-7xl font-black leading-[0.8] tracking-tighter tabular-nums select-none -mr-3.5 sm:-mr-4 text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-200 to-slate-400 [-webkit-text-stroke:1.5px_rgba(9,13,22,0.9)] drop-shadow-[0_4px_10px_rgba(0,0,0,0.95)] group-hover/rank:from-red-400 group-hover/rank:via-red-500 group-hover/rank:to-rose-700 transition-all duration-300"
                      >
                        {index + 1}
                      </span>
                      <div className={`${cardWidthClass} relative z-10`}>
                        <MovieCard movie={movie} mediaTypeOverride={resolvedMediaType} isRanked />
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={movie.id} className={cardWidthClass}>
                    <MovieCard movie={movie} mediaTypeOverride={resolvedMediaType} />
                  </div>
                );
              })}
        </div>

        {!isRightEnd && movies.length > 0 && (
          <button
            type="button"
            onClick={slideRight}
            aria-label="Geser ke kanan"
            className="absolute -right-3 sm:-right-4 z-30 bg-[#090D16]/90 hover:bg-red-600 text-white p-2 rounded-full border border-white/15 shadow-xl backdrop-blur-md transition-colors"
          >
            <HiChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </section>
  );
};

export default Row;
