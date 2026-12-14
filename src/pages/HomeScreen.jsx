import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Banner from '../components/Banner';
import Row from '../components/Row';
import Footer from '../components/Footer';
import MovieCard from '../components/MovieCard';
import MediaGrid from '../components/search/MediaGrid';
import RevealSection from '../components/RevealSection';
import { cachedGet, requests, TITLE_LANGUAGE } from '../services/tmdb';
import Navbar from '../components/Navbar';
import { getRecentlyViewed, clearRecentlyViewed } from '../utils/history';
import {
  HiChevronLeft,
  HiChevronRight,
  HiClock,
  HiTrash,
  HiSparkles,
  HiArrowRight,
  HiFilm,
} from 'react-icons/hi2';

const MOOD_FILTERS = [
  { id: 'all', label: 'Semua Sorotan', genreId: '' },
  { id: 'action', label: 'Aksi & Petualangan', genreId: '28' },
  { id: 'scifi', label: 'Sci-Fi & Fantasi', genreId: '878' },
  { id: 'comedy', label: 'Komedi & Keluarga', genreId: '35' },
  { id: 'horror', label: 'Horror & Thriller', genreId: '27' },
  { id: 'romance', label: 'Romansa', genreId: '10749' },
  { id: 'animation', label: 'Animasi', genreId: '16' },
];

const GENRE_SAMPLE_LIMIT = 25;

