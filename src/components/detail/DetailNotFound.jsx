import React from 'react';
import { Link } from 'react-router-dom';
import { HiFilm, HiHome, HiMagnifyingGlass } from 'react-icons/hi2';
import Navbar from '../Navbar';
import Footer from '../Footer';

const DetailNotFound = () => (
  <div className="bg-[#090D16] min-h-screen text-[#F1F5F9] flex flex-col">
    <Navbar />
    <main className="flex-1 flex items-center justify-center px-4 pt-24 pb-16">
      <div className="w-full max-w-md bg-[#111827]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center shadow-2xl shadow-black/50 animate-panel-enter">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-red-600/15 border border-red-500/30 flex items-center justify-center">
          <HiFilm className="w-8 h-8 text-red-400" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9] mb-2">
          Tayangan Tidak Ditemukan
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed mb-7">
          Data film atau serial yang kamu cari mungkin sudah dihapus, URL tidak sesuai, atau sedang
          tidak tersedia.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-lg shadow-red-600/20 active:scale-95 transition-all"
          >
            <HiHome className="w-4 h-4" />
            <span>Beranda</span>
          </Link>
          <Link
            to="/search"
            className="inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white text-sm font-semibold px-5 py-2.5 rounded-full border border-white/10 active:scale-95 transition-all"
          >
            <HiMagnifyingGlass className="w-4 h-4" />
            <span>Jelajahi Katalog</span>
          </Link>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default DetailNotFound;