import React from 'react';
import { Link } from 'react-router-dom';
import { HiUser } from 'react-icons/hi2';
import { getDisplayTitle } from '../../utils/title';

// Grid kartu aktor & aktris dengan dukungan staggered reveal
const PersonGrid = ({ people, stagger = false }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
    {people.map((person, index) => {
      const knownForText = (person.known_for || [])
        .map((k) => getDisplayTitle(k, ''))
        .filter(Boolean)
        .slice(0, 2)
        .join(', ');

      return (
        <div
          key={person.id}
          style={stagger ? { '--stagger-index': Math.min(index, 14) } : undefined}
          className={stagger ? 'animate-card-reveal' : undefined}
        >
          <Link
            to={`/actor/${person.id}`}
            className="group relative block rounded-2xl overflow-hidden bg-[#111827]/90 border border-white/10 hover:border-white/25 shadow-xl shadow-black/40 transition-all duration-300 hover:-translate-y-1.5"
          >
            <div className="aspect-[2/3] w-full overflow-hidden bg-[#090D16] relative flex items-center justify-center">
              {person.profile_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w500${person.profile_path}`}
                  alt={person.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <HiUser className="w-16 h-16 text-slate-600" />
              )}

              <span className="absolute top-2.5 left-2.5 bg-[#090D16]/85 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded-lg text-[11px] font-semibold text-sky-300">
                {person.known_for_department || 'Acting'}
              </span>

              <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/35 to-transparent opacity-90 group-hover:opacity-95 transition-opacity" />

              <div className="absolute inset-x-0 bottom-0 p-3.5">
                <h3 className="text-sm font-semibold text-[#F1F5F9] line-clamp-1 group-hover:text-red-400 transition-colors">
                  {person.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                  {knownForText || 'Lihat profil & karya'}
                </p>
              </div>
            </div>
          </Link>
        </div>
      );
    })}
  </div>
);

export default PersonGrid;