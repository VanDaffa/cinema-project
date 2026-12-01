import React, { useEffect, useState } from 'react';
import { HiFilm } from 'react-icons/hi2';
import { tmdbImageUrl } from '../utils/tmdbImage';

// Placeholder lokal (tanpa jaringan): dipakai saat poster tidak ada atau gagal dimuat.
// Ukurannya mengikuti className yang diberikan pemanggil, jadi tata letak tidak bergeser.
const PosterFallback = ({ title, className, showTitle }) => (
  <div
    role="img"
    aria-label={title ? `Poster tidak tersedia: ${title}` : 'Poster tidak tersedia'}
    className={`${className} flex flex-col items-center justify-center gap-2 p-2 text-center overflow-hidden bg-gradient-to-b from-slate-800 to-slate-900 text-slate-500`}
  >
    <HiFilm aria-hidden="true" className="w-1/3 max-w-10 h-auto opacity-70" />
    {showTitle && title && (
      <span className="text-[11px] sm:text-xs font-medium leading-snug text-slate-400 line-clamp-3">
        {title}
      </span>
    )}
  </div>
);

// Gambar poster TMDB dengan placeholder lokal otomatis (poster kosong atau gagal dimuat).
const PosterImage = ({ path, title, size = 'w500', loading, className = '', showTitle = true }) => {
  const [failed, setFailed] = useState(false);

  // Coba lagi jika poster yang ditampilkan berganti
  useEffect(() => {
    setFailed(false);
  }, [path]);

  if (!path || failed) {
    return <PosterFallback title={title} className={className} showTitle={showTitle} />;
  }

  return (
    <img
      src={tmdbImageUrl(path, size)}
      alt={title}
      loading={loading}
      className={className}
      onError={() => setFailed(true)}
    />
  );
};

export default PosterImage;
