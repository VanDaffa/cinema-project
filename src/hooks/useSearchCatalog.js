import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { tmdbService } from '../services/tmdb';
import { addSearchHistory } from '../utils/history';

const isAbortError = (error) =>
  error?.name === 'AbortError' ||
  error?.name === 'CanceledError' ||
  error?.code === 'ERR_CANCELED';

// Animasi scroll lembut dengan kurva easeInOutCubic & fungsi pembatalan aman
function smoothScrollToTop(durationMs = 680) {
  if (typeof window === 'undefined') return () => {};
  const startY = window.scrollY || window.pageYOffset;
  if (startY <= 4) return () => {};

  const htmlEl = document.documentElement;

  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, 0);
    return () => {};
  }

  let animationFrameId = null;
  let cancelled = false;
  const startTime = performance.now();

  // Tangguhkan sementara CSS scroll-behavior: smooth agar pergerakan RAF presisi
  htmlEl.style.scrollBehavior = 'auto';

  const cleanup = () => {
    htmlEl.style.scrollBehavior = '';
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchstart', cancel);
  };

  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    cleanup();
  };

  window.addEventListener('wheel', cancel, { passive: true, once: true });
  window.addEventListener('touchstart', cancel, { passive: true, once: true });

  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (currentTime) => {
    if (cancelled) return;
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / durationMs, 1);
    const eased = easeInOutCubic(progress);

    window.scrollTo(0, Math.round(startY * (1 - eased)));

    if (progress < 1) {
      animationFrameId = requestAnimationFrame(step);
    } else {
      cancelled = true;
      cleanup();
    }
  };

  animationFrameId = requestAnimationFrame(step);
  return cancel;
}

