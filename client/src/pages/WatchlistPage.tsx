import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { watchlistService } from '@/services/watchlistService';
import { WatchlistItem, Movie, TVSeries } from '@/types';
import LoadingSpinner from '@/components/UI/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { Trash2, Star, Calendar } from 'lucide-react';

// Extended interface to include populated details
interface PopulatedWatchlistItem extends WatchlistItem {
  contentDetails?: Movie | TVSeries;
}

const WatchlistPage: React.FC = () => {
  const [watchlist, setWatchlist] = useState<PopulatedWatchlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    setIsLoading(true);
    try {
      const data = await watchlistService.getWatchlist(true);
      setWatchlist(data as PopulatedWatchlistItem[]);
    } catch (error) {
      console.error('Failed to fetch watchlist:', error);
      toast.error('Failed to load watchlist');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (e: React.MouseEvent, item: PopulatedWatchlistItem) => {
    e.preventDefault(); // Prevent navigation if clicking the card
    setRemovingId(item.contentId);
    try {
      await watchlistService.removeFromWatchlist(item.contentId, item.contentType);
      setWatchlist(prev => prev.filter(i => i.contentId !== item.contentId));
      toast.success('Removed from watchlist');
    } catch (error) {
      console.error('Failed to remove from watchlist:', error);
      toast.error('Failed to remove item');
    } finally {
      setRemovingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          My Watchlist
        </h1>

        {watchlist.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              Your watchlist is empty. Start adding movies and TV shows!
            </p>
            <Link
              to="/"
              className="inline-block mt-4 px-6 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors"
            >
              Browse Content
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {watchlist.map((item) => {
              const details = item.contentDetails;
              if (!details) return null;

              const title = 'title' in details ? details.title : details.name;
              const date = 'releaseDate' in details ? details.releaseDate : details.firstAirDate;
              const posterPath = details.posterPath;
              const link = item.contentType === 'movie' ? `/movies/${item.contentId}` : `/tv/${item.contentId}`;

              return (
                <Link
                  key={`${item.contentType}-${item.contentId}`}
                  to={link}
                  className="group relative bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className="aspect-[2/3] relative">
                    {posterPath ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${posterPath}`}
                        alt={title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <span className="text-gray-400">No Poster</span>
                      </div>
                    )}

                    {/* Overlay with Remove Button */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={(e) => handleRemove(e, item)}
                        disabled={removingId === item.contentId}
                        className="p-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors transform hover:scale-110"
                        title="Remove from watchlist"
                      >
                        {removingId === item.contentId ? (
                          <LoadingSpinner size="sm" />
                        ) : (
                          <Trash2 className="w-6 h-6" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate mb-1">
                      {title}
                    </h3>
                    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {date ? new Date(date).getFullYear() : 'N/A'}
                      </div>
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-4 h-4 fill-current" />
                        {details.voteAverage.toFixed(1)}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default WatchlistPage;
