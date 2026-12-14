import React from 'react';
import Navbar from '../Navbar';

const DetailSkeleton = () => (
  <div className="bg-[#090D16] min-h-screen text-[#F1F5F9] flex flex-col">
    <Navbar />
    <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-16 animate-pulse">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-56 md:w-72 aspect-[2/3] bg-white/10 rounded-2xl mx-auto md:mx-0 shrink-0" />
        <div className="flex-1 space-y-4 pt-4">
          <div className="h-10 bg-white/10 rounded-xl w-3/4" />
          <div className="h-5 bg-white/10 rounded w-1/2" />
          <div className="h-24 bg-white/10 rounded-xl w-full" />
          <div className="flex gap-3 pt-2">
            <div className="h-11 w-36 bg-white/10 rounded-full" />
            <div className="h-11 w-36 bg-white/10 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default DetailSkeleton;
