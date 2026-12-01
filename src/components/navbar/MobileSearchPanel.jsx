import React from 'react';
import { Link } from 'react-router-dom';
import { HiMagnifyingGlass, HiXMark } from 'react-icons/hi2';

// Panel pencarian layar kecil + tautan navigasi. `children` = dropdown pencarian.
const MobileSearchPanel = ({ user, searchTerm, onTermChange, onSubmit, onClear, children }) => (
  <div className="md:hidden px-4 pb-4 pt-1 border-t border-slate-800/80 bg-[#0f172a]">
    <form onSubmit={onSubmit} className="relative flex items-center">
      <HiMagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3.5" />
      <input
        type="text"
        placeholder="Cari film, serial TV, atau aktor..."
        value={searchTerm}
        onChange={(e) => onTermChange(e.target.value)}
        autoFocus
        className="w-full bg-slate-800 text-white placeholder-slate-400 text-sm rounded-full pl-10 pr-9 py-2 border border-slate-700 focus:outline-none focus:border-red-500"
      />
      {searchTerm && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-3 text-slate-400 hover:text-white"
        >
          <HiXMark className="w-4 h-4" />
        </button>
      )}
    </form>

    {children}

    <div className="flex items-center gap-4 text-xs font-medium text-slate-300 px-1 mt-3">
      <Link to="/" className="hover:text-white">
        Home
      </Link>
      <Link to="/search" className="hover:text-white">
        Explore
      </Link>
      {user && (
        <Link to="/watchlist" className="hover:text-white">
          Jurnal & Watchlist
        </Link>
      )}
    </div>
  </div>
);

export default MobileSearchPanel;
