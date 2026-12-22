import { useEffect, useState } from 'react';
import { tmdbService } from '../services/tmdb';
import { addRecentlyViewed } from '../utils/history';

// Mengambil seluruh data halaman detail (film atau serial) dari TMDB.
export default function useMediaDetail(mediaType, id) {
  const [detail, setDetail] = useState(null);
  const [cast, setCast] = useState([]);
  const [videos, setVideos] = useState([]);
  const [mainTrailerKey, setMainTrailerKey] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [collectionData, setCollectionData] = useState(null);
  const [collectionLoading, setCollectionLoading] = useState(false);
  const [watchProviders, setWatchProviders] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      setLoading(true);
      setDetail(null);
      setCast([]);
      setVideos([]);
      setMainTrailerKey(null);
      setRecommendations([]);
      setCollectionData(null);
      setCollectionLoading(false);
      setWatchProviders(null);

      try {
        const data = await tmdbService.getMediaDetail(mediaType, id);
        if (!isMounted) return;

        const safeDetail = data.detail?.id ? data.detail : null;
        setDetail(safeDetail);
        setCast((data.cast || []).slice(0, 16));
        setRecommendations(
          (data.recommendations || []).filter((item) => item.poster_path).slice(0, 12),
        );
        setWatchProviders(data.watchProviders);

        if (safeDetail) {
          // Simpan ke riwayat "Terakhir Dilihat" di localStorage
          addRecentlyViewed({ ...safeDetail, media_type: mediaType });
        }

        // Filter video YouTube & tentukan video utama dengan urutan prioritas jelas
        const ytVideos = (data.videos || []).filter((v) => v.site === 'YouTube');
        setVideos(ytVideos);

        const mainTrailer =
          ytVideos.find((v) => v.type === 'Trailer' && v.official) ||
          ytVideos.find((v) => v.type === 'Trailer') ||
          ytVideos.find((v) => v.type === 'Teaser' && v.official) ||
          ytVideos.find((v) => v.type === 'Teaser') ||
          ytVideos[0] ||
          null;
        setMainTrailerKey(mainTrailer ? mainTrailer.key : null);

        // Tampilkan halaman utama lebih dulu tanpa menunggu request koleksi selesai
        setLoading(false);

        // Ambil daftar sekuel/waralaba di latar belakang (non-blocking)
        if (mediaType === 'movie' && safeDetail?.belongs_to_collection?.id) {
          setCollectionLoading(true);
          tmdbService
            .getCollection(safeDetail.belongs_to_collection.id)
            .then((col) => {
              if (isMounted && col?.parts?.length > 1) {
                setCollectionData(col);
              }
            })
            .catch((colErr) => {
              console.error('Gagal memuat koleksi waralaba:', colErr);
            })
            .finally(() => {
              if (isMounted) setCollectionLoading(false);
            });
        }
      } catch (error) {
        console.error('Gagal memuat halaman detail:', error);
        if (isMounted) {
          setDetail(null);
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [id, mediaType]);

  return {
    loading,
    detail,
    cast,
    videos,
    mainTrailerKey,
    recommendations,
    collectionData,
    collectionLoading,
    watchProviders,
  };
}