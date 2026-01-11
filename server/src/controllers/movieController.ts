import { Request, Response } from 'express';
import { tmdbService } from '../services/tmdbService';
import { recommendationService } from '../services/recommendationService';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { SearchFilters } from '../shared/types';

// Get movie details
export const getMovieDetails = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const movieId = parseInt(id);

  if (isNaN(movieId)) {
    throw createError('Invalid movie ID', 400);
  }

  try {
    const movie = await tmdbService.getMovieDetails(movieId);
    
    res.json({
      success: true,
      data: movie,
    });
  } catch (error) {
    throw createError('Movie not found', 404);
  }
});

// Search movies
export const searchMovies = asyncHandler(async (req: Request, res: Response) => {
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

  try {
    const results = await tmdbService.searchMovies(filters);
    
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
  } catch (error) {
    throw createError('Failed to search movies', 500);
  }
});

// Get trending movies
export const getTrendingMovies = asyncHandler(async (req: Request, res: Response) => {
  const timeWindow = (req.query.timeWindow as 'day' | 'week') || 'week';

  try {
    const movies = await tmdbService.getTrending('movie', timeWindow);
    
    res.json({
      success: true,
      data: movies,
    });
  } catch (error) {
    throw createError('Failed to fetch trending movies', 500);
  }
});

// Get popular movies
export const getPopularMovies = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string) : 1;

  try {
    const results = await tmdbService.searchMovies({
      sortBy: 'popularity',
      sortOrder: 'desc',
      page,
      limit: 20,
    });
    
    res.json({
      success: true,
      data: results.results,
      pagination: {
        page,
        totalPages: results.totalPages,
        totalResults: results.totalResults,
        hasNextPage: page < results.totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    throw createError('Failed to fetch popular movies', 500);
  }
});

// Get top rated movies
export const getTopRatedMovies = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string) : 1;

  try {
    const results = await tmdbService.searchMovies({
      minRating: 7.0,
      sortBy: 'rating',
      sortOrder: 'desc',
      page,
      limit: 20,
    });
    
    res.json({
      success: true,
      data: results.results,
      pagination: {
        page,
        totalPages: results.totalPages,
        totalResults: results.totalResults,
        hasNextPage: page < results.totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    throw createError('Failed to fetch top rated movies', 500);
  }
});

// Get movies by genre
export const getMoviesByGenre = asyncHandler(async (req: Request, res: Response) => {
  const { genreId } = req.params;
  const page = req.query.page ? parseInt(req.query.page as string) : 1;
  const sortBy = (req.query.sortBy as 'popularity' | 'rating' | 'release_date') || 'popularity';
  const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

  const genreIdNum = parseInt(genreId);
  if (isNaN(genreIdNum)) {
    throw createError('Invalid genre ID', 400);
  }

  try {
    const results = await tmdbService.searchMovies({
      genres: [genreIdNum],
      sortBy,
      sortOrder,
      page,
      limit: 20,
    });
    
    res.json({
      success: true,
      data: results.results,
      pagination: {
        page,
        totalPages: results.totalPages,
        totalResults: results.totalResults,
        hasNextPage: page < results.totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    throw createError('Failed to fetch movies by genre', 500);
  }
});

// Get upcoming movies
export const getUpcomingMovies = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string) : 1;

  try {
    const currentDate = new Date();
    const nextYear = currentDate.getFullYear() + 1;
    
    const results = await tmdbService.searchMovies({
      year: nextYear,
      sortBy: 'release_date',
      sortOrder: 'asc',
      page,
      limit: 20,
    });
    
    res.json({
      success: true,
      data: results.results,
      pagination: {
        page,
        totalPages: results.totalPages,
        totalResults: results.totalResults,
        hasNextPage: page < results.totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    throw createError('Failed to fetch upcoming movies', 500);
  }
});

// Get now playing movies
export const getNowPlayingMovies = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string) : 1;

  try {
    const currentYear = new Date().getFullYear();
    
    const results = await tmdbService.searchMovies({
      year: currentYear,
      sortBy: 'popularity',
      sortOrder: 'desc',
      page,
      limit: 20,
    });
    
    res.json({
      success: true,
      data: results.results,
      pagination: {
        page,
        totalPages: results.totalPages,
        totalResults: results.totalResults,
        hasNextPage: page < results.totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    throw createError('Failed to fetch now playing movies', 500);
  }
});

// Get movie genres
export const getMovieGenres = asyncHandler(async (req: Request, res: Response) => {
  try {
    const genres = await tmdbService.getGenres('movie');
    
    res.json({
      success: true,
      data: genres,
    });
  } catch (error) {
    throw createError('Failed to fetch movie genres', 500);
  }
});

// Mark movie as watched (requires authentication)
export const markAsWatched = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { rating } = req.body;

  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const movieId = parseInt(id);
  if (isNaN(movieId)) {
    throw createError('Invalid movie ID', 400);
  }

  try {
    // Update user activity and trigger recommendations
    await recommendationService.updateUserActivity(
      req.user._id.toString(),
      movieId.toString(),
      'movie',
      rating
    );

    res.json({
      success: true,
      message: 'Movie marked as watched',
    });
  } catch (error) {
    throw createError('Failed to mark movie as watched', 500);
  }
});

// Rate movie (requires authentication)
export const rateMovie = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { rating } = req.body;

  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const movieId = parseInt(id);
  if (isNaN(movieId) || rating < 1 || rating > 10) {
    throw createError('Invalid movie ID or rating', 400);
  }

  try {
    // Find existing watch history item and update rating
    const user = req.user;
    const existingItem = user.watchHistory.find(
      item => item.contentId === movieId.toString() && item.contentType === 'movie'
    );

    if (existingItem) {
      existingItem.rating = rating;
    } else {
      // Add new watch history item
      user.watchHistory.push({
        contentId: movieId.toString(),
        contentType: 'movie',
        watchedAt: new Date(),
        rating,
      });
    }

    await user.save();

    res.json({
      success: true,
      message: 'Movie rated successfully',
    });
  } catch (error) {
    throw createError('Failed to rate movie', 500);
  }
});