const HomeScreen = () => {
  const [recentItems, setRecentItems] = useState([]);
  const [selectedMood, setSelectedMood] = useState('all');
  const [moodMovies, setMoodMovies] = useState([]);
  const [loadingMoodMovies, setLoadingMoodMovies] = useState(false);

  const [isMoodLeftEnd, setIsMoodLeftEnd] = useState(true);
  const [isMoodRightEnd, setIsMoodRightEnd] = useState(false);
  const moodSliderRef = useRef(null);

  const [isRecentLeftEnd, setIsRecentLeftEnd] = useState(true);
  const [isRecentRightEnd, setIsRecentRightEnd] = useState(false);
  const recentSliderRef = useRef(null);

  useEffect(() => {
    const syncHistory = () => {
      setRecentItems(getRecentlyViewed());
    };

    syncHistory();
    window.addEventListener('focus', syncHistory);
    return () => window.removeEventListener('focus', syncHistory);
  }, []);

  const handleMoodScroll = () => {
    if (!moodSliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = moodSliderRef.current;
    setIsMoodLeftEnd(scrollLeft <= 2);
    setIsMoodRightEnd(Math.ceil(scrollLeft + clientWidth) >= scrollWidth - 2);
  };

  useEffect(() => {
    handleMoodScroll();
    window.addEventListener('resize', handleMoodScroll);
    return () => window.removeEventListener('resize', handleMoodScroll);
  }, []);

  const handleRecentScroll = () => {
    if (!recentSliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = recentSliderRef.current;
    setIsRecentLeftEnd(scrollLeft <= 2);
    setIsRecentRightEnd(Math.ceil(scrollLeft + clientWidth) >= scrollWidth - 2);
  };

  useEffect(() => {
    handleRecentScroll();
  }, [recentItems]);

  const handleClearHistory = () => {
    clearRecentlyViewed();
    setRecentItems([]);
    toast.success('Riwayat terakhir dilihat berhasil dibersihkan.');
  };

  const handleSelectMood = (moodId, event) => {
    setSelectedMood(moodId);
    event?.currentTarget?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  };

  const activeMoodIndex = Math.max(
    0,
    MOOD_FILTERS.findIndex((m) => m.id === selectedMood),
  );
  const activeMoodObj = MOOD_FILTERS[activeMoodIndex] || MOOD_FILTERS[0];

  // Ambil 25 film sampel (halaman 1 & 2 paralel) saat filter genre dipilih
  useEffect(() => {
    if (!activeMoodObj.genreId) {
      setMoodMovies([]);
      return undefined;
    }

    let isMounted = true;
    setLoadingMoodMovies(true);

    const baseUrl = `/discover/movie?with_genres=${activeMoodObj.genreId}&sort_by=popularity.desc&include_adult=false&language=${TITLE_LANGUAGE}`;

    Promise.all([cachedGet(`${baseUrl}&page=1`), cachedGet(`${baseUrl}&page=2`)])
      .then(([page1Res, page2Res]) => {
        if (!isMounted) return;
        const combined = [...(page1Res.data.results || []), ...(page2Res.data.results || [])];
        const seenIds = new Set();
        const uniqueWithPosters = combined.filter((item) => {
          if (!item?.poster_path || seenIds.has(item.id)) return false;
          seenIds.add(item.id);
          return true;
        });
        setMoodMovies(uniqueWithPosters.slice(0, GENRE_SAMPLE_LIMIT));
      })
      .catch((error) => {
        console.error('Gagal memuat daftar film berdasarkan genre:', error);
        if (isMounted) setMoodMovies([]);
      })
      .finally(() => {
        if (isMounted) setLoadingMoodMovies(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeMoodObj.genreId]);

  return (
    <div className="bg-[#090D16] min-h-screen flex flex-col">
      <Navbar />
      <Banner />

      <main className="flex-1 pb-16 -mt-8 relative z-20">
        {/* Quick Mood / Genre Filter Pills */}
        <section
          aria-label="Filter genre film"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6"
        >
          <div className="bg-[#111827]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-3 sm:p-3.5 shadow-xl shadow-black/30">
            {/* Header mikro khusus layar ponsel agar informatif & ada tombol reset cepat */}
            <div className="flex sm:hidden items-center justify-between text-[11px] text-slate-400 px-1 mb-1.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
                <HiSparkles className="w-3.5 h-3.5 text-red-400" />
                <span>Pilih Genre</span>
                <span className="text-slate-500 font-medium tabular-nums">
                  ({activeMoodIndex + 1}/{MOOD_FILTERS.length})
                </span>
              </span>

              {selectedMood !== 'all' ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMood('all');
                    moodSliderRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                  }}
                  className="font-semibold text-red-400 hover:text-red-300 transition-colors"
                >
                  Reset
                </button>
              ) : (
                <span className="text-slate-500">Geser untuk lainnya &rarr;</span>
              )}
            </div>

            {/* Wrapper slider chip dengan indikator pudar tepi & panah navigasi */}
            {/* Wrapper slider chip dengan indikator pudar tepi (edge fade) */}
            <div className="relative flex items-center">
              {!isMoodLeftEnd && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-9 sm:w-11 bg-gradient-to-r from-[#111827] via-[#111827]/85 to-transparent z-10 rounded-l-xl"
                />
              )}

              <div
                ref={moodSliderRef}
                onScroll={handleMoodScroll}
                className="flex items-center gap-2 overflow-x-auto scrollbar-hide snap-x py-1.5 px-0.5 w-full"
              >
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 px-2 shrink-0">
                  <HiSparkles className="w-3.5 h-3.5 text-red-400" />
                  <span>Mood:</span>
                </span>
                {MOOD_FILTERS.map((mood) => {
                  const isActive = selectedMood === mood.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={(e) => handleSelectMood(mood.id, e)}
                      className={`snap-start touch-manipulation inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-300 ease-out active:scale-95 ${
                        isActive
                          ? 'scale-[1.03] bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/30 ring-1 ring-red-400/50'
                          : 'bg-white/5 hover:bg-white/10 hover:-translate-y-0.5 text-slate-300 border border-white/10'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"
                        />
                      )}
                      <span>{mood.label}</span>
                    </button>
                  );
                })}
              </div>

              {!isMoodRightEnd && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-9 sm:w-11 bg-gradient-to-l from-[#111827] via-[#111827]/85 to-transparent z-10 rounded-r-xl"
                />
              )}
            </div>
          </div>
        </section>

        {selectedMood !== 'all' ? (
          <div key={selectedMood} className="animate-panel-enter">
            {/* 1. Sorotan Rating Tertinggi di bagian atas (tanpa tombol Lihat Semua) */}
            <Row
              key={`mood-toprated-${activeMoodObj.genreId}`}
              title={`${activeMoodObj.label} Rating Tertinggi`}
              fetchUrl={`/discover/movie?with_genres=${activeMoodObj.genreId}&sort_by=vote_average.desc&vote_count.gte=250&language=${TITLE_LANGUAGE}`}
              mediaType="movie"
              genreId={activeMoodObj.genreId}
              variant="landscape"
              icon="⭐"
              hideViewAll
            />

            {/* 2. Grid 25 Film Populer dari Genre Terkait (tanpa tombol Lihat Semua di atas) */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 relative z-20">
              <div className="flex items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <span className="w-1 h-6 bg-red-600 rounded-full shrink-0" />
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#F1F5F9] flex items-center gap-2">
                    <HiFilm className="w-5 h-5 text-red-400" />
                    <span>Film {activeMoodObj.label} Terpopuler</span>
                  </h2>
                  {!loadingMoodMovies && moodMovies.length > 0 && (
                    <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">
                      {moodMovies.length} Pilihan
                    </span>
                  )}
                </div>
              </div>

              {loadingMoodMovies ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 animate-panel-enter">
                  {Array.from({ length: 15 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="aspect-[2/3] rounded-2xl bg-[#111827]/80 border border-white/5 animate-pulse"
                    />
                  ))}
                </div>
              ) : moodMovies.length > 0 ? (
                <>
                  <MediaGrid
                    key={activeMoodObj.genreId}
                    items={moodMovies}
                    mediaType="movie"
                    stagger
                  />

                  <div className="mt-10 flex flex-col items-center justify-center text-center bg-[#111827]/60 border border-white/10 rounded-2xl p-6 sm:p-8 animate-panel-enter">
                    <p className="text-sm text-slate-400 mb-4 max-w-md">
                      Ingin menemukan lebih banyak film {activeMoodObj.label.toLowerCase()} dengan
                      filter tahun rilis, rating, atau urutan lainnya?
                    </p>
                    <Link
                      to={`/search?type=movie&genre=${activeMoodObj.genreId}`}
                      className="inline-flex items-center gap-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold rounded-full px-7 py-3 text-sm shadow-lg shadow-red-600/25 transition-all duration-300 active:scale-95"
                    >
                      <span>Jelajahi Semua {activeMoodObj.label}</span>
                      <HiArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </>
              ) : null}
            </section>
          </div>
        ) : (
          <div key="all-highlights" className="animate-panel-enter">
            {recentItems.length > 0 && (
              <RevealSection>
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 relative z-20">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <span className="w-1 h-6 bg-emerald-500 rounded-full shrink-0" />
                      <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#F1F5F9] flex items-center gap-2">
                        <HiClock className="w-5 h-5 text-emerald-400" />
                        <span>Terakhir Dilihat</span>
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-red-400 transition-colors shrink-0"
                    >
                      <HiTrash className="w-3.5 h-3.5" />
                      <span>Hapus Riwayat</span>
                    </button>
                  </div>

                  <div className="relative flex items-center">
                    {!isRecentLeftEnd && (
                      <button
                        type="button"
                        onClick={() =>
                          recentSliderRef.current?.scrollBy({
                            left: -(recentSliderRef.current.clientWidth * 0.75),
                            behavior: 'smooth',
                          })
                        }
                        aria-label="Geser riwayat ke kiri"
                        className="absolute -left-3 sm:-left-4 z-30 bg-[#090D16]/90 hover:bg-red-600 text-white p-2 rounded-full border border-white/15 shadow-xl backdrop-blur-md transition-colors"
                      >
                        <HiChevronLeft className="w-5 h-5" />
                      </button>
                    )}

                    <div
                      ref={recentSliderRef}
                      onScroll={handleRecentScroll}
                      className="flex items-stretch gap-4 overflow-x-auto overflow-y-hidden scrollbar-hide pt-3 pb-4 w-full"
                    >
                      {recentItems.map((item) => (
                        <div
                          key={`${item.media_type}_${item.id}`}
                          className="w-36 sm:w-40 md:w-44 shrink-0"
                        >
                          <MovieCard movie={item} mediaTypeOverride={item.media_type} />
                        </div>
                      ))}
                    </div>

                    {!isRecentRightEnd && (
                      <button
                        type="button"
                        onClick={() =>
                          recentSliderRef.current?.scrollBy({
                            left: recentSliderRef.current.clientWidth * 0.75,
                            behavior: 'smooth',
                          })
                        }
                        aria-label="Geser riwayat ke kanan"
                        className="absolute -right-3 sm:-right-4 z-30 bg-[#090D16]/90 hover:bg-red-600 text-white p-2 rounded-full border border-white/15 shadow-xl backdrop-blur-md transition-colors"
                      >
                        <HiChevronRight className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </section>
              </RevealSection>
            )}

            <Row
              title="Trending Minggu Ini"
              fetchUrl={requests.fetchTrending}
              isLargeRow
              isRanked
              icon="🔥"
            />

            <RevealSection delay={80}>
              <Row
                title="Serial TV Populer"
                fetchUrl={requests.fetchNetflixOriginals}
                mediaType="tv"
                variant="landscape"
                icon="📺"
              />
            </RevealSection>

            <RevealSection>
              <Row
                title="Film Rating Tertinggi"
                fetchUrl={requests.fetchTopRated}
                mediaType="movie"
                icon="⭐"
              />
            </RevealSection>

            <RevealSection>
              <Row
                title="Film Aksi Terbaik"
                fetchUrl={requests.fetchActionMovies}
                mediaType="movie"
                icon="⚔️"
              />
            </RevealSection>

            <RevealSection>
              <Row
                title="Keluarga & Komedi"
                fetchUrl={requests.fetchComedyMovies}
                mediaType="movie"
                icon="😂"
              />
            </RevealSection>

            <RevealSection>
              <Row
                title="Horror & Thriller"
                fetchUrl={requests.fetchHorrorMovies}
                mediaType="movie"
                icon="👻"
              />
            </RevealSection>

            <RevealSection>
              <Row
                title="Romansa Pilihan"
                fetchUrl={requests.fetchRomanceMovies}
                mediaType="movie"
                icon="❤️"
              />
            </RevealSection>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default HomeScreen;