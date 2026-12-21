import axios from "axios";
import { fetchWithStability } from "../utils/requestCache";

const BASE_URL = "/api/tmdb";

// LANGUAGE      : bahasa untuk TEKS DESKRIPTIF (sinopsis, tagline, genre, biografi).
// TITLE_LANGUAGE: bahasa untuk JUDUL dan data daftar. Judul adalah nama, bukan kalimat:
//                 dipakai judul internasional (Inggris) agar mudah dikenali dan dicari,
//                 bukan terjemahan harfiah ("Odisei") atau aksara asli saat terjemahan tidak ada.
//                 Juga dipakai sebagai bahasa cadangan jika terjemahan Indonesia kosong.
export const LANGUAGE = 'id-ID';
export const TITLE_LANGUAGE = 'en-US';

const instance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // Batas waktu maksimal 10 detik untuk seluruh permintaan TMDB
});

const requests = {
  fetchTrending: `/trending/all/week?language=${TITLE_LANGUAGE}`,
  fetchNetflixOriginals: `/discover/tv?with_networks=213`,
  fetchTopRated: `/movie/top_rated?language=${TITLE_LANGUAGE}`,
  fetchActionMovies: `/discover/movie?with_genres=28`,
  fetchComedyMovies: `/discover/movie?with_genres=35`,
  fetchHorrorMovies: `/discover/movie?with_genres=27`,
  fetchRomanceMovies: `/discover/movie?with_genres=10749`,
  fetchDocumentaries: `/discover/movie?with_genres=99`,
  searchMovies: (query) => `/search/movie?query=${encodeURIComponent(query)}`,
};

// GET dengan Bounded LRU Cache (maks. 120 entri) + deduplikasi request bersamaan.
// Tetap membungkus hasil ke dalam { data } agar kompatibel penuh dengan pemanggil Axios.
const RESPONSE_CACHE_TTL_MS = 5 * 60 * 1000;

export const cachedGet = (url, ttlMs = RESPONSE_CACHE_TTL_MS, options = {}) => {
  const fullUrl = url.startsWith(BASE_URL)
    ? url
    : `${BASE_URL}${url.startsWith("/") ? url : `/${url}`}`;

  return fetchWithStability(fullUrl, {
    ttlMs,
    signal: options.signal,
  }).then((data) => ({ data }));
};

