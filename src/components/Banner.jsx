import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import { cachedGet, requests, tmdbService } from '../services/tmdb';
import { getDisplayTitle } from '../utils/title';
import { tmdbImageUrl, tmdbSrcSet } from '../utils/tmdbImage';

import {
  HiPlay,
  HiInformationCircle,
  HiStar,
  HiChevronLeft,
  HiChevronRight,
  HiSparkles,
  HiFilm,
  HiArrowPath,
} from 'react-icons/hi2';

import 'swiper/css';
import 'swiper/css/effect-fade';

// Placeholder backdrop saat gambar lambat dimuat atau gagal pada koneksi lambat
const HeroBackdrop = ({ path, priority = false }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [path]);

  const showPlaceholder = !path || !isLoaded || hasError;

  return (
    <>
      {showPlaceholder && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#131B2E] via-[#0B1120] to-[#090D16] flex items-center justify-end pr-8 sm:pr-16 lg:pr-28"
        >
          <div className="relative flex flex-col items-center justify-center text-slate-600/50">
            <div className="w-40 h-40 sm:w-56 sm:h-56 rounded-full bg-red-600/10 blur-3xl absolute" />
            <HiFilm
              className={`w-20 h-20 sm:w-28 sm:h-28 text-slate-600/45 ${
                !hasError && path ? 'animate-pulse' : ''
              }`}
            />
          </div>
        </div>
      )}

      {path && !hasError && (
        <img
          src={tmdbImageUrl(path, 'w1280')}
          srcSet={tmdbSrcSet(path, [
            ['w780', 780],
            ['w1280', 1280],
            ['original', 2560],
          ])}
          sizes="100vw"
          alt=""
          fetchpriority={priority ? 'high' : 'low'}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center scale-[1.01] transition-opacity duration-700 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </>
  );
};

