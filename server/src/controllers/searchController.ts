import { Request, Response } from 'express';
import { tmdbService } from '../services/tmdbService';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { SearchFilters } from '../shared/types';

// Universal search (movies and TV series)
export const universalSearch = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query.query as string;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  if (!query || query.trim().length === 0) {
    throw createError('Search query is required', 400);
  }

  try {
    // Search both movies and TV series
    const [movieResults, tvResults] = await Promise.all([
      tmdbService.searchMovies({ query, page, limit: Math.ceil(limit / 2) }),
      tmdbService.searchTV({ query, page, limit: Math.ceil(limit / 2) }),
    ]);

    // Combine and sort results by popularity
    const combinedResults = [
      ...movieResults.results.map(movie => ({ ...movie, mediaType: 'movie' })),
      ...tvResults.results.map(tv => ({ ...tv, mediaType: 'tv' })),
    ].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

    // Limit results
    const limitedResults = combinedResults.slice(0, limit);

    res.json({
      success: true,
      data: {
        results: limitedResults,
        movies: movieResults.results,
        tv: tvResults.results,
      },
      pagination: {
        page,
        totalResults: movieResults.totalResults + tvResults.totalResults,
        movieResults: movieResults.totalResults,
        tvResults: tvResults.totalResults,
      },
    });
  } catch (error) {
    throw createError('Search failed', 500);
  }
});

// Advanced search with filters
export const advancedSearch = asyncHandler(async (req: Request, res: Response) => {
  const filters: SearchFilters = {
    query: req.query.query as string,
    genres: req.query.genres ? 
      (req.query.genres as string).split(',').map(g => parseInt(g.trim())) : 
      undefined,
    year: req.query.year ? parseInt(req.query.year as string) : undefined,
    minRating: req.query.minRating ? parseFloat(req.query.minRating as string) : undefined,
    maxRating: req.query.maxRating ? parseFloat(req.query.maxRating as string) : undefined,
    language: req.query.language as string,
    sortBy: req.query.sortBy as 'popularity' | 'rating' | 'release_date' | 'title',
    sortOrder: req.query.sortOrder as 'asc' | 'desc',
    page: req.query.page ? parseInt(req.query.page as string) : 1,
    limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
  };

  const contentType = req.query.contentType as 'movie' | 'tv' | 'all' || 'all';

  try {
    let results;

    if (contentType === 'movie') {
      results = await tmdbService.searchMovies(filters);
      res.json({
        success: true,
        data: results.results,
        pagination: {
          page: filters.page || 1,
          totalPages: results.totalPages,
          totalResults: results.totalResults,
          hasNextPage: (filters.page || 1) < results.totalPages,
          hasPrevPage: (filters.page || 1) > 1,
        },
      });
    } else if (contentType === 'tv') {
      results = await tmdbService.searchTV(filters);
      res.json({
        success: true,
        data: results.results,
        pagination: {
          page: filters.page || 1,
          totalPages: results.totalPages,
          totalResults: results.totalResults,
          hasNextPage: (filters.page || 1) < results.totalPages,
          hasPrevPage: (filters.page || 1) > 1,
        },
      });
    } else {
      // Search both
      const [movieResults, tvResults] = await Promise.all([
        tmdbService.searchMovies(filters),
        tmdbService.searchTV(filters),
      ]);

      // Combine results
      const combinedResults = [
        ...movieResults.results.map(movie => ({ ...movie, mediaType: 'movie' })),
        ...tvResults.results.map(tv => ({ ...tv, mediaType: 'tv' })),
      ];

      // Sort combined results
      if (filters.sortBy) {
        combinedResults.sort((a, b) => {
          let aValue, bValue;
          
          switch (filters.sortBy) {
            case 'popularity':
              aValue = a.popularity || 0;
              bValue = b.popularity || 0;
              break;
            case 'rating':
              aValue = a.voteAverage || a.vote_average || 0;
              bValue = b.voteAverage || b.vote_average || 0;
              break;
            case 'release_date':
              aValue = new Date(a.releaseDate || a.release_date || a.firstAirDate || a.first_air_date || '').getTime();
              bValue = new Date(b.releaseDate || b.release_date || b.firstAirDate || b.first_air_date || '').getTime();
              break;
            case 'title':
              aValue = (a.title || a.name || '').toLowerCase();
              bValue = (b.title || b.name || '').toLowerCase();
              break;
            default:
              aValue = a.popularity || 0;
              bValue = b.popularity || 0;
          }

          if (filters.sortOrder === 'asc') {
            return aValue > bValue ? 1 : -1;
          } else {
            return aValue < bValue ? 1 : -1;
          }
        });
      }

      res.json({
        success: true,
        data: {
          results: combinedResults,
          movies: movieResults.results,
          tv: tvResults.results,
        },
        pagination: {
          page: filters.page || 1,
          totalResults: movieResults.totalResults + tvResults.totalResults,
          movieResults: movieResults.totalResults,
          tvResults: tvResults.totalResults,
        },
      });
    }
  } catch (error) {
    throw createError('Advanced search failed', 500);
  }
});

// Get search suggestions
export const getSearchSuggestions = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query.query as string;
  const limit = parseInt(req.query.limit as string) || 5;

  if (!query || query.trim().length < 2) {
    res.json({
      success: true,
      data: [],
    });
    return;
  }

  try {
    // Get quick search results for suggestions
    const [movieResults, tvResults] = await Promise.all([
      tmdbService.searchMovies({ query, page: 1, limit }),
      tmdbService.searchTV({ query, page: 1, limit }),
    ]);

    const suggestions = [
      ...movieResults.results.slice(0, Math.ceil(limit / 2)).map(movie => ({
        id: movie.id,
        title: movie.title,
        mediaType: 'movie',
        year: movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : null,
        posterPath: movie.posterPath,
      })),
      ...tvResults.results.slice(0, Math.ceil(limit / 2)).map(tv => ({
        id: tv.id,
        title: tv.name,
        mediaType: 'tv',
        year: tv.firstAirDate ? new Date(tv.firstAirDate).getFullYear() : null,
        posterPath: tv.posterPath,
      })),
    ].slice(0, limit);

    res.json({
      success: true,
      data: suggestions,
    });
  } catch (error) {
    throw createError('Failed to get search suggestions', 500);
  }
});

// Get popular search terms (placeholder for future implementation)
export const getPopularSearchTerms = asyncHandler(async (req: Request, res: Response) => {
  // This would typically come from analytics/search logs
  const popularTerms = [
    'Marvel',
    'DC',
    'Horror',
    'Comedy',
    'Action',
    'Drama',
    'Thriller',
    'Romance',
    'Sci-Fi',
    'Fantasy',
  ];

  res.json({
    success: true,
    data: popularTerms,
  });
});

// Get all available genres
export const getAllGenres = asyncHandler(async (req: Request, res: Response) => {
  try {
    const [movieGenres, tvGenres] = await Promise.all([
      tmdbService.getGenres('movie'),
      tmdbService.getGenres('tv'),
    ]);

    // Combine and deduplicate genres
    const allGenres = [...movieGenres, ...tvGenres];
    const uniqueGenres = allGenres.filter((genre, index, self) => 
      index === self.findIndex(g => g.id === genre.id)
    );

    res.json({
      success: true,
      data: {
        all: uniqueGenres,
        movie: movieGenres,
        tv: tvGenres,
      },
    });
  } catch (error) {
    throw createError('Failed to fetch genres', 500);
  }
});
