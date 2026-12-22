import React from 'react';
import Navbar from '../Navbar';

const DetailSkeleton = () => (
  <div className="bg-[#090D16] min-h-screen text-[#F1F5F9] flex flex-col">
    <Navbar />
    <div className="flex-1 animate-pulse">
      {/* Skeleton Hero */}
      <div className="pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row gap-8 lg:gap-11 items-center md:items-start">
          <div className="w-52 sm:w-60 lg:w-72 aspect-[2/3] bg-white/[0.08] rounded-2xl shrink-0 border border-white/5" />
          <div className="flex-1 w-full space-y-4 pt-2 flex flex-col items-center md:items-start">
            <div className="flex gap-2">
              <div className="h-6 w-28 bg-white/[0.08] rounded-full" />
              <div className="h-6 w-24 bg-white/[0.06] rounded-full" />
            </div>
            <div className="h-10 sm:h-12 bg-white/[0.08] rounded-xl w-4/5 md:w-3/4" />
            <div className="h-5 bg-white/[0.06] rounded-lg w-1/2 md:w-2/5" />
            <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-1">
              <div className="h-7 w-16 bg-white/[0.08] rounded-lg" />
              <div className="h-7 w-24 bg-white/[0.08] rounded-lg" />
              <div className="h-7 w-20 bg-white/[0.06] rounded-lg" />
            </div>
            <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-1">
              <div className="h-6 w-20 bg-white/[0.06] rounded-full" />
              <div className="h-6 w-24 bg-white/[0.06] rounded-full" />
              <div className="h-6 w-16 bg-white/[0.06] rounded-full" />
            </div>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-4">
              <div className="h-11 w-40 bg-white/[0.09] rounded-full" />
              <div className="h-11 w-32 bg-white/[0.07] rounded-full" />
              <div className="h-11 w-36 bg-white/[0.07] rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Skeleton Konten Utama 2 Kolom */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
          <div className="flex-1 min-w-0 space-y-10">
            {/* Sinopsis */}
            <div className="space-y-4">
              <div className="h-7 w-32 bg-white/[0.08] rounded-lg" />
              <div className="bg-[#111827]/60 border border-white/[0.06] rounded-2xl p-6 space-y-2.5">
                <div className="h-4 bg-white/[0.07] rounded w-full" />
                <div className="h-4 bg-white/[0.07] rounded w-11/12" />
                <div className="h-4 bg-white/[0.06] rounded w-3/4" />
              </div>
            </div>

            {/* Trailer */}
            <div className="space-y-4">
              <div className="h-7 w-48 bg-white/[0.08] rounded-lg" />
              <div className="aspect-video bg-white/[0.06] rounded-2xl border border-white/5" />
            </div>

            {/* Pemeran */}
            <div className="space-y-4">
              <div className="h-7 w-40 bg-white/[0.08] rounded-lg" />
              <div className="flex gap-3.5 overflow-hidden">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="w-32 sm:w-36 shrink-0 bg-[#111827]/60 border border-white/[0.06] rounded-2xl p-3 flex flex-col items-center gap-2"
                  >
                    <div className="w-20 h-20 rounded-full bg-white/[0.08]" />
                    <div className="h-3 w-20 bg-white/[0.07] rounded" />
                    <div className="h-2.5 w-16 bg-white/[0.05] rounded" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-80 shrink-0 space-y-6">
            <div className="bg-[#111827]/70 border border-white/[0.06] rounded-2xl p-6 space-y-4">
              <div className="h-5 w-36 bg-white/[0.08] rounded-lg" />
              <div className="h-12 bg-white/[0.06] rounded-xl" />
              <div className="h-12 bg-white/[0.06] rounded-xl" />
            </div>
            <div className="bg-[#111827]/70 border border-white/[0.06] rounded-2xl p-6 space-y-4">
              <div className="h-5 w-40 bg-white/[0.08] rounded-lg" />
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex justify-between gap-4">
                  <div className="h-4 w-20 bg-white/[0.06] rounded" />
                  <div className="h-4 w-28 bg-white/[0.07] rounded" />
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  </div>
);

export default DetailSkeleton;