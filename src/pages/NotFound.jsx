import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold tracking-widest uppercase text-red-500">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-white">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm sm:text-base text-zinc-400">
        Alamat yang kamu tuju tidak tersedia, telah dipindahkan, atau memiliki
        parameter ID yang tidak valid.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
        >
          Kembali ke Beranda
        </Link>
        <Link
          to="/search"
          className="px-5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition-colors"
        >
          Eksplorasi Katalog
        </Link>
      </div>
    </main>
  );
}