const Banner = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef(null);

  const fetchTrendingBanner = useCallback(async (isMountedCheck = () => true) => {
    setLoading(true);
    try {
      const request = await cachedGet(requests.fetchTrending);
      const filtered = (request.data.results || [])
        .filter((item) => item.media_type !== 'person' && (item.title || item.name))
        .slice(0, 5);
      if (isMountedCheck()) {
        setMovies(filtered);
        setActiveIndex(0);
      }
    } catch (error) {
      console.error('Gagal memuat banner trending:', error);
      if (isMountedCheck()) {
        setMovies([]);
      }
    } finally {
      if (isMountedCheck()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchTrendingBanner(() => isMounted);
    return () => {
      isMounted = false;
    };
  }, [fetchTrendingBanner]);

  // Sinopsis bahasa Indonesia per tayangan. undefined = belum siap; string = siap (boleh kosong).
  const [localizedOverviews, setLocalizedOverviews] = useState({});
  const requestedRef = useRef(new Set());
  const keyOf = (movie) => `${movie.media_type || 'item'}_${movie.id}`;

  const loadOverview = useCallback((movie) => {
    if (!movie) return;
    const key = `${movie.media_type || 'item'}_${movie.id}`;
    if (requestedRef.current.has(key)) return;
    requestedRef.current.add(key);

    const timer = setTimeout(() => {
      setLocalizedOverviews((prev) =>
        key in prev ? prev : { ...prev, [key]: movie.overview || '' },
      );
    }, 2500);

    tmdbService
      .withLocalizedOverview([movie])
      .then(([localized]) => {
        setLocalizedOverviews((prev) => ({ ...prev, [key]: localized?.overview || '' }));
      })
      .finally(() => clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (movies.length === 0) return;
    loadOverview(movies[0]);
    loadOverview(movies[1]);
  }, [movies, loadOverview]);

  // Pastikan autoplay selalu aktif saat slide tersedia (aman terhadap StrictMode)
  useEffect(() => {
    if (movies.length <= 1) return undefined;
    const startTimer = setTimeout(() => {
      swiperRef.current?.autoplay?.start();
    }, 100);
    return () => clearTimeout(startTimer);
  }, [movies]);

  const handleSlideChange = (swiper) => {
    const index = swiper.realIndex;
    setActiveIndex(index);
    loadOverview(movies[index]);
    loadOverview(movies[(index + 1) % movies.length]);
  };

  const goToSlide = (idx) => {
    if (!swiperRef.current) return;
    swiperRef.current.slideToLoop(idx);
    swiperRef.current.autoplay?.start();
    setActiveIndex(idx);
  };

  const handlePrevSlide = () => {
    if (!swiperRef.current) return;
    swiperRef.current.slidePrev();
    swiperRef.current.autoplay?.start();
  };

  const handleNextSlide = () => {
    if (!swiperRef.current) return;
    swiperRef.current.slideNext();
    swiperRef.current.autoplay?.start();
  };

  const truncate = (str, n) => {
    if (!str) return '';
    return str.length > n ? `${str.slice(0, n - 1)}...` : str;
  };

  // Placeholder saat data awal masih dimuat
  if (loading) {
    return (
      <section
        aria-label="Memuat sorotan utama"
        className="relative w-full h-[74vh] lg:h-[86vh] overflow-hidden bg-gradient-to-br from-[#131B2E] via-[#0B1120] to-[#090D16] flex items-center"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#090D16] via-[#090D16]/82 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/35 to-[#090D16]/40" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-10 pb-14 animate-pulse">
          <div className="max-w-2xl space-y-4">
            <div className="h-7 bg-white/10 rounded-full w-44" />
            <div className="h-12 sm:h-14 bg-white/10 rounded-2xl w-3/4" />
            <div className="flex items-center gap-2.5 pt-1">
              <div className="h-6 w-20 bg-white/10 rounded-lg" />
              <div className="h-6 w-16 bg-amber-500/15 rounded-lg" />
              <div className="h-6 w-16 bg-white/10 rounded-lg" />
            </div>
            <div className="space-y-2 pt-2 max-w-xl">
              <div className="h-4 bg-white/10 rounded w-full" />
              <div className="h-4 bg-white/10 rounded w-5/6" />
              <div className="h-4 bg-white/10 rounded w-2/3" />
            </div>
            <div className="flex gap-3.5 pt-4">
              <div className="h-12 w-40 bg-red-600/30 rounded-full" />
              <div className="h-12 w-36 bg-white/10 rounded-full" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Placeholder tetap tampil jika koneksi sangat lambat / gagal memuat daftar trending
  if (movies.length === 0) {
    return (
      <section
        aria-label="Sorotan utama"
        className="relative w-full h-[74vh] lg:h-[86vh] overflow-hidden bg-gradient-to-br from-[#131B2E] via-[#0B1120] to-[#090D16] flex items-center"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-end pr-8 sm:pr-16 lg:pr-28 pointer-events-none"
        >
          <div className="relative flex items-center justify-center">
            <div className="w-44 h-44 sm:w-64 sm:h-64 rounded-full bg-red-600/10 blur-3xl absolute" />
            <HiFilm className="w-24 h-24 sm:w-32 sm:h-32 text-slate-600/40" />
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-r from-[#090D16] via-[#090D16]/85 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/40 to-[#090D16]/45 z-10" />

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-10 pb-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-amber-300 mb-4">
              <HiSparkles className="w-3.5 h-3.5 text-red-400" />
              <span>Sorotan Utama CinemaXII</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight pb-2 text-[#F1F5F9] tracking-tight">
              Jelajahi Dunia Film &amp; Serial Pilihan
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mt-2 mb-7 max-w-xl">
              Pratinjau sorotan sedang menyesuaikan dengan kecepatan koneksimu. Kamu tetap dapat
              menjelajahi katalog film maupun memuat ulang sorotan terbaru.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => fetchTrendingBanner()}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold rounded-full px-7 py-3 text-sm shadow-lg shadow-red-600/25 transition-all duration-300"
              >
                <HiArrowPath className="w-5 h-5" />
                <span>Muat Ulang Sorotan</span>
              </button>
              <Link
                to="/search"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-[#F1F5F9] font-semibold rounded-full px-7 py-3 text-sm border border-white/15 backdrop-blur-md transition-all duration-300"
              >
                <HiInformationCircle className="w-5 h-5" />
                <span>Jelajahi Katalog</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative w-full h-[74vh] lg:h-[86vh] overflow-hidden">
      <Swiper
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: false,
        }}
        loop={movies.length > 1}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          swiper.autoplay?.start();
        }}
        onRealIndexChange={handleSlideChange}
        className="w-full h-full"
      >
        {movies.map((movie, index) => {
          const isTv =
            movie.media_type === 'tv' || Boolean(movie.first_air_date && !movie.release_date);
          const detailPath = isTv ? `/tv/${movie.id}` : `/movie/${movie.id}`;
          const title = getDisplayTitle(movie);
          const releaseYear =
            movie?.release_date?.slice(0, 4) || movie?.first_air_date?.slice(0, 4) || 'TBA';
          const localizedOverview = localizedOverviews[keyOf(movie)];
          const overviewReady = localizedOverview !== undefined;

          return (
            <SwiperSlide key={`${movie.media_type || 'item'}_${movie.id}`}>
              <div className="w-full h-full relative flex items-center bg-[#090D16]">
                <HeroBackdrop path={movie.backdrop_path} priority={index === 0} />

                {/* Multi-layer Deep Obsidian Vignette */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#090D16] via-[#090D16]/82 to-transparent z-10" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/35 to-[#090D16]/40 z-10" />

                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-10 pb-14">
                  <div className="max-w-2xl">
                    {/* Spotlight Badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-amber-300 mb-4">
                      <HiSparkles className="w-3.5 h-3.5 text-red-400" />
                      <span>Spotlight #{index + 1} Minggu Ini</span>
                    </div>

                    <h1
                      className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight pb-2 text-[#F1F5F9] drop-shadow-lg line-clamp-2"
                      title={title}
                    >
                      {title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-slate-300 font-medium mt-2 mb-4">
                      <span className="bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-lg text-[11px] uppercase tracking-wider text-[#F1F5F9] font-semibold">
                        {isTv ? 'Serial TV' : 'Film'}
                      </span>
                      <span className="inline-flex items-center gap-1 bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 rounded-lg text-amber-300 font-semibold">
                        <HiStar className="w-4 h-4" />
                        {movie?.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
                      </span>
                      <span className="bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-lg text-slate-300">
                        {releaseYear}
                      </span>
                    </div>

                    <p
                      className={`text-slate-300 text-sm sm:text-base leading-relaxed mb-7 max-w-xl line-clamp-3 transition-opacity duration-300 ${
                        overviewReady ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      {truncate(overviewReady ? localizedOverview : movie?.overview, 210)}
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5">
                      <Link
                        to={`${detailPath}?play=true`}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold rounded-full px-7 py-3 text-sm shadow-lg shadow-red-600/25 transition-all duration-300"
                      >
                        <HiPlay className="w-5 h-5" />
                        <span>Putar Trailer</span>
                      </Link>
                      <Link
                        to={detailPath}
                        className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-[#F1F5F9] font-semibold rounded-full px-7 py-3 text-sm border border-white/15 backdrop-blur-md transition-all duration-300"
                      >
                        <HiInformationCircle className="w-5 h-5" />
                        <span>Detail {isTv ? 'Serial' : 'Film'}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* Interactive Segmented Progress Bar & Slide Navigation */}
      {movies.length > 1 && (
        <div className="absolute bottom-14 sm:bottom-16 inset-x-0 z-30 pointer-events-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 pointer-events-auto">
              {movies.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`Spotlight ${idx + 1}: ${getDisplayTitle(item)}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-10 sm:w-14 bg-red-500 shadow-sm shadow-red-500/60'
                        : 'w-4 sm:w-6 bg-white/25 hover:bg-white/50'
                    }`}
                  />
                );
              })}
              <span className="ml-2 text-xs font-semibold text-slate-400 tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} / {String(movies.length).padStart(2, '0')}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-2 pointer-events-auto">
              <button
                type="button"
                onClick={handlePrevSlide}
                aria-label="Slide sebelumnya"
                className="p-2 rounded-full bg-[#090D16]/75 hover:bg-red-600 text-white border border-white/15 backdrop-blur-md transition-colors"
              >
                <HiChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                aria-label="Slide berikutnya"
                className="p-2 rounded-full bg-[#090D16]/75 hover:bg-red-600 text-white border border-white/15 backdrop-blur-md transition-colors"
              >
                <HiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Banner;