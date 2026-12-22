import React, { useState } from 'react';
import { HiTv, HiArrowTopRightOnSquare, HiChevronDown } from 'react-icons/hi2';

const INITIAL_LIMIT = 4;

const buildProviderGroups = (watchProviders) => {
  if (!watchProviders) return [];
  const seen = new Set();
  const dedupe = (list = []) =>
    list.filter((item) => {
      if (!item?.provider_id || seen.has(item.provider_id)) return false;
      seen.add(item.provider_id);
      return true;
    });

  return [
    { label: 'Langganan / Streaming', items: dedupe(watchProviders.flatrate) },
    { label: 'Gratis', items: dedupe(watchProviders.free) },
    { label: 'Gratis dengan Iklan', items: dedupe(watchProviders.ads) },
    { label: 'Sewa Digital', items: dedupe(watchProviders.rent) },
    { label: 'Beli Digital', items: dedupe(watchProviders.buy) },
  ].filter((group) => group.items.length > 0);
};

const ProviderRow = ({ provider }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex items-center gap-3 bg-[#090D16]/85 hover:bg-[#090D16] border border-white/10 hover:border-white/20 rounded-xl px-2.5 py-2 transition-colors">
      {provider.logo_path && !imgError ? (
        <img
          src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
          alt={provider.provider_name}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10"
        />
      ) : (
        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
          <HiTv className="w-4 h-4 text-slate-400" />
        </div>
      )}
      <p className="text-xs sm:text-[13px] font-semibold text-[#F1F5F9] leading-snug truncate">
        {provider.provider_name}
      </p>
    </div>
  );
};

const ProviderGroup = ({ group }) => {
  const [showAll, setShowAll] = useState(false);
  const hasMore = group.items.length > INITIAL_LIMIT;
  const visibleItems = showAll ? group.items : group.items.slice(0, INITIAL_LIMIT);

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
        {group.label}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
        {visibleItems.map((provider) => (
          <ProviderRow key={provider.provider_id} provider={provider} />
        ))}
      </div>
      {hasMore && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-red-400 transition-colors"
        >
          <span>
            {showAll
              ? 'Tampilkan lebih sedikit'
              : `Lihat ${group.items.length - INITIAL_LIMIT} platform lainnya`}
          </span>
          <HiChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-300 ${
              showAll ? 'rotate-180' : ''
            }`}
          />
        </button>
      )}
    </div>
  );
};

const WhereToWatch = ({ watchProviders }) => {
  const groups = buildProviderGroups(watchProviders);

  return (
    <div
      style={{ '--stagger-index': 4 }}
      className="bg-[#111827]/85 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl shadow-black/40 animate-card-reveal"
    >
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
        <h3 className="text-base font-bold text-[#F1F5F9] flex items-center gap-2.5">
          <span className="w-1 h-5 bg-gradient-to-b from-red-500 to-rose-600 rounded-full" />
          <span>Tersedia di Indonesia</span>
        </h3>
        <HiTv className="w-4 h-4 text-slate-400 shrink-0" />
      </div>

      {groups.length > 0 ? (
        <>
          <div className="space-y-4">
            {groups.map((group) => (
              <ProviderGroup key={group.label} group={group} />
            ))}
          </div>

          {watchProviders?.link && (
            <a
              href={watchProviders.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-red-500/35 text-xs font-medium text-slate-300 hover:text-white transition-all duration-200"
            >
              <span>Tautan resmi via TMDB</span>
              <HiArrowTopRightOnSquare className="w-3.5 h-3.5" />
            </a>
          )}
        </>
      ) : (
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Belum tersedia informasi platform streaming resmi untuk wilayah Indonesia.
        </p>
      )}
    </div>
  );
};

export default WhereToWatch;