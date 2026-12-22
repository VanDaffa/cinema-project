import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiStar, HiClock } from 'react-icons/hi2';
import PosterImage from '../PosterImage';

const HERO_STATUS_BADGE = {
  'Returning Series': {
    label: 'Sedang Tayang',
    className: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  },
  Ended: {
    label: 'Tamat',
    className: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  },
  Canceled: {
    label: 'Dibatalkan',
    className: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  },
  'Post Production': {
    label: 'Pasca-Produksi',
    className: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  },
  'In Production': {
    label: 'Dalam Produksi',
    className: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  },
  Planned: {
    label: 'Direncanakan',
    className: 'bg-white/10 text-slate-300 border-white/15',
  },
};

function formatRuntime(minutes) {
  if (!minutes || minutes <= 0) return '';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} menit`;
  return mins > 0 ? `${hours}j ${mins}m` : `${hours} jam`;
}

// Komponen backdrop dengan fade-in mulus & deteksi gambar yang sudah tersimpan di cache
const HeroBackdrop = ({ path }) => {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current?.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  return (
    <img
      ref={imgRef}
      src={`https://image.tmdb.org/t/p/w1280${path}`}
      alt=""
      aria-hidden="true"
      decoding="async"
      fetchPriority="high"
      onLoad={() => setLoaded(true)}
      className={`absolute inset-0 w-full h-full object-cover scale-105 transition-opacity duration-700 ease-out ${
        loaded ? 'opacity-40' : 'opacity-0'
      }`}
    />
  );
};

// Bagian atas halaman: backdrop progresif, poster glow, metadata rapi, dan animasi beruntun
const DetailHero = ({ detail, mediaType, title, secondaryTitle, releaseYear, children }) => {
  const statusBadge = detail.status ? HERO_STATUS_BADGE[detail.status] : null;
  const formattedRuntime = mediaType === 'movie' ? formatRuntime(detail.runtime) : '';
  const voteCount = Number(detail.vote_count || 0);

  return (
    <div className="relative pt-24 pb-12 lg:pt-32 lg:pb-16 overflow-hidden">
      {detail.backdrop_path && <HeroBackdrop key={detail.backdrop_path} path={detail.backdrop_path} />}

      {/* Lapisan vignette gelap agar teks selalu tajam & menyatu mulus ke bawah */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#090D16] via-[#090D16]/90 to-[#090D16]/65" />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#090D16]/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#090D16] via-[#090D16]/85 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row gap-8 lg:gap-11 items-center md:items-start">
        {/* Poster dengan ambient glow */}
        <div
          style={{ '--stagger-index': 0 }}
          className="relative shrink-0 animate-card-reveal"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-3xl bg-red-600/20 blur-2xl opacity-75 pointer-events-none"
          />
          <PosterImage
            path={detail.poster_path}
            title={title}
            size="w500"
            className="relative w-52 sm:w-60 lg:w-72 aspect-[2/3] object-cover rounded-2xl shadow-2xl shadow-black/70 border border-white/15"
          />
        </div>

        {/* Kolom Informasi Utama dengan staggered reveal */}
        <div className="flex-1 text-center md:text-left md:pt-2 min-w-0">
          <div
            style={{ '--stagger-index': 1 }}
            className="flex flex-wrap justify-center md:justify-start items-center gap-2 mb-3 animate-card-reveal"
          >
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                mediaType === 'tv'
                  ? 'bg-red-600/20 text-red-300 border border-red-500/40'
                  : 'bg-white/10 text-[#F1F5F9] border border-white/15 backdrop-blur-md'
              }`}
            >
              {mediaType === 'tv' ? 'Serial TV' : 'Film Layar Lebar'}
            </span>
            {statusBadge && (
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-md ${statusBadge.className}`}
              >
                {statusBadge.label}
              </span>
            )}
          </div>

          <h1
            style={{ '--stagger-index': 2 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F1F5F9] leading-tight pb-2 tracking-tight break-words animate-card-reveal"
          >
            {title}
          </h1>

          {secondaryTitle && (
            <p
              style={{ '--stagger-index': 3 }}
              className="text-base sm:text-lg text-slate-400 font-medium -mt-1 mb-3 animate-card-reveal"
            >
              {secondaryTitle}
            </p>
          )}

          {/* Metadata Cepat */}
          <div
            style={{ '--stagger-index': 4 }}
            className="flex flex-wrap justify-center md:justify-start items-center gap-2.5 mt-1 mb-4 text-xs sm:text-sm text-slate-300 font-medium tabular-nums animate-card-reveal"
          >
            <span className="bg-white/10 border border-white/15 px-2.5 py-1 rounded-lg text-[#F1F5F9] font-semibold">
              {releaseYear}
            </span>

            <span className="inline-flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 rounded-lg text-amber-300 font-bold text-sm">
              <HiStar className="w-4 h-4 shrink-0" />
              <span>{detail.vote_average ? detail.vote_average.toFixed(1) : 'N/A'}</span>
              {voteCount > 0 && (
                <span className="text-[11px] font-medium text-amber-200/75 hidden sm:inline">
                  ({voteCount.toLocaleString('id-ID')})
                </span>
              )}
            </span>

            {formattedRuntime && (
              <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-slate-300">
                <HiClock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{formattedRuntime}</span>
              </span>
            )}

            {mediaType === 'tv' && detail.number_of_seasons > 0 && (
              <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-slate-300">
                {detail.number_of_seasons} Season
                {detail.number_of_episodes > 0 ? ` (${detail.number_of_episodes} Episode)` : ''}
              </span>
            )}
          </div>

          {/* Genre Pills Interaktif */}
          {detail.genres?.length > 0 && (
            <div
              style={{ '--stagger-index': 5 }}
              className="flex flex-wrap justify-center md:justify-start items-center gap-2 mb-5 animate-card-reveal"
            >
              {detail.genres.map((genre) => (
                <Link
                  key={genre.id}
                  to={`/search?type=${mediaType}&genre=${genre.id}`}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-[#111827]/85 hover:bg-red-600/20 text-slate-200 hover:text-red-300 border border-white/10 hover:border-red-500/40 active:scale-95 transition-all duration-200"
                >
                  {genre.name}
                </Link>
              ))}
            </div>
          )}

          {detail.tagline && (
            <p
              style={{ '--stagger-index': 6 }}
              className="italic text-slate-400 text-sm sm:text-base mb-6 max-w-2xl mx-auto md:mx-0 animate-card-reveal"
            >
              "{detail.tagline}"
            </p>
          )}

          <div style={{ '--stagger-index': 7 }} className="animate-card-reveal">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailHero;