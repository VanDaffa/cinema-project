import React from 'react';
import MovieCard from '../MovieCard';

// Grid kartu film & serial TV
const MediaGrid = ({ items, mediaType, stagger = false }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
    {items.map((item, index) => (
      <div
        key={item.id}
        style={stagger ? { '--stagger-index': Math.min(index, 14) } : undefined}
        className={stagger ? 'animate-card-reveal' : undefined}
      >
        <MovieCard movie={item} mediaTypeOverride={mediaType} />
      </div>
    ))}
  </div>
);

export default MediaGrid;