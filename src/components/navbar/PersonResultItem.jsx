import React from 'react';
import { HiUser } from 'react-icons/hi2';
import { getDisplayTitle } from '../../utils/title';

const PersonResultItem = ({ person, onSelect }) => {
  const knownForTitles = (person.known_for || [])
    .map((k) => getDisplayTitle(k, ''))
    .filter(Boolean)
    .slice(0, 2)
    .join(', ');

  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full flex items-center gap-3 p-3 hover:bg-slate-800/80 transition-colors text-left"
    >
      <div className="w-11 h-11 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
        {person.profile_path ? (
          <img
            src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
            alt={person.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <HiUser className="w-5 h-5 text-slate-400" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-white truncate">{person.name}</p>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30 shrink-0">
            {person.known_for_department || 'Pemeran'}
          </span>
        </div>
        <p className="text-xs text-slate-400 truncate mt-0.5">
          {knownForTitles ? `Dikenal lewat: ${knownForTitles}` : 'Lihat profil & filmografi'}
        </p>
      </div>
    </button>
  );
};

export default PersonResultItem;
