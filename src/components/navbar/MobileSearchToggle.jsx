import React from 'react';
import { HiMagnifyingGlass, HiXMark } from 'react-icons/hi2';

// Tombol buka/tutup pencarian di layar kecil
const MobileSearchToggle = ({ isOpen, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    className="md:hidden p-2 rounded-full bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700"
    aria-label="Cari tayangan atau pemeran"
  >
    {isOpen ? <HiXMark className="w-5 h-5" /> : <HiMagnifyingGlass className="w-5 h-5" />}
  </button>
);

export default MobileSearchToggle;
