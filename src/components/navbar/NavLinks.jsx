import React from 'react';
import { Link } from 'react-router-dom';

// Menu navigasi utama (desktop)
const NavLinks = ({ user, pathname }) => {
  const isActive = (path) => pathname === path;

  return (
    <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
      <Link
        to="/"
        className={`transition-colors ${
          isActive('/') ? 'text-white font-semibold' : 'text-slate-400 hover:text-white'
        }`}
      >
        Home
      </Link>
      <Link
        to="/search"
        className={`transition-colors ${
          isActive('/search') ? 'text-white font-semibold' : 'text-slate-400 hover:text-white'
        }`}
      >
        Explore
      </Link>
      {user && (
        <Link
          to="/watchlist"
          className={`transition-colors ${
            isActive('/watchlist') ? 'text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Jurnal & Watchlist
        </Link>
      )}
    </nav>
  );
};

export default NavLinks;
