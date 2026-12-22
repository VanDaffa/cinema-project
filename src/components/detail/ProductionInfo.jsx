import React from 'react';
import { getLanguageName } from '../../utils/language';

const STATUS_MAP = {
  Released: { label: 'Sudah Rilis', dot: 'bg-emerald-400' },
  'Returning Series': { label: 'Sedang Tayang', dot: 'bg-emerald-400' },
  Ended: { label: 'Tamat', dot: 'bg-sky-400' },
  'Post Production': { label: 'Pasca-Produksi', dot: 'bg-amber-400' },
  'In Production': { label: 'Dalam Produksi', dot: 'bg-amber-400' },
  Planned: { label: 'Direncanakan', dot: 'bg-slate-400' },
  Rumored: { label: 'Rumor', dot: 'bg-slate-400' },
  Pilot: { label: 'Episode Pilot', dot: 'bg-amber-400' },
  Canceled: { label: 'Dibatalkan', dot: 'bg-rose-400' },
};

let regionDisplayNames = null;
try {
  if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
    regionDisplayNames = new Intl.DisplayNames(['id'], { type: 'region' });
  }
} catch {
  regionDisplayNames = null;
}

function getCountryNameId(country) {
  if (!country) return '';
  const code =
    typeof country === 'string'
      ? country.trim().toUpperCase()
      : (country.iso_3166_1 || '').trim().toUpperCase();
  const fallbackName = typeof country === 'string' ? country : country.name || code;

  if (regionDisplayNames && /^[A-Z]{2}$/.test(code)) {
    try {
      const localized = regionDisplayNames.of(code);
      if (localized && localized !== code) return localized;
    } catch {
      return fallbackName;
    }
  }
  return fallbackName;
}

function formatDateId(dateStr) {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// localizedTitle: judul Indonesia yang sudah difilter (kosong jika sama dengan judul lain)
const ProductionInfo = ({ detail, mediaType, localizedTitle }) => {
  const statusInfo = detail.status ? STATUS_MAP[detail.status] : null;
  const statusLabel = statusInfo ? statusInfo.label : detail.status || '-';

  const releaseDateFormatted =
    mediaType === 'movie'
      ? formatDateId(detail.release_date)
      : formatDateId(detail.first_air_date);
  const lastAirDateFormatted = mediaType === 'tv' ? formatDateId(detail.last_air_date) : '';

  const hasFinancials = mediaType === 'movie' && detail.budget > 0 && detail.revenue > 0;
  const boxOfficeRatio = hasFinancials ? detail.revenue / detail.budget : 0;
  const barPercent = hasFinancials ? Math.min(Math.round((boxOfficeRatio / 4) * 100), 100) : 0;
  const ratioStyle =
    boxOfficeRatio >= 2.5
      ? { text: 'text-emerald-300', bar: 'bg-emerald-500' }
      : boxOfficeRatio >= 1
        ? { text: 'text-sky-300', bar: 'bg-sky-500' }
        : { text: 'text-amber-300', bar: 'bg-amber-500' };

  const rawCountries =
    detail.production_countries?.length > 0
      ? detail.production_countries
      : mediaType === 'tv' && detail.origin_country?.length > 0
        ? detail.origin_country
        : [];
  const localizedCountries = [
    ...new Set(rawCountries.map(getCountryNameId).filter(Boolean)),
  ];

  const creators = mediaType === 'tv' ? detail.created_by || [] : [];

  return (
    <div
      style={{ '--stagger-index': 5 }}
      className="bg-[#111827]/85 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl shadow-black/40 animate-card-reveal"
    >
      <h3 className="text-base font-bold text-[#F1F5F9] mb-5 pb-3 border-b border-white/10 flex items-center gap-2.5">
        <span className="w-1 h-5 bg-gradient-to-b from-red-500 to-rose-600 rounded-full" />
        <span>Informasi Produksi</span>
      </h3>

      <div className="space-y-3.5 text-sm">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
          <span className="text-slate-400 shrink-0">Status</span>
          <span className="inline-flex items-center gap-2 font-semibold text-right text-[#F1F5F9]">
            {statusInfo && (
              <span aria-hidden="true" className={`w-2 h-2 rounded-full ${statusInfo.dot}`} />
            )}
            <span>{statusLabel}</span>
          </span>
        </div>

        {releaseDateFormatted && (
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
            <span className="text-slate-400 shrink-0">
              {mediaType === 'movie' ? 'Tanggal Rilis' : 'Tayang Perdana'}
            </span>
            <span className="font-semibold text-right text-[#F1F5F9] tabular-nums">
              {releaseDateFormatted}
            </span>
          </div>
        )}

        {lastAirDateFormatted && lastAirDateFormatted !== releaseDateFormatted && (
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
            <span className="text-slate-400 shrink-0">Episode Terakhir</span>
            <span className="font-semibold text-right text-[#F1F5F9] tabular-nums">
              {lastAirDateFormatted}
            </span>
          </div>
        )}

        {localizedTitle && (
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-3">
            <span className="text-slate-400 shrink-0">Judul Indonesia</span>
            <span className="font-semibold text-right text-[#F1F5F9]">{localizedTitle}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
          <span className="text-slate-400 shrink-0">Bahasa Asli</span>
          <span className="font-semibold text-right text-[#F1F5F9]">
            {getLanguageName(detail.original_language)}
          </span>
        </div>

        {localizedCountries.length > 0 && (
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-3">
            <span className="text-slate-400 shrink-0">Negara</span>
            <span className="font-semibold text-right text-[#F1F5F9]">
              {localizedCountries.join(', ')}
            </span>
          </div>
        )}

        {mediaType === 'movie' ? (
          <>
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
              <span className="text-slate-400 shrink-0">Anggaran</span>
              <span className="font-semibold text-right text-[#F1F5F9] tabular-nums">
                {detail.budget > 0 ? `$${detail.budget.toLocaleString('en-US')}` : '-'}
              </span>
            </div>
            <div
              className={`border-b border-white/[0.08] pb-3 ${hasFinancials ? 'space-y-2' : ''}`}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400 shrink-0">Pendapatan</span>
                <span className="font-semibold text-right text-[#F1F5F9] tabular-nums">
                  {detail.revenue > 0 ? `$${detail.revenue.toLocaleString('en-US')}` : '-'}
                </span>
              </div>
              {hasFinancials && (
                <div className="pt-0.5">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-slate-500">Performa Box Office</span>
                    <span className={`font-semibold tabular-nums ${ratioStyle.text}`}>
                      {boxOfficeRatio.toLocaleString('id-ID', { maximumFractionDigits: 1 })}× anggaran
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${ratioStyle.bar}`}
                      style={{ width: `${barPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {creators.length > 0 && (
              <div className="flex flex-col gap-2 border-b border-white/[0.08] pb-3">
                <span className="text-slate-400">Kreator</span>
                <div className="flex flex-wrap gap-1.5">
                  {creators.map((creator) => (
                    <span
                      key={creator.id || creator.name}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200"
                    >
                      {creator.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 border-b border-white/[0.08] pb-3">
              <span className="text-slate-400">Jaringan</span>
              {detail.networks?.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {detail.networks.map((n) => (
                    <span
                      key={n.id || n.name}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200"
                    >
                      {n.name}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="font-medium text-slate-300">-</span>
              )}
            </div>
          </>
        )}

        <div className="flex flex-col gap-2 pt-0.5">
          <span className="text-slate-400">Studio Produksi</span>
          {detail.production_companies?.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {detail.production_companies.map((c) => (
                <span
                  key={c.id || c.name}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200"
                >
                  {c.name}
                </span>
              ))}
            </div>
          ) : (
            <span className="font-medium text-slate-300">-</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductionInfo;