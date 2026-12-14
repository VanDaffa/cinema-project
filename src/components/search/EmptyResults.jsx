import React from 'react';
import { HiFunnel } from 'react-icons/hi2';

const EmptyResults = ({ typeLabel, onReset }) => (
  <div className="bg-[#111827]/75 backdrop-blur-xl border border-white/10 rounded-2xl py-16 px-6 text-center flex flex-col items-center shadow-xl shadow-black/30">
    <HiFunnel className="w-10 h-10 text-slate-500 mb-3" />
    <h2 className="text-xl font-bold text-[#F1F5F9] mb-1.5">{typeLabel} tidak ditemukan</h2>
    <p className="text-sm text-slate-400 max-w-md mb-5">
      Tidak ada hasil yang cocok dengan kata kunci atau filter yang dipilih.
    </p>
    <button
      type="button"
      onClick={onReset}
      className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-md shadow-red-600/20 transition-all"
    >
      Tampilkan Daftar Populer
    </button>
  </div>
);

export default EmptyResults;
