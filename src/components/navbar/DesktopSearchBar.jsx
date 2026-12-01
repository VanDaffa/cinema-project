import React from 'react';
import { HiMagnifyingGlass, HiXMark } from 'react-icons/hi2';

// Kolom pencarian desktop (dengan petunjuk pintasan Ctrl K). `children` = dropdown pencarian.
const DesktopSearchBar = ({
  searchRef,
  inputRef,
  searchTerm,
  onTermChange,
  onFocus,
  onSubmit,
  onClear,
  children,
}) => (
  <div ref={searchRef} className="relative hidden md:block w-80 lg:w-96">
    <form onSubmit={onSubmit} className="relative flex items-center">
      <HiMagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
      <input
        ref={inputRef}
        type="text"
        placeholder="Cari film, serial TV, atau aktor..."
        value={searchTerm}
        onFocus={onFocus}
        onChange={(e) => onTermChange(e.target.value)}
        className="w-full bg-slate-800/90 text-white placeholder-slate-400 text-sm rounded-full pl-10 pr-14 py-2 border border-slate-700 focus:outline-none focus:border-red-500 transition-colors"
      />
      {searchTerm ? (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-3 text-slate-400 hover:text-white"
        >
          <HiXMark className="w-4 h-4" />
        </button>
      ) : (
        <kbd className="absolute right-3 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-900/90 border border-slate-700 rounded-md pointer-events-none">
          Ctrl K
        </kbd>
      )}
    </form>
    {children}
  </div>
);

export default DesktopSearchBar;
