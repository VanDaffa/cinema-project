// Pusat URL gambar TMDB, agar ukuran dan alamat dasarnya tidak tersebar di banyak komponen.
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

// size: 'w92' | 'w185' | 'w300' | 'w500' | 'w780' | 'w1280' | 'original' | ...
export const tmdbImageUrl = (path, size) => (path ? `${IMAGE_BASE}/${size}${path}` : null);

// srcset dari daftar [lebar, deskriptor], mis. [['w780', 780], ['w1280', 1280]]
export const tmdbSrcSet = (path, variants) =>
  path
    ? variants.map(([size, width]) => `${IMAGE_BASE}/${size}${path} ${width}w`).join(', ')
    : undefined;
