import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../context/WatchlistContext';
import PosterImage from './PosterImage';
import { getDisplayTitle } from '../utils/title';

import { HiStar, HiHeart, HiOutlineHeart, HiCheckCircle } from 'react-icons/hi2';

const MovieCard = ({
  movie,
  mediaTypeOverride = '',
  className = '',
  onWatchlistChange = null,
  isRanked = false,
}) => {
  const { user } = useAuth();
  const { getStatus, saveEntry, removeEntry } = useWatchlist();
  const [isSaving, setIsSaving] = useState(false);

  const mediaType =
    mediaTypeOverride ||
    movie?.media_type ||
    (movie?.first_air_date && !movie?.release_date ? 'tv' : 'movie');

  const title = getDisplayTitle(movie);
  const releaseDate = movie?.release_date || movie?.first_air_date || '';
  const year = releaseDate ? releaseDate.split('-')[0] : 'TBA';
  const rating = movie?.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
  const detailPath = mediaType === 'tv' ? `/tv/${movie.id}` : `/movie/${movie.id}`;

  // null | 'watchlist' | 'watched' (dibaca dari WatchlistContext, tanpa request per kartu)
  const savedStatus = user && movie?.id ? getStatus(mediaType, movie.id) : null;

  const handleToggleWatchlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error('Silakan login terlebih dahulu untuk menyimpan tayangan.');
      return;
    }

    if (isSaving) return;
    setIsSaving(true);

    try {
      if (savedStatus) {
        await removeEntry(mediaType, movie.id);
        toast.success(`"${title}" dihapus dari koleksi.`);
        if (onWatchlistChange) onWatchlistChange(movie.id, mediaType, null);
      } else {
        await saveEntry(
          {
            id: movie.id,
            media_type: mediaType,
            title,
            poster_path: movie.poster_path,
            release_date: releaseDate,
            vote_average: movie.vote_average,
          },
          { status: 'watchlist' },
        );
        toast.success(`"${title}" ditambahkan ke Watchlist.`);
        if (onWatchlistChange) onWatchlistChange(movie.id, mediaType, 'watchlist');
      }
    } catch (error) {
      console.error('Gagal memperbarui watchlist:', error);
      toast.error('Terjadi kesalahan saat memperbarui koleksi.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Link
      to={detailPath}
      className={`group relative block rounded-2xl overflow-hidden bg-[#111827]/90 border border-white/10 hover:border-white/25 shadow-xl shadow-black/40 transition-all duration-300 hover:-translate-y-1.5 ${className}`}
    >
      <div className="aspect-[2/3] w-full overflow-hidden bg-[#090D16] relative">
        <PosterImage
          path={movie.poster_path}
          title={title}
          size="w500"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Badge Rating & Tipe Tayangan di Kiri Atas */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-[#090D16]/85 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded-lg text-xs font-semibold text-amber-400">
            <HiStar className="w-3.5 h-3.5 shrink-0" />
            <span>{rating}</span>
          </div>
          {mediaType === 'tv' && (
            <span className="bg-red-600/90 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-lg">
              TV
            </span>
          )}
        </div>

        {/* Tombol Simpan / Indikator Sudah Ditonton di Kanan Atas */}
        <button
          type="button"
          onClick={handleToggleWatchlist}
          disabled={isSaving}
          title={
            savedStatus === 'watched'
              ? 'Sudah Ditonton (Klik untuk hapus dari koleksi)'
              : savedStatus === 'watchlist'
                ? 'Hapus dari Watchlist'
                : 'Simpan ke Watchlist'
          }
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md border transition-all duration-200 z-10 ${
            savedStatus === 'watched'
              ? 'bg-emerald-600/90 border-emerald-400/60 text-white'
              : savedStatus === 'watchlist'
                ? 'bg-red-600/90 border-red-400/60 text-white'
                : 'bg-[#090D16]/75 border-white/15 text-slate-200 hover:bg-red-600 hover:border-red-500 hover:text-white'
          }`}
        >
          {savedStatus === 'watched' ? (
            <HiCheckCircle className="w-4 h-4" />
          ) : savedStatus === 'watchlist' ? (
            <HiHeart className="w-4 h-4" />
          ) : (
            <HiOutlineHeart className="w-4 h-4" />
          )}
        </button>

        {/* Overlay Gradient & Judul */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/35 to-transparent opacity-90 group-hover:opacity-95 transition-opacity" />

        <div
          className={`absolute inset-x-0 bottom-0 py-3.5 pr-3.5 ${
            isRanked ? 'pl-7 sm:pl-8' : 'pl-3.5'
          } flex flex-col justify-end`}
        >
          <h3 className="text-sm font-semibold text-[#F1F5F9] line-clamp-2 leading-snug group-hover:text-red-400 transition-colors">
            {title}
          </h3>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-1 font-medium">
            <span>{year}</span>
            {movie.userRating > 0 && (
              <span className="text-emerald-400 font-semibold">Skormu: {movie.userRating}/10</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
