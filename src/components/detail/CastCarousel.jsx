import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HiChevronLeft, HiChevronRight, HiUser } from 'react-icons/hi2';
import useCarouselScroll from '../../hooks/useCarouselScroll';
import SectionHeading from './SectionHeading';

const CastAvatar = ({ profilePath, name }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="w-20 h-20 mx-auto mb-2.5 rounded-full overflow-hidden border-2 border-white/15 group-hover:border-red-500 transition-colors bg-[#090D16] flex items-center justify-center shadow-md">
      {profilePath && !imgError ? (
        <img
          src={`https://image.tmdb.org/t/p/w200${profilePath}`}
          alt={name}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      ) : (
        <HiUser className="w-9 h-9 text-slate-500" />
      )}
    </div>
  );
};

const CastCarousel = ({ cast }) => {
  const { ref, isLeftEnd, isRightEnd, update, scrollBy } = useCarouselScroll(cast.length);

  return (
    <section style={{ '--stagger-index': 4 }} className="mb-10 animate-card-reveal">
      <SectionHeading badge={`${cast.length} pemeran`} className="mb-5">
        Pemeran Utama
      </SectionHeading>

      <div className="relative flex items-center">
        {!isLeftEnd && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 inset-y-0 w-10 bg-gradient-to-r from-[#090D16] to-transparent z-10"
            />
            <button
              type="button"
              onClick={() => scrollBy(-360)}
              aria-label="Geser pemeran ke kiri"
              className="absolute left-0 sm:-left-3 z-20 bg-[#090D16]/90 hover:bg-red-600 text-white p-1.5 rounded-full border border-white/15 shadow-lg backdrop-blur-md active:scale-95 transition-all"
            >
              <HiChevronLeft className="w-5 h-5" />
            </button>
          </>
        )}

        <div
          ref={ref}
          onScroll={update}
          className="flex overflow-x-auto gap-3.5 py-1.5 scrollbar-hide w-full scroll-smooth"
        >
          {cast.map((actor, index) => (
            <Link
              to={`/actor/${actor.id}`}
              key={`${actor.id}-${actor.character || index}`}
              title={`${actor.name}${actor.character ? ` sebagai ${actor.character}` : ''}`}
              className="w-32 sm:w-36 shrink-0 text-center group cursor-pointer bg-[#111827]/75 border border-white/10 hover:border-red-500/40 hover:-translate-y-1 rounded-2xl p-3 transition-all duration-200"
            >
              <CastAvatar profilePath={actor.profile_path} name={actor.name} />
              <p className="text-xs font-semibold text-[#F1F5F9] group-hover:text-red-400 transition-colors line-clamp-1">
                {actor.name}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                {actor.character || 'Pemeran'}
              </p>
            </Link>
          ))}
        </div>

        {!isRightEnd && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 inset-y-0 w-10 bg-gradient-to-l from-[#090D16] to-transparent z-10"
            />
            <button
              type="button"
              onClick={() => scrollBy(360)}
              aria-label="Geser pemeran ke kanan"
              className="absolute right-0 sm:-right-3 z-20 bg-[#090D16]/90 hover:bg-red-600 text-white p-1.5 rounded-full border border-white/15 shadow-lg backdrop-blur-md active:scale-95 transition-all"
            >
              <HiChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default CastCarousel;