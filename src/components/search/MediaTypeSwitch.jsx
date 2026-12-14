import React from 'react';
import { HiFilm, HiTv, HiUsers } from 'react-icons/hi2';

// Sakelar 3 kategori: Film | Serial TV | Pemeran
const MediaTypeSwitch = ({ mediaType, onSwitch }) => (
  <div className="inline-flex p-1 rounded-xl bg-[#090D16]/90 border border-white/10 shrink-0 self-start">
    <button
      type="button"
      onClick={() => onSwitch('movie')}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
        mediaType === 'movie'
          ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/20'
          : 'text-slate-400 hover:text-[#F1F5F9]'
      }`}
    >
      <HiFilm className="w-4 h-4" />
      <span>Film</span>
    </button>

    <button
      type="button"
      onClick={() => onSwitch('tv')}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
        mediaType === 'tv'
          ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/20'
          : 'text-slate-400 hover:text-[#F1F5F9]'
      }`}
    >
      <HiTv className="w-4 h-4" />
      <span>Serial TV</span>
    </button>

    <button
      type="button"
      onClick={() => onSwitch('person')}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
        mediaType === 'person'
          ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/20'
          : 'text-slate-400 hover:text-[#F1F5F9]'
      }`}
    >
      <HiUsers className="w-4 h-4" />
      <span>Pemeran</span>
    </button>
  </div>
);

export default MediaTypeSwitch;