const tmdbService = {
  // Item daftar datang dengan judul internasional + sinopsis Inggris. Untuk item yang diminta,
  // ambil sinopsis bahasa Indonesia; bila kosong, sinopsis Inggris tetap dipakai.
  withLocalizedOverview: async (items = []) =>
    Promise.all(
      items.map(async (item) => {
        if (!item) return item;
        const type = item.media_type === 'tv' ? 'tv' : 'movie';
        try {
          const res = await instance.get(`/${type}/${item.id}`, {
            params: { language: LANGUAGE },
          });
          return res.data?.overview
            ? { ...item, overview: res.data.overview, overviewLanguage: 'id' }
            : item;
        } catch (error) {
          console.error('Gagal memuat sinopsis Indonesia:', error);
          return item;
        }
      })
    ),

  getGenres: async (mediaType = "movie") => {
    if (mediaType === "person") return [];
    const endpoint =
      mediaType === "tv" ? "/genre/tv/list" : "/genre/movie/list";
    const res = await instance.get(endpoint, {
      params: { language: LANGUAGE },
    });
    return res.data.genres || [];
  },

  // Trending harian singkat untuk Zero-Query Dropdown di Navbar
  getTrendingQuick: async ({ signal } = {}) => {
    const res = await instance.get("/trending/all/day", {
      params: { language: TITLE_LANGUAGE },
      signal,
    });
    return (res.data.results || [])
      .filter((item) => item.media_type === "movie" || item.media_type === "tv")
      .slice(0, 4);
  },

  // Pencarian Multi-Kategori (Film, Serial TV, dan Aktor/Aktris)
  searchMulti: async ({ query, page = 1 }, { signal } = {}) => {
    const res = await instance.get("/search/multi", {
      params: {
        query,
        page,
        include_adult: false,
        language: TITLE_LANGUAGE,
      },
      signal,
    });

    const rawResults = res.data.results || [];
    const mediaResults = rawResults.filter(
      (item) => item.media_type === "movie" || item.media_type === "tv",
    );
    const personResults = rawResults.filter(
      (item) => item.media_type === "person",
    );

    return {
      ...res.data,
      results: [...mediaResults, ...personResults],
      mediaResults,
      personResults,
    };
  },

  // Pencarian spesifik: 'movie' | 'tv' | 'person'
  searchMedia: async ({ mediaType = "movie", query, page = 1, year = "" }, { signal } = {}) => {
    const endpoint =
      mediaType === "person"
        ? "/search/person"
        : mediaType === "tv"
          ? "/search/tv"
          : "/search/movie";

    const params = {
      query,
      page,
      include_adult: false,
      language: TITLE_LANGUAGE,
    };

    if (year && mediaType !== "person") {
      if (mediaType === "tv") {
        params.first_air_date_year = year;
      } else {
        params.primary_release_year = year;
      }
    }

    const res = await instance.get(endpoint, { params, signal });
    return res.data;
  },

  // Eksplorasi & Filter: 'movie' | 'tv' | 'person'
  discoverMedia: async (
    {
      mediaType = "movie",
      page = 1,
      sortBy = "popularity.desc",
      genreId = "",
      year = "",
      minRating = 0,
    },
    { signal } = {}
  ) => {
    if (mediaType === "person") {
      const res = await instance.get("/person/popular", {
        params: {
          page,
          language: TITLE_LANGUAGE,
        },
        signal,
      });
      return res.data;
    }

    const endpoint = mediaType === "tv" ? "/discover/tv" : "/discover/movie";
    const resolvedSortBy =
      mediaType === "tv" && sortBy === "primary_release_date.desc"
        ? "first_air_date.desc"
        : sortBy;

    const params = {
      page,
      sort_by: resolvedSortBy,
      include_adult: false,
      language: TITLE_LANGUAGE,
      "vote_count.gte": resolvedSortBy === "vote_average.desc" ? 200 : 20,
    };

    if (genreId) params.with_genres = genreId;
    if (year) {
      if (mediaType === "tv") {
        params.first_air_date_year = year;
      } else {
        params.primary_release_year = year;
      }
    }
    if (minRating > 0) params["vote_average.gte"] = minRating;

    const res = await instance.get(endpoint, { params, signal });
    return res.data;
  },

  getRandomPick: async ({
    mediaType = "movie",
    genreId = "",
    year = "",
    minRating = 6.5,
  }) => {
    const baseParams = {
      mediaType,
      sortBy: "popularity.desc",
      genreId,
      year,
      minRating,
    };

    const firstPage = await tmdbService.discoverMedia({ ...baseParams, page: 1 });
    const maxPage = Math.min(firstPage.total_pages || 1, 10);

    let data = firstPage;
    if (maxPage > 1) {
      const randomPage = Math.floor(Math.random() * maxPage) + 1;
      if (randomPage !== 1) {
        data = await tmdbService.discoverMedia({ ...baseParams, page: randomPage });
      }
    }

    let candidates = (data.results || []).filter((item) => item.poster_path);
    if (candidates.length === 0 && data !== firstPage) {
      candidates = (firstPage.results || []).filter((item) => item.poster_path);
    }
    if (candidates.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * candidates.length);
    const pick = { ...candidates[randomIndex], media_type: mediaType };
    const [withOverview] = await tmdbService.withLocalizedOverview([pick]);
    return withOverview;
  },

  getMediaDetail: async (mediaType = "movie", id) => {
    const prefix = mediaType === "tv" ? `/tv/${id}` : `/movie/${id}`;
    const [detailIdRes, detailEnRes, creditsRes, videosRes, recRes, providersRes] =
      await Promise.allSettled([
        // Indonesia: sinopsis, tagline, genre, status
        instance.get(prefix, { params: { language: LANGUAGE } }),
        // Internasional: judul + cadangan sinopsis bila terjemahan Indonesia kosong
        instance.get(prefix, { params: { language: TITLE_LANGUAGE } }),
        instance.get(`${prefix}/credits`, { params: { language: TITLE_LANGUAGE } }),
        // Trailer: kebanyakan berbahasa Inggris
        instance.get(`${prefix}/videos`, { params: { language: TITLE_LANGUAGE } }),
        instance.get(`${prefix}/recommendations`, {
          params: { language: TITLE_LANGUAGE },
        }),
        instance.get(`${prefix}/watch/providers`),
      ]);

    // Gagalkan hanya jika kedua request data utama tidak berhasil
    if (detailIdRes.status === "rejected" && detailEnRes.status === "rejected") {
      throw detailEnRes.reason || detailIdRes.reason;
    }

    const detailId = detailIdRes.status === "fulfilled" ? detailIdRes.value.data || {} : {};
    const detailEn = detailEnRes.status === "fulfilled" ? detailEnRes.value.data || {} : {};
    const idProviders =
      providersRes.status === "fulfilled" ? providersRes.value.data?.results?.ID || null : null;

    const hasIndonesianOverview = Boolean(detailId.overview);

    const detail = {
      ...detailId,
      // Judul utama: internasional. Judul versi Indonesia disimpan terpisah untuk ditampilkan sebagai info.
      title: detailEn.title ?? detailId.title,
      name: detailEn.name ?? detailId.name,
      localizedTitle: detailId.title || detailId.name || '',
      overview: hasIndonesianOverview ? detailId.overview : detailEn.overview || '',
      tagline: hasIndonesianOverview ? detailId.tagline : detailEn.tagline || '',
      overviewLanguage: hasIndonesianOverview ? 'id' : detailEn.overview ? 'en' : null,
    };

    return {
      detail,
      cast: creditsRes.status === "fulfilled" ? creditsRes.value.data?.cast || [] : [],
      videos: videosRes.status === "fulfilled" ? videosRes.value.data?.results || [] : [],
      recommendations: recRes.status === "fulfilled" ? recRes.value.data?.results || [] : [],
      watchProviders: idProviders,
    };
  },

  getCollection: async (collectionId) => {
    const res = await instance.get(`/collection/${collectionId}`, {
      params: { language: TITLE_LANGUAGE },
    });
    const parts = (res.data?.parts || []).sort((a, b) => {
      const dateA = a.release_date
        ? new Date(a.release_date).getTime()
        : 9999999999999;
      const dateB = b.release_date
        ? new Date(b.release_date).getTime()
        : 9999999999999;
      return dateA - dateB;
    });
    return { ...res.data, parts };
  },
};

export default instance;
export { requests, tmdbService };