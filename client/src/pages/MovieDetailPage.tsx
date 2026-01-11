import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { movieService } from '@/services/movieService';
import { watchlistService } from '@/services/watchlistService';
import { Movie } from '@/types';
import LoadingSpinner from '@/components/UI/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { Star, Clock, Calendar, Play, Plus, Check } from 'lucide-react';

const MovieDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isWatchlistLoading, setIsWatchlistLoading] = useState(false);

  useEffect(() => {
    const fetchMovieAndWatchlistStatus = async () => {
      if (!id) return;

      setIsLoading(true);
      try {
        const [movieData, watchlistStatus] = await Promise.all([
          movieService.getMovieDetails(parseInt(id)),
          watchlistService.checkInWatchlist(id, 'movie')
        ]);
        setMovie(movieData);
        setIsInWatchlist(watchlistStatus);
      } catch (error) {
        console.error('Failed to fetch movie details:', error);
        toast.error('Failed to load movie details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMovieAndWatchlistStatus();
  }, [id]);

  const handleWatchlistToggle = async () => {
    if (!movie || !id) return;

    setIsWatchlistLoading(true);
    try {
      if (isInWatchlist) {
        await watchlistService.removeFromWatchlist(id, 'movie');
        setIsInWatchlist(false);
        toast.success('Removed from watchlist');
      } else {
        await watchlistService.addToWatchlist(id, 'movie');
        setIsInWatchlist(true);
        toast.success('Added to watchlist');
      }
    } catch (error) {
      console.error('Failed to update watchlist:', error);
      toast.error('Failed to update watchlist');
    } finally {
      setIsWatchlistLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Movie not found
      </div>
    );
  }

  const backdropUrl = movie.backdropPath
    ? `https://image.tmdb.org/t/p/original${movie.backdropPath}`
    : '';

  const posterUrl = movie.posterPath
    ? `https://image.tmdb.org/t/p/w500${movie.posterPath}`
    : '';

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Hero Section */}
      <div
        className="relative h-[70vh] w-full bg-cover bg-center"
        style={{ backgroundImage: `url(${backdropUrl})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-12">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 items-end">
            {/* Poster (Hidden on mobile, visible on desktop) */}
            <div className="hidden md:block w-64 flex-shrink-0 rounded-lg overflow-hidden shadow-2xl border-4 border-gray-800">
              <img
                src={posterUrl}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Content */}
            <div className="flex-1 space-y-4">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-2">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm md:text-base text-gray-300">
                {movie.releaseDate && (
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(movie.releaseDate).getFullYear()}
                  </div>
                )}
                {movie.runtime && (
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                  </div>
                )}
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="w-4 h-4 fill-current" />
                  {movie.voteAverage.toFixed(1)}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {movie.genres.map(genre => (
                  <span
                    key={genre.id}
                    className="px-3 py-1 rounded-full bg-gray-800/80 backdrop-blur-sm text-sm border border-gray-700"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>

              <p className="text-lg text-gray-300 max-w-3xl line-clamp-3 md:line-clamp-none">
                {movie.overview}
              </p>

              <div className="flex flex-wrap gap-4 pt-4">
                <button
                  onClick={handleWatchlistToggle}
                  disabled={isWatchlistLoading}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${isInWatchlist
                    ? 'bg-gray-800 hover:bg-gray-700 text-white border border-gray-600'
                    : 'bg-primary-600 hover:bg-primary-700 text-white'
                    }`}
                >
                  {isWatchlistLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : isInWatchlist ? (
                    <>
                      <Check className="w-5 h-5" />
                      In Watchlist
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      Add to Watchlist
                    </>
                  )}
                </button>

                {/* Placeholder for Trailer button */}
                <button className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white transition-all">
                  <Play className="w-5 h-5 fill-current" />
                  Watch Trailer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-12">
            {/* Cast */}
            <section>
              <h2 className="text-2xl font-bold mb-6">Top Cast</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {movie.cast.slice(0, 8).map(person => (
                  <div key={person.id} className="bg-gray-800 rounded-lg overflow-hidden">
                    {person.profilePath ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w185${person.profilePath}`}
                        alt={person.name}
                        className="w-full h-48 object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-700 flex items-center justify-center">
                        <span className="text-gray-500">No Image</span>
                      </div>
                    )}
                    <div className="p-3">
                      <h3 className="font-semibold truncate">{person.name}</h3>
                      <p className="text-sm text-gray-400 truncate">{person.character}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <div className="bg-gray-800 rounded-xl p-6 space-y-6">
              <div>
                <h3 className="text-gray-400 text-sm mb-1">Status</h3>
                <p className="font-semibold">{movie.status}</p>
              </div>
              <div>
                <h3 className="text-gray-400 text-sm mb-1">Original Language</h3>
                <p className="font-semibold uppercase">{movie.originalLanguage}</p>
              </div>
              {(movie.budget ?? 0) > 0 && (
                <div>
                  <h3 className="text-gray-400 text-sm mb-1">Budget</h3>
                  <p className="font-semibold">${(movie.budget ?? 0).toLocaleString()}</p>
                </div>
              )}
              {(movie.revenue ?? 0) > 0 && (
                <div>
                  <h3 className="text-gray-400 text-sm mb-1">Revenue</h3>
                  <p className="font-semibold">${(movie.revenue ?? 0).toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetailPage;