// Seluruh state halaman pencarian & eksplorasi: kata kunci, filter, paginasi, sinkronisasi URL,
// dan pengambilan daftar film / serial TV / aktor dari TMDB.
export default function useSearchCatalog() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const rawType = searchParams.get('type');
  const initialType = rawType === 'tv' || rawType === 'person' ? rawType : 'movie';
  const initialGenre = searchParams.get('genre') || '';
  const initialTitle = searchParams.get('title') || '';

  const [mediaType, setMediaType] = useState(initialType);
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);
  const [selectedYear, setSelectedYear] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('popularity.desc');
  const [page, setPage] = useState(1);

  const [genres, setGenres] = useState([]);
  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);

  const catalogRequestIdRef = useRef(0);
  const previousPageRef = useRef(page);

  // Sinkronkan state dengan parameter URL (mis. saat pencarian dilakukan dari Navbar)
  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const tParam = searchParams.get('type');
    const resolvedType = tParam === 'tv' || tParam === 'person' ? tParam : 'movie';
    const genreParam = searchParams.get('genre') || '';

    setMediaType(resolvedType);
    setQueryInput(qParam);
    setActiveQuery(qParam);
    setSelectedGenre(genreParam);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();

    tmdbService
      .getGenres(mediaType)
      .then((list) => {
        if (!controller.signal.aborted) {
          setGenres(list);
        }
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          console.error('Gagal memuat genre:', err);
        }
      });

    return () => {
      controller.abort();
    };
  }, [mediaType]);

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++catalogRequestIdRef.current;

    async function fetchCatalog() {
      setLoading(true);
      try {
        let data;
        if (activeQuery.trim()) {
          data = await tmdbService.searchMedia(
            {
              mediaType,
              query: activeQuery.trim(),
              page,
              year: selectedYear,
            },
            { signal: controller.signal }
          );
        } else {
          data = await tmdbService.discoverMedia(
            {
              mediaType,
              page,
              sortBy,
              genreId: selectedGenre,
              year: selectedYear,
              minRating,
            },
            { signal: controller.signal }
          );
        }

        if (controller.signal.aborted || requestId !== catalogRequestIdRef.current) {
          return;
        }

        let results = data.results || [];

        if (mediaType !== 'person') {
          results = results.filter((m) => m.poster_path);
          if (activeQuery.trim()) {
            if (selectedGenre) {
              results = results.filter((m) => m.genre_ids?.includes(Number(selectedGenre)));
            }
            if (minRating > 0) {
              results = results.filter((m) => (m.vote_average || 0) >= Number(minRating));
            }
          }
        }

        setItems(results);
        setTotalPages(Math.min(data.total_pages || 1, 500));
        setTotalResults(data.total_results || 0);
      } catch (error) {
        if (isAbortError(error)) return;
        if (requestId === catalogRequestIdRef.current) {
          console.error('Gagal mengambil katalog:', error);
        }
      } finally {
        if (!controller.signal.aborted && requestId === catalogRequestIdRef.current) {
          setLoading(false);
        }
      }
    }

    fetchCatalog();

    // Gulir lembut ke atas saat berpindah halaman atau ketika posisi layar sedang jauh di bawah
    let cancelScroll = null;
    const isPageTurn = previousPageRef.current !== page;
    previousPageRef.current = page;

    if (isPageTurn || window.scrollY > 260) {
      cancelScroll = smoothScrollToTop(680);
    }

    return () => {
      controller.abort();
      cancelScroll?.();
    };
  }, [mediaType, activeQuery, selectedGenre, selectedYear, minRating, sortBy, page]);

  const switchMediaType = (nextType) => {
    if (nextType === mediaType) return;
    setMediaType(nextType);
    setSelectedGenre('');
    setPage(1);

    const nextParams = new URLSearchParams();
    nextParams.set('type', nextType);
    if (activeQuery.trim()) nextParams.set('q', activeQuery.trim());
    setSearchParams(nextParams);
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (trimmed) addSearchHistory(trimmed);

    setActiveQuery(trimmed);
    setPage(1);

    const nextParams = new URLSearchParams();
    nextParams.set('type', mediaType);
    if (trimmed) nextParams.set('q', trimmed);
    if (!trimmed && selectedGenre && mediaType !== 'person') {
      nextParams.set('genre', selectedGenre);
    }
    setSearchParams(nextParams);
  };

  // Tombol silang di kolom pencarian
  const clearQuery = () => {
    setQueryInput('');
    setActiveQuery('');
    const nextParams = new URLSearchParams();
    nextParams.set('type', mediaType);
    if (selectedGenre && mediaType !== 'person') {
      nextParams.set('genre', selectedGenre);
    }
    setSearchParams(nextParams);
  };

  const changeGenre = (val) => {
    setSelectedGenre(val);
    setPage(1);
    if (!activeQuery) {
      const nextParams = new URLSearchParams();
      nextParams.set('type', mediaType);
      if (val) nextParams.set('genre', val);
      setSearchParams(nextParams);
    }
  };

  const changeYear = (val) => {
    setSelectedYear(val);
    setPage(1);
  };

  const changeMinRating = (val) => {
    setMinRating(val);
    setPage(1);
  };

  const changeSortBy = (val) => {
    setSortBy(val);
    setPage(1);
  };

  const resetFilters = () => {
    setQueryInput('');
    setActiveQuery('');
    setSelectedGenre('');
    setSelectedYear('');
    setMinRating(0);
    setSortBy('popularity.desc');
    setPage(1);
    setSearchParams({ type: mediaType });
  };

  const goToPreviousPage = () => setPage((p) => Math.max(1, p - 1));
  const goToNextPage = () => setPage((p) => Math.min(totalPages, p + 1));

  const selectedGenreName = genres.find((g) => String(g.id) === String(selectedGenre))?.name;
  const typeLabel = mediaType === 'person' ? 'Pemeran' : mediaType === 'tv' ? 'Serial TV' : 'Film';

  const pageHeading = activeQuery
    ? `Pencarian ${typeLabel}: "${activeQuery}"`
    : selectedGenreName
      ? `${typeLabel} • ${selectedGenreName}`
      : initialTitle ||
        (mediaType === 'person' ? 'Aktor & Aktris Populer' : `Eksplorasi ${typeLabel}`);

  return {
    mediaType,
    queryInput,
    setQueryInput,
    activeQuery,
    selectedGenre,
    selectedYear,
    minRating,
    sortBy,
    page,
    genres,
    items,
    totalPages,
    totalResults,
    loading,
    typeLabel,
    pageHeading,
    switchMediaType,
    submitSearch,
    clearQuery,
    changeGenre,
    changeYear,
    changeMinRating,
    changeSortBy,
    resetFilters,
    goToPreviousPage,
    goToNextPage,
  };
}