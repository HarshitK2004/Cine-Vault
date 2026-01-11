import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { Play, TrendingUp, Star } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { movieService } from '@/services/movieService';
import { tvService } from '@/services/tvService';
import { recommendationService } from '@/services/recommendationService';
import LoadingSpinner from '@/components/UI/LoadingSpinner';
import MovieCard from '@/components/Content/MovieCard';
import TVCard from '@/components/Content/TVCard';
import HeroSection from '@/components/Content/HeroSection';

const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  // Fetch trending content
  const { data: trendingMovies, isLoading: loadingTrendingMovies, error: trendingMoviesError } = useQuery(
    'trendingMovies',
    () => movieService.getTrendingMovies('week'),
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
      retry: 2,
      onError: (error) => console.error('Error fetching trending movies:', error)
    }
  );

  const { data: trendingTV, isLoading: loadingTrendingTV, error: trendingTVError } = useQuery(
    'trendingTV',
    () => tvService.getTrendingTV('week'),
    {
      staleTime: 10 * 60 * 1000,
      retry: 2,
      onError: (error) => console.error('Error fetching trending TV:', error)
    }
  );

  const { data: popularMovies, isLoading: loadingPopularMovies, error: popularMoviesError } = useQuery(
    'popularMovies',
    () => movieService.getPopularMovies(1),
    {
      staleTime: 30 * 60 * 1000, // 30 minutes
      retry: 2,
      onError: (error) => console.error('Error fetching popular movies:', error)
    }
  );

  const { data: topRatedMovies, isLoading: loadingTopRatedMovies, error: topRatedMoviesError } = useQuery(
    'topRatedMovies',
    () => movieService.getTopRatedMovies(1),
    {
      staleTime: 60 * 60 * 1000, // 1 hour
      retry: 2,
      onError: (error) => console.error('Error fetching top rated movies:', error)
    }
  );

  // Fetch recommendations for authenticated users
  const { data: recommendations, error: recommendationsError } = useQuery(
    'userRecommendations',
    () => recommendationService.getRecommendations(undefined, 10, true),
    {
      enabled: isAuthenticated,
      staleTime: 15 * 60 * 1000, // 15 minutes
      retry: 1,
      onError: (error) => console.error('Error fetching recommendations:', error)
    }
  );

  const heroContent = trendingMovies?.[0] || trendingTV?.[0];

  // Debug logging
  console.log('HomePage data:', {
    trendingMovies: trendingMovies?.length,
    trendingTV: trendingTV?.length,
    popularMovies: popularMovies?.data?.length,
    topRatedMovies: topRatedMovies?.data?.length,
    recommendations: recommendations?.length,
    errors: {
      trendingMoviesError,
      trendingTVError,
      popularMoviesError,
      topRatedMoviesError,
      recommendationsError
    }
  });

  return (
    <div className="min-h-screen">
      {/* Error Display for Development */}
      {/* @ts-ignore - error types from react-query are unknown */}
      {!!(trendingMoviesError || trendingTVError || popularMoviesError || topRatedMoviesError) && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mx-4 mt-4">
          <strong className="font-bold">API Errors detected - check console for details</strong>
        </div>
      )}

      {/* Hero Section */}
      {heroContent && (
        <HeroSection
          content={heroContent}
          onWatchTrailer={() => {
            // TODO: Implement trailer modal
            console.log('Watch trailer for:', (heroContent as any)?.title || (heroContent as any)?.name);
          }}
          onAddToWatchlist={() => {
            // TODO: Implement add to watchlist
            console.log('Add to watchlist:', (heroContent as any)?.title || (heroContent as any)?.name);
          }}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Personalized Recommendations */}
        {isAuthenticated && recommendations && recommendations.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
                <Star className="h-6 w-6 text-yellow-500 mr-2" />
                Recommended for You
              </h2>
              <Link
                to="/recommendations"
                className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {recommendations.slice(0, 12).map((rec: any) => (
                <div key={`${rec.contentType}-${rec.contentId}`}>
                  {rec.contentDetails && rec.contentType === 'movie' ? (
                    <MovieCard movie={rec.contentDetails} size="sm" />
                  ) : rec.contentDetails && rec.contentType === 'tv' ? (
                    <TVCard tvSeries={rec.contentDetails} size="sm" />
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Trending Movies */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
              <TrendingUp className="h-6 w-6 text-red-500 mr-2" />
              Trending Movies
            </h2>
            <Link
              to="/movies?filter=trending"
              className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
            >
              View All
            </Link>
          </div>
          {loadingTrendingMovies ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : trendingMovies && trendingMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {trendingMovies.slice(0, 12).map((movie) => (
                <MovieCard key={movie.id} movie={movie} size="sm" />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">
                No trending movies available.
              </p>
              {/* @ts-ignore - error types from react-query are unknown */}
              {!!trendingMoviesError && (
                <>
                  <p className="text-red-500 mt-2">Error loading movies. Check console for details.</p>
                  <Link to="/debug" className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 mt-2 inline-block">
                    View Debug Information
                  </Link>
                </>
              )}
            </div>
          )}
        </section>

        {/* Trending TV Series */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
              <TrendingUp className="h-6 w-6 text-blue-500 mr-2" />
              Trending TV Series
            </h2>
            <Link
              to="/tv?filter=trending"
              className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
            >
              View All
            </Link>
          </div>
          {loadingTrendingTV ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : trendingTV && trendingTV.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {trendingTV.slice(0, 12).map((tv) => (
                <TVCard key={tv.id} tvSeries={tv} size="sm" />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">
                No trending TV series available.
              </p>
            </div>
          )}
        </section>

        {/* Popular Movies */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
              <Play className="h-6 w-6 text-green-500 mr-2" />
              Popular Movies
            </h2>
            <Link
              to="/movies?filter=popular"
              className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
            >
              View All
            </Link>
          </div>
          {loadingPopularMovies ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {popularMovies?.data?.slice(0, 12).map((movie) => (
                <MovieCard key={movie.id} movie={movie} size="sm" />
              ))}
            </div>
          )}
        </section>

        {/* Top Rated Movies */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
              <Star className="h-6 w-6 text-yellow-500 mr-2" />
              Top Rated Movies
            </h2>
            <Link
              to="/movies?filter=top-rated"
              className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
            >
              View All
            </Link>
          </div>
          {loadingTopRatedMovies ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {topRatedMovies?.data?.slice(0, 12).map((movie) => (
                <MovieCard key={movie.id} movie={movie} size="sm" />
              ))}
            </div>
          )}
        </section>

        {/* Call to Action for Non-Authenticated Users */}
        {!isAuthenticated && (
          <section className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-lg p-8 text-center text-white">
            <h2 className="text-3xl font-bold mb-4">Get Personalized Recommendations</h2>
            <p className="text-lg mb-6 opacity-90">
              Create an account to get movie and TV series recommendations tailored just for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="btn bg-white text-primary-600 hover:bg-gray-100 font-semibold px-8 py-3"
              >
                Sign Up Free
              </Link>
              <Link
                to="/login"
                className="btn border-white text-white hover:bg-white hover:text-primary-600 font-semibold px-8 py-3"
              >
                Sign In
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default HomePage;
