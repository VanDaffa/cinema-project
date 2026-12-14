import React from 'react';
import { HiTv, HiArrowTopRightOnSquare } from 'react-icons/hi2';

const buildProviderGroups = (watchProviders) => {
  if (!watchProviders) return [];
  const seen = new Set();
  const dedupe = (list = []) =>
    list.filter((item) => {
      if (seen.has(item.provider_id)) return false;
      seen.add(item.provider_id);
      return true;
    });

  return [
    { label: 'Langganan / Streaming', items: dedupe(watchProviders.flatrate) },
    { label: 'Sewa Digital', items: dedupe(watchProviders.rent) },
    { label: 'Beli Digital', items: dedupe(watchProviders.buy) },
  ].filter((group) => group.items.length > 0);
};

const WhereToWatch = ({ watchProviders }) => {
  const groups = buildProviderGroups(watchProviders);

  return (
    <div className="bg-[#111827]/85 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl shadow-black/40">
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
        <h3 className="text-base font-bold text-[#F1F5F9] flex items-center gap-2.5">
          <span className="w-1 h-5 bg-red-600 rounded-full" />
          <span>Tersedia di (ID)</span>
        </h3>
        <HiTv className="w-4 h-4 text-slate-400" />
      </div>

      {groups.length > 0 ? (
        <>
          <div className="space-y-4">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  {group.label}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {group.items.slice(0, 6).map((provider) => (
                    <div
                      key={provider.provider_id}
                      className="flex items-center gap-2.5 bg-[#090D16]/85 border border-white/10 rounded-xl p-2"
                    >
                      <img
                        src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                        alt={provider.provider_name}
                        className="w-8 h-8 rounded-lg shrink-0"
                      />
                      <p className="text-xs font-semibold text-[#F1F5F9] truncate">
                        {provider.provider_name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {watchProviders?.link && (
            <a
              href={watchProviders.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-400 transition-colors"
            >
              <span>Lihat tautan resmi via TMDB</span>
              <HiArrowTopRightOnSquare className="w-3.5 h-3.5" />
            </a>
          )}
        </>
      ) : (
        <p className="text-xs text-slate-400 leading-relaxed">
          Belum tersedia informasi platform streaming resmi untuk wilayah Indonesia.
        </p>
      )}
    </div>
  );
};

export default WhereToWatch;
