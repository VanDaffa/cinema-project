import React from 'react';
import { Link } from 'react-router-dom';
import { HiBookmark, HiArrowRightOnRectangle, HiChevronDown } from 'react-icons/hi2';

// Avatar + menu akun (Jurnal & Watchlist, Logout)
const UserMenu = ({ user, isOpen, menuRef, onToggle, onLogout }) => (
  <div ref={menuRef} className="relative">
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-2 p-1 pr-2.5 rounded-full bg-slate-800/80 hover:bg-slate-800 border border-slate-700 transition-colors"
    >
      <img
        className="w-8 h-8 rounded-full object-cover"
        src={
          user.photoURL || 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png'
        }
        alt={user.displayName || 'User Avatar'}
      />
      <HiChevronDown
        className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
          isOpen ? 'rotate-180' : ''
        }`}
      />
    </button>

    {isOpen && (
      <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl py-2 z-50">
        <div className="px-4 py-2.5 border-b border-slate-800">
          <p className="text-sm font-semibold text-white truncate">
            {user.displayName || 'Pengguna CINEMAXII'}
          </p>
          <p className="text-xs text-slate-400 truncate">{user.email}</p>
        </div>

        <Link
          to="/watchlist"
          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <HiBookmark className="w-4 h-4 text-red-500" />
          <span>Jurnal & Watchlist</span>
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors text-left"
        >
          <HiArrowRightOnRectangle className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    )}
  </div>
);

export default UserMenu;
