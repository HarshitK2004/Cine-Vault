import React from 'react';
import { Play, Plus, Info, Star } from 'lucide-react';
import { Movie, TVSeries } from '@/types';

interface HeroSectionProps {
  content: Partial<Movie> | Partial<TVSeries>;
  onWatchTrailer?: () => void;
  onAddToWatchlist?: () => void;
  onViewDetails?: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  content,
  onWatchTrailer,
  onAddToWatchlist,
  onViewDetails,
}) => {
  const getBackdropUrl = (backdropPath: string | undefined) => {
    if (!backdropPath) return null;
    const baseUrl = import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p/';
    const size = import.meta.env.VITE_TMDB_BACKDROP_SIZE || 'w1280';
    return `${baseUrl}${size}${backdropPath}`;
  };

  const title = (content as Movie).title || (content as TVSeries).name;
  const overview = content.overview;
  const rating = content.voteAverage || content.ratings?.tmdb;
  const year = (content as Movie).releaseDate 
    ? new Date((content as Movie).releaseDate!).getFullYear()
    : (content as TVSeries).firstAirDate
    ? new Date((content as TVSeries).firstAirDate!).getFullYear()
    : null;

  const backdropUrl = getBackdropUrl(content.backdropPath);
  const isMovie = 'title' in content;

  return (
    <div className="relative h-[70vh] min-h-[500px] flex items-center">
      {/* Background Image */}
      {backdropUrl && (
        <div className="absolute inset-0">
          <img
            src={backdropUrl}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-black bg-opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl">
          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 text-shadow-lg">
            {title}
          </h1>

          {/* Meta information */}
          <div className="flex items-center space-x-4 mb-6">
            {rating && (
              <div className="flex items-center text-white">
                <Star className="h-5 w-5 text-yellow-400 mr-1" />
                <span className="font-medium">{rating.toFixed(1)}</span>
              </div>
            )}
            
            {year && (
              <span className="text-white font-medium">{year}</span>
            )}

            <span className="text-white font-medium">
              {isMovie ? 'Movie' : 'TV Series'}
            </span>

            {(content as TVSeries).numberOfSeasons && (
              <span className="text-white font-medium">
                {(content as TVSeries).numberOfSeasons} Season{(content as TVSeries).numberOfSeasons !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Genres */}
          {content.genres && content.genres.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {content.genres.slice(0, 3).map((genre) => (
                <span
                  key={genre.id}
                  className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-full text-sm font-medium"
                >
                  {genre.name}
                </span>
              ))}
            </div>
          )}

          {/* Overview */}
          {overview && (
            <p className="text-lg text-gray-200 mb-8 line-clamp-3 leading-relaxed">
              {overview}
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            {onWatchTrailer && (
              <button
                onClick={onWatchTrailer}
                className="btn bg-white text-black hover:bg-gray-200 font-semibold px-8 py-3 flex items-center justify-center"
              >
                <Play className="h-5 w-5 mr-2" />
                Watch Trailer
              </button>
            )}

            {onAddToWatchlist && (
              <button
                onClick={onAddToWatchlist}
                className="btn bg-gray-600 bg-opacity-80 text-white hover:bg-opacity-100 font-semibold px-8 py-3 flex items-center justify-center"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add to Watchlist
              </button>
            )}

            {onViewDetails && (
              <button
                onClick={onViewDetails}
                className="btn border-white border-2 text-white hover:bg-white hover:text-black font-semibold px-8 py-3 flex items-center justify-center"
              >
                <Info className="h-5 w-5 mr-2" />
                More Info
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Fade to content */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-50 dark:from-dark-900 to-transparent" />
    </div>
  );
};

export default HeroSection;
