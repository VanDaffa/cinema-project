import React from 'react';

// Judul bagian dengan garis aksen gradasi merah, badge jumlah opsional, & slot aksi kanan
const SectionHeading = ({ children, badge, rightSlot, className = 'mb-4' }) => (
  <div className={`flex items-center justify-between gap-3 ${className}`}>
    <div className="flex items-center gap-3 min-w-0">
      <span className="w-1 h-6 bg-gradient-to-b from-red-500 to-rose-600 rounded-full shrink-0" />
      <h2 className="text-xl sm:text-2xl font-bold text-[#F1F5F9] tracking-tight truncate">
        {children}
      </h2>
      {badge && (
        <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/5 border border-white/10 text-slate-300 tabular-nums shrink-0">
          {badge}
        </span>
      )}
    </div>
    {rightSlot && <div className="shrink-0">{rightSlot}</div>}
  </div>
);

export default SectionHeading;