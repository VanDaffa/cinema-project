import React, { useState } from 'react';
import { HiTrash, HiArrowUturnLeft } from 'react-icons/hi2';

const getScoreButtonStyle = (score, isSelected) => {
  if (!isSelected) {
    return 'bg-white/5 border-white/10 text-slate-300 hover:border-white/25 hover:text-white';
  }
  if (score <= 4) {
    return 'bg-rose-600 border-rose-400 text-white shadow-sm shadow-rose-600/30';
  }
  if (score <= 7) {
    return 'bg-amber-500 border-amber-400 text-slate-950 shadow-sm shadow-amber-500/30';
  }
  return 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-sm shadow-emerald-500/30';
};

const getScoreLabel = (score) => {
  if (score === 0) return '';
  if (score <= 2) return 'Sangat Kurang';
  if (score <= 4) return 'Kurang';
  if (score <= 6) return 'Lumayan';
  if (score === 7) return 'Bagus';
  if (score <= 9) return 'Sangat Bagus';
  return 'Luar Biasa';
};

// Kotak jurnal pribadi (skor 1-10 dan catatan singkat)
const JournalPanel = ({
  userRating,
  onRatingChange,
  reviewText,
  onReviewChange,
  isSaving,
  hasUnsavedChanges,
  onSave,
  onClear,
  onRemove,
}) => {
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const hasNotes = userRating > 0 || reviewText.trim().length > 0;
  const scoreLabel = getScoreLabel(userRating);
  const isNearLimit = reviewText.length >= 1800;
  const trackDirty = typeof hasUnsavedChanges === 'boolean';

  return (
    <div
      style={{ '--stagger-index': 3 }}
      className="bg-[#111827]/85 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl shadow-black/40 animate-card-reveal"
    >
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
        <h3 className="text-base font-bold text-[#F1F5F9] flex items-center gap-2.5">
          <span className="w-1 h-5 bg-gradient-to-b from-emerald-400 to-emerald-600 rounded-full" />
          <span>Jurnal Pribadimu</span>
        </h3>
        {trackDirty && hasUnsavedChanges && (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Belum disimpan
          </span>
        )}
      </div>

      {/* Skor Pribadi 1 - 10 */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs mb-2 gap-2">
          <span className="text-slate-400">Skor Pribadi</span>
          <span
            className={`font-bold tabular-nums ${
              userRating >= 8
                ? 'text-emerald-400'
                : userRating >= 5
                  ? 'text-amber-400'
                  : userRating > 0
                    ? 'text-rose-400'
                    : 'text-slate-400'
            }`}
          >
            {userRating > 0 ? `${userRating}/10 • ${scoreLabel}` : 'Belum dinilai'}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((score) => {
            const isSelected = userRating === score;
            return (
              <button
                key={score}
                type="button"
                disabled={isSaving}
                aria-pressed={isSelected}
                aria-label={`Skor ${score} dari 10`}
                onClick={() => onRatingChange(isSelected ? 0 : score)}
                className={`py-1.5 rounded-lg text-xs font-bold tabular-nums border active:scale-95 transition-all disabled:opacity-60 disabled:cursor-wait ${getScoreButtonStyle(
                  score,
                  isSelected,
                )}`}
              >
                {score}
              </button>
            );
          })}
        </div>
      </div>

      {/* Catatan Ulasan Singkat */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
          <label htmlFor="journal-review-input">Catatan Singkat</label>
          <span
            className={`tabular-nums text-[11px] ${
              isNearLimit ? 'text-amber-400 font-semibold' : 'text-slate-500'
            }`}
          >
            {reviewText.length}/2000
          </span>
        </div>
        <textarea
          id="journal-review-input"
          rows={3}
          value={reviewText}
          disabled={isSaving}
          onChange={(e) => onReviewChange(e.target.value)}
          maxLength={2000}
          placeholder="Tulis kesanmu tentang tayangan ini..."
          className="w-full bg-[#090D16]/90 text-[#F1F5F9] placeholder-slate-500 text-xs rounded-xl p-3 border border-white/10 focus:outline-none focus:border-emerald-500 transition-colors resize-none disabled:opacity-60 disabled:cursor-wait"
        />
      </div>

      <button
        type="button"
        disabled={isSaving || (trackDirty && !hasUnsavedChanges)}
        onClick={() => {
          setConfirmingRemove(false);
          onSave();
        }}
        className="w-full bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-xs font-semibold py-2.5 rounded-xl shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-45 disabled:cursor-not-allowed disabled:shadow-none"
      >
        {isSaving
          ? 'Menyimpan...'
          : trackDirty && !hasUnsavedChanges
            ? 'Perubahan Tersimpan'
            : 'Simpan Rating & Catatan'}
      </button>

      {/* Aksi lanjutan */}
      <div className="mt-4 pt-4 border-t border-white/10 flex flex-col gap-2">
        <button
          type="button"
          disabled={isSaving || !hasNotes}
          onClick={() => {
            setConfirmingRemove(false);
            onClear();
          }}
          className="w-full inline-flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-medium py-2 rounded-xl border border-white/10 transition-colors disabled:opacity-40 disabled:pointer-events-none"
        >
          <HiArrowUturnLeft className="w-3.5 h-3.5" />
          <span>Kosongkan Skor &amp; Catatan</span>
        </button>

        {confirmingRemove ? (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 animate-panel-enter">
            <p className="text-xs text-red-200 leading-relaxed mb-2.5">
              Hapus tayangan ini dari koleksimu? Status, skor, dan catatan akan hilang.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={onRemove}
                className="flex-1 bg-red-600 hover:bg-red-500 active:scale-95 text-white text-xs font-semibold py-2 rounded-lg transition-all disabled:opacity-60"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setConfirmingRemove(false)}
                className="flex-1 bg-white/10 hover:bg-white/15 active:scale-95 text-slate-200 text-xs font-semibold py-2 rounded-lg border border-white/10 transition-all"
              >
                Batal
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={isSaving}
            onClick={() => setConfirmingRemove(true)}
            className="w-full inline-flex items-center justify-center gap-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs font-medium py-2 rounded-xl transition-colors disabled:opacity-40"
          >
            <HiTrash className="w-3.5 h-3.5" />
            <span>Hapus dari Koleksi</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default JournalPanel;