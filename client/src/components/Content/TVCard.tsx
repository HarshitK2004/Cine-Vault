import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Calendar, Tv } from 'lucide-react';
import { TVSeries } from '@/types';
import { clsx } from 'clsx';

interface TVCardProps {
  tvSeries: Partial<TVSeries>;
  size?: 'sm' | 'md' | 'lg';
  showRating?: boolean;
  showYear?: boolean;
  showSeasons?: boolean;
  onClick?: () => void;
  className?: string;
}

const TVCard: React.FC<TVCardProps> = ({
  tvSeries,
  size = 'md',
  showRating = true,
  showYear = true,
  showSeasons = false,
  onClick,
  className,
}) => {
  const getImageUrl = (posterPath: string | undefined) => {
    if (!posterPath) return null;
    const baseUrl = import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p/';
    const sizeMap = {
      sm: 'w300',
      md: 'w500',
      lg: 'w780',
    };
    return `${baseUrl}${sizeMap[size]}${posterPath}`;
  };

  const sizeClasses = {
    sm: 'w-full aspect-[2/3]',
    md: 'w-full aspect-[2/3]',
    lg: 'w-full aspect-[2/3]',
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const year = tvSeries.firstAirDate ? new Date(tvSeries.firstAirDate).getFullYear() : null;
  const rating = tvSeries.voteAverage || tvSeries.ratings?.tmdb;
  const imageUrl = getImageUrl(tvSeries.posterPath);

  const cardContent = (
    <div className={clsx('group cursor-pointer', className)}>
      <div className="relative overflow-hidden rounded-lg bg-gray-200 dark:bg-dark-700">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={tvSeries.name || 'TV series poster'}
            className={clsx(
              sizeClasses[size],
              'object-cover transition-transform duration-300 group-hover:scale-105'
            )}
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder-poster.jpg';
            }}
          />
        ) : (
          <div className={clsx(
            sizeClasses[size],
            'flex items-center justify-center bg-gray-300 dark:bg-dark-600'
          )}>
            <span className="text-gray-500 dark:text-gray-400 text-center p-4">
              No Image
            </span>
          </div>
        )}

        {/* Rating overlay */}
        {showRating && rating && (
          <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded flex items-center">
            <Star className="h-3 w-3 text-yellow-400 mr-1" />
            {rating.toFixed(1)}
          </div>
        )}

        {/* TV Series indicator */}
        <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded flex items-center">
          <Tv className="h-3 w-3 mr-1" />
          TV
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity duration-300" />
      </div>

      <div className="mt-3 space-y-1">
        <h3 className={clsx(
          textSizeClasses[size],
          'font-medium text-gray-900 dark:text-gray-100 line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors'
        )}>
          {tvSeries.name}
        </h3>

        <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
          {showYear && year && (
            <div className="flex items-center text-xs">
              <Calendar className="h-3 w-3 mr-1" />
              {year}
            </div>
          )}

          {showSeasons && tvSeries.numberOfSeasons && (
            <div className="flex items-center text-xs">
              <Tv className="h-3 w-3 mr-1" />
              {tvSeries.numberOfSeasons} Season{tvSeries.numberOfSeasons !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Genres */}
        {tvSeries.genres && tvSeries.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tvSeries.genres.slice(0, 2).map((genre) => (
              <span
                key={genre.id}
                className="inline-block bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 text-xs px-2 py-1 rounded"
              >
                {genre.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button onClick={onClick} className="text-left w-full">
        {cardContent}
      </button>
    );
  }

  return (
    <Link to={`/tv/${tvSeries.id}`}>
      {cardContent}
    </Link>
  );
};

export default TVCard;
