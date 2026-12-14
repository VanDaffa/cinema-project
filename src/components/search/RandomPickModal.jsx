import React, { useState } from 'react';
import toast from 'react-hot-toast';
import {
  HiSparkles,
  HiXMark,
  HiStar,
  HiArrowPath,
  HiInformationCircle,
  HiHeart,
  HiOutlineHeart,
  HiCheckCircle,
} from 'react-icons/hi2';
import { getDisplayTitle } from '../../utils/title';
import { tmdbImageUrl } from '../../utils/tmdbImage';
import { useAuth } from '../../context/AuthContext';
import { useWatchlist } from '../../context/WatchlistContext';
import PosterImage from '../PosterImage';

// Jendela spotlight hasil "Pilihkan ... Acak" dengan tombol simpan langsung ke Watchlist
const RandomPickModal = ({ pick, isPicking, onClose, onRandomizeAgain, onViewDetail }) => {
  const { user } = useAuth();
  const { getStatus, saveEntry, removeEntry } = useWatchlist();
  const [isSaving, setIsSaving] = useState(false);

  const mediaType =
    pick?.media_type || (pick?.first_air_date && !pick?.release_date ? 'tv' : 'movie');
  const title = getDisplayTitle(pick);
  const releaseDate = pick?.release_date || pick?.first_air_date || '';
  const savedStatus = user && pick?.id ? getStatus(mediaType, pick.id) : null;

  const handleToggleWatchlist = async () => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu untuk menyimpan tayangan.');
      return;
    }
    if (isSaving || !pick?.id) return;
    setIsSaving(true);

    try {
      if (savedStatus) {
        await removeEntry(mediaType, pick.id);
        toast.success(`"${title}" dihapus dari koleksi.`);
      } else {
        await saveEntry(
          {
            id: pick.id,
            media_type: mediaType,
            title,
            poster_path: pick.poster_path,
            release_date: releaseDate,
            vote_average: pick.vote_average,
          },
          { status: 'watchlist' },
        );
        toast.success(`"${title}" ditambahkan ke Watchlist.`);
      }
    } catch (error) {
      console.error('Gagal memperbarui watchlist:', error);
      toast.error('Terjadi kesalahan saat memperbarui koleksi.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[#111827] border border-white/15 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl shadow-black/70"
      >
        {/* Ambient Blurred Backdrop Header */}
        {(pick.backdrop_path || pick.poster_path) && (
          <div className="relative h-24 overflow-hidden">
            <img
              src={tmdbImageUrl(pick.backdrop_path || pick.poster_path, 'w780')}
              alt=""
              className="w-full h-full object-cover opacity-45 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#090D16]/40 via-[#111827]/75 to-[#111827]" />
          </div>
        )}

        <div
          className={`flex items-center justify-between px-5 py-3.5 ${
            pick.backdrop_path || pick.poster_path ? '-mt-24 relative z-10' : 'border-b border-white/10'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#090D16]/80 backdrop-blur-md border border-white/15 text-xs font-bold uppercase tracking-wider text-red-400">
            <HiSparkles className="w-4 h-4" />
            <span>Rekomendasi Acak Untukmu</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1.5 rounded-full bg-[#090D16]/75 border border-white/10 backdrop-blur-md"
          >
            <HiXMark className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 pt-6 flex flex-col sm:flex-row gap-5 items-center sm:items-start relative z-10">
          <PosterImage
            path={pick.poster_path}
            title={title}
            size="w500"
            className="w-36 aspect-[2/3] object-cover rounded-xl shadow-xl shadow-black/60 border border-white/15 shrink-0"
          />
          <div className="flex-1 text-center sm:text-left min-w-0">
            <h3 className="text-xl font-bold text-[#F1F5F9] leading-snug">{title}</h3>
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-slate-300 mt-1.5 mb-3">
              <span className="bg-white/10 border border-white/10 px-2 py-0.5 rounded-md font-semibold">
                {(releaseDate || 'TBA').slice(0, 4)}
              </span>
              <span className="inline-flex items-center gap-1 bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 rounded-md text-amber-300 font-semibold">
                <HiStar className="w-3.5 h-3.5" />
                {pick.vote_average ? pick.vote_average.toFixed(1) : 'N/A'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 line-clamp-4 leading-relaxed">
              {pick.overview || 'Sinopsis belum tersedia.'}
            </p>
          </div>
        </div>

        <div className="px-5 py-3.5 bg-[#090D16]/80 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleToggleWatchlist}
            disabled={isSaving}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
              savedStatus === 'watched'
                ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                : savedStatus === 'watchlist'
                  ? 'bg-red-600/20 border-red-500/50 text-red-300'
                  : 'bg-white/5 hover:bg-white/10 border-white/15 text-[#F1F5F9]'
            }`}
          >
            {savedStatus === 'watched' ? (
              <>
                <HiCheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Ditonton</span>
              </>
            ) : savedStatus === 'watchlist' ? (
              <>
                <HiHeart className="w-4 h-4 text-red-400" />
                <span>Di Watchlist</span>
              </>
            ) : (
              <>
                <HiOutlineHeart className="w-4 h-4" />
                <span>Watchlist</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onRandomizeAgain}
              disabled={isPicking}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold text-[#F1F5F9] border border-white/15 transition-colors"
            >
              <HiArrowPath className={`w-4 h-4 ${isPicking ? 'animate-spin' : ''}`} />
              <span>Acak Lagi</span>
            </button>
            <button
              type="button"
              onClick={onViewDetail}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-xs sm:text-sm font-semibold text-white shadow-md shadow-red-600/20 transition-all"
            >
              <HiInformationCircle className="w-4 h-4" />
              <span>Lihat Detail</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RandomPickModal;
