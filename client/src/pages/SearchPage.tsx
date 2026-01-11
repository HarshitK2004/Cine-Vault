import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { movieService } from '@/services/movieService';
import { tvService } from '@/services/tvService';
import MovieCard from '@/components/Content/MovieCard';
import TVCard from '@/components/Content/TVCard';
import SearchBar from '@/components/Search/SearchBar';
import { Movie, TVSeries } from '@/types';
import { Loader2 } from 'lucide-react';

const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const type = searchParams.get('type') || 'movie';

  const [results, setResults] = useState<(Partial<Movie> | Partial<TVSeries>)[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const performSearch = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        if (type === 'movie') {
          const response = await movieService.searchMovies({ query });
          setResults(response.data || []);
        } else {
          const response = await tvService.searchTV({ query });
          setResults(response.data || []);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to search. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      performSearch();
    }, 500); // Debounce

    return () => clearTimeout(timeoutId);
  }, [query, type]);

  const handleSearch = (value: string) => {
    setSearchParams({ q: value, type });
  };

  const handleTypeChange = (newType: string) => {
    setSearchParams({ q: query, type: newType });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">
        Search
      </h1>

      <div className="mb-8 space-y-4">
        <SearchBar
          onSearch={handleSearch}
          placeholder={`Search for ${type === 'movie' ? 'movies' : 'TV series'}...`}
        />

        <div className="flex gap-4">
          <button
            onClick={() => handleTypeChange('movie')}
            className={`px-4 py-2 rounded-md ${type === 'movie'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
              }`}
          >
            Movies
          </button>
          <button
            onClick={() => handleTypeChange('tv')}
            className={`px-4 py-2 rounded-md ${type === 'tv'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
              }`}
          >
            TV Series
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
        </div>
      ) : error ? (
        <div className="text-center text-red-500 py-8">{error}</div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {results.map((item) => (
            type === 'movie' ? (
              <MovieCard key={item.id} movie={item as Movie} />
            ) : (
              <TVCard key={item.id} tvSeries={item as TVSeries} />
            )
          ))}
        </div>
      ) : query ? (
        <div className="text-center text-gray-500 py-8">
          No results found for "{query}"
        </div>
      ) : (
        <div className="text-center text-gray-500 py-8">
          Type something to search...
        </div>
      )}
    </div>
  );
};

export default SearchPage;
