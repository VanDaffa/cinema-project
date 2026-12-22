import React, { useMemo } from 'react';
import MovieCard from '../MovieCard';
import RevealSection from '../RevealSection';
import SectionHeading from './SectionHeading';

// Semesta & sekuel (collection) diurutkan kronologis berdasarkan tanggal rilis
export const CollectionSection = ({ collection, currentId }) => {
  const sortedParts = useMemo(() => {
    const parts = (collection?.parts || []).filter(Boolean);
    return [...parts].sort((a, b) => {
      const dateA = a.release_date || '';
      const dateB = b.release_date || '';
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;
      return dateA.localeCompare(dateB);
    });
  }, [collection?.parts]);

  return (
    <RevealSection>
      <section className="mt-12 border-t border-white/10 pt-10">
        <SectionHeading badge={`${sortedParts.length} film`} className="mb-6">
          Bagian dari {collection.name}
        </SectionHeading>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 sm:gap-x-5 gap-y-6">
          {sortedParts.map((part, idx) => {
            const isCurrent = String(part.id) === String(currentId);
            return (
              <div key={part.id} className="flex flex-col gap-2">
                <div className="flex items-center px-0.5">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      isCurrent
                        ? 'bg-red-600/20 text-red-300 border-red-500/50'
                        : 'bg-white/[0.04] text-slate-400 border-white/10'
                    }`}
                  >
                    {isCurrent && (
                      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    )}
                    {isCurrent ? 'Sedang Dilihat' : `Bagian #${idx + 1}`}
                  </span>
                </div>
                <MovieCard
                  movie={part}
                  mediaTypeOverride="movie"
                  className={isCurrent ? 'ring-2 ring-red-500 border-red-500' : ''}
                />
              </div>
            );
          })}
        </div>
      </section>
    </RevealSection>
  );
};

// Rekomendasi serupa
export const RecommendationSection = ({ items, mediaType }) => (
  <RevealSection delay={60}>
    <section className="mt-12 border-t border-white/10 pt-10">
      <SectionHeading badge={`${items.length} judul`} className="mb-6">
        Mungkin Kamu Suka
      </SectionHeading>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
        {items.map((rec) => (
          <MovieCard key={rec.id} movie={rec} mediaTypeOverride={mediaType} />
        ))}
      </div>
    </section>
  </RevealSection>
);