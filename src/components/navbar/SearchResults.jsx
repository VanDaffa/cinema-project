import React from 'react';
import MediaResultItem from './MediaResultItem';
import PersonResultItem from './PersonResultItem';

// Hasil pencarian cepat, dikelompokkan: Film & Serial TV, lalu Aktor & Aktris
const SearchResults = ({
  searchTerm,
  mediaResults,
  personResults,
  onSelectMedia,
  onSelectPerson,
  onSubmitAll,
}) => (
  <>
    <div className="max-h-[26rem] overflow-y-auto divide-y divide-slate-800/80">
      {/* KELOMPOK 1: FILM & SERIAL TV */}
      {mediaResults.length > 0 && (
        <div>
          <div className="px-3.5 py-2 bg-slate-950/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Film & Serial TV
          </div>
          <div className="divide-y divide-slate-800/60">
            {mediaResults.map((item) => (
              <MediaResultItem
                key={`${item.media_type}_${item.id}`}
                item={item}
                onSelect={() => onSelectMedia(item)}
              />
            ))}
          </div>
        </div>
      )}

      {/* KELOMPOK 2: AKTOR & AKTRIS */}
      {personResults.length > 0 && (
        <div>
          <div className="px-3.5 py-2 bg-slate-950/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Aktor & Aktris
          </div>
          <div className="divide-y divide-slate-800/60">
            {personResults.map((person) => (
              <PersonResultItem
                key={`person_${person.id}`}
                person={person}
                onSelect={() => onSelectPerson(person)}
              />
            ))}
          </div>
        </div>
      )}
    </div>

    <button
      type="button"
      onClick={onSubmitAll}
      className="w-full py-2.5 px-4 bg-slate-800/80 hover:bg-red-600 text-xs font-semibold text-slate-200 hover:text-white transition-colors text-center"
    >
      Lihat semua hasil untuk "{searchTerm}"
    </button>
  </>
);

export default SearchResults;
