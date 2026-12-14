import React from 'react';
import { Link } from 'react-router-dom';
import { HiStar } from 'react-icons/hi2';
import PosterImage from '../PosterImage';

// Bagian atas halaman: backdrop, poster dengan ambient glow, judul, genre interaktif, dan tombol aksi
const DetailHero = ({ detail, mediaType, title, secondaryTitle, releaseYear, children }) => (
  <div className="relative pt-24 pb-12 lg:pt-32 lg:pb-16 overflow-hidden">
    {detail.backdrop_path && (
      <div
        className="absolute inset-0 bg-cover bg-center opacity-35 scale-105"
        style={{
          backgroundImage: `url(https://image.tmdb.org/t/p/original${detail.backdrop_path})`,
        }}
      />
    )}
    <div className="absolute inset-0 bg-gradient-to-r from-[#090D16] via-[#090D16]/92 to-[#090D16]/72" />
    <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#090D16] via-[#090D16]/80 to-transparent" />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row gap-8 lg:gap-10 items-center md:items-start">
      <div className="relative shrink-0">
        <div
          aria-hidden="true"
          className="absolute -inset-3 rounded-3xl bg-red-600/20 blur-2xl opacity-70 pointer-events-none"
        />
        <PosterImage
          path={detail.poster_path}
          title={title}
          size="w500"
          className="relative w-52 sm:w-60 lg:w-72 aspect-[2/3] object-cover rounded-2xl shadow-2xl shadow-black/70 border border-white/15"
        />
      </div>

      <div className="flex-1 text-center md:text-left md:pt-3">
        <div className="inline-flex items-center gap-2 mb-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              mediaType === 'tv'
                ? 'bg-red-600/20 text-red-300 border border-red-500/40'
                : 'bg-white/10 text-[#F1F5F9] border border-white/15 backdrop-blur-md'
            }`}
          >
            {mediaType === 'tv' ? 'Serial TV' : 'Film Layar Lebar'}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F1F5F9] leading-tight pb-2 tracking-tight">
          {title}
        </h1>
        {secondaryTitle && (
          <p className="text-base sm:text-lg text-slate-400 font-medium -mt-1 mb-3">
            {secondaryTitle}
          </p>
        )}

        <div className="flex flex-wrap justify-center md:justify-start items-center gap-2.5 mt-1 mb-4 text-xs sm:text-sm text-slate-300 font-medium">
          <span className="bg-white/10 border border-white/15 px-2.5 py-1 rounded-lg text-[#F1F5F9] font-semibold">
            {releaseYear}
          </span>
          <span className="inline-flex items-center gap-1 bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 rounded-lg text-amber-300 font-bold text-sm">
            <HiStar className="w-4 h-4" />
            {detail.vote_average ? detail.vote_average.toFixed(1) : 'N/A'}
          </span>

          {mediaType === 'movie' && detail.runtime > 0 && (
            <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-slate-300">
              {detail.runtime} menit
            </span>
          )}

          {mediaType === 'tv' && detail.number_of_seasons > 0 && (
            <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-slate-300">
              {detail.number_of_seasons} Season ({detail.number_of_episodes} Episode)
            </span>
          )}
        </div>

        {/* Interactive Clickable Genre Pills */}
        {detail.genres?.length > 0 && (
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-2 mb-5">
            {detail.genres.map((genre) => (
              <Link
                key={genre.id}
                to={`/search?type=${mediaType}&genre=${genre.id}`}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-[#111827]/85 hover:bg-red-600/20 text-slate-200 hover:text-red-300 border border-white/10 hover:border-red-500/40 transition-colors"
              >
                {genre.name}
              </Link>
            ))}
          </div>
        )}

        {detail.tagline && (
          <p className="italic text-slate-400 text-sm sm:text-base mb-6">"{detail.tagline}"</p>
        )}

        {children}
      </div>
    </div>
  </div>
);

export default DetailHero;
