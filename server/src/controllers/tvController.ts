import { Request, Response } from 'express';
import { tmdbService } from '../services/tmdbService';
import { recommendationService } from '../services/recommendationService';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { SearchFilters } from '../shared/types';

// Get TV series details
export const getTVDetails = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const tvId = parseInt(id);

  if (isNaN(tvId)) {
    throw createError('Invalid TV series ID', 400);
  }

  try {
    const tvSeries = await tmdbService.getTVDetails(tvId);
    
    res.json({
      success: true,
      data: tvSeries,
    });
  } catch (error) {
    throw createError('TV series not found', 404);
  }
});

// Search TV series
export const searchTV = asyncHandler(async (req: Request, res: Response) => {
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
    const results = await tmdbService.searchTV(filters);
    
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
    throw createError('Failed to search TV series', 500);
  }
});

// Get trending TV series
export const getTrendingTV = asyncHandler(async (req: Request, res: Response) => {
  const timeWindow = (req.query.timeWindow as 'day' | 'week') || 'week';

  try {
    const tvSeries = await tmdbService.getTrending('tv', timeWindow);
    
    res.json({
      success: true,
      data: tvSeries,
    });
  } catch (error) {
    throw createError('Failed to fetch trending TV series', 500);
  }
});

// Get popular TV series
export const getPopularTV = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string) : 1;

  try {
    const results = await tmdbService.searchTV({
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
    throw createError('Failed to fetch popular TV series', 500);
  }
});

// Get top rated TV series
export const getTopRatedTV = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string) : 1;

  try {
    const results = await tmdbService.searchTV({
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
    throw createError('Failed to fetch top rated TV series', 500);
  }
});

// Get TV series by genre
export const getTVByGenre = asyncHandler(async (req: Request, res: Response) => {
  const { genreId } = req.params;
  const page = req.query.page ? parseInt(req.query.page as string) : 1;
  const sortBy = (req.query.sortBy as 'popularity' | 'rating' | 'release_date') || 'popularity';
  const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

  const genreIdNum = parseInt(genreId);
  if (isNaN(genreIdNum)) {
    throw createError('Invalid genre ID', 400);
  }

  try {
    const results = await tmdbService.searchTV({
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
    throw createError('Failed to fetch TV series by genre', 500);
  }
});

// Get airing today TV series
export const getAiringTodayTV = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string) : 1;

  try {
    const currentYear = new Date().getFullYear();
    
    const results = await tmdbService.searchTV({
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
    throw createError('Failed to fetch airing today TV series', 500);
  }
});

// Get on the air TV series
export const getOnTheAirTV = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? parseInt(req.query.page as string) : 1;

  try {
    const currentYear = new Date().getFullYear();
    
    const results = await tmdbService.searchTV({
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
    throw createError('Failed to fetch on the air TV series', 500);
  }
});

// Get TV genres
export const getTVGenres = asyncHandler(async (req: Request, res: Response) => {
  try {
    const genres = await tmdbService.getGenres('tv');
    
    res.json({
      success: true,
      data: genres,
    });
  } catch (error) {
    throw createError('Failed to fetch TV genres', 500);
  }
});

// Mark TV series as watched (requires authentication)
export const markAsWatched = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { rating } = req.body;

  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const tvId = parseInt(id);
  if (isNaN(tvId)) {
    throw createError('Invalid TV series ID', 400);
  }

  try {
    // Update user activity and trigger recommendations
    await recommendationService.updateUserActivity(
      req.user._id.toString(),
      tvId.toString(),
      'tv',
      rating
    );

    res.json({
      success: true,
      message: 'TV series marked as watched',
    });
  } catch (error) {
    throw createError('Failed to mark TV series as watched', 500);
  }
});

// Rate TV series (requires authentication)
export const rateTV = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { rating } = req.body;

  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const tvId = parseInt(id);
  if (isNaN(tvId) || rating < 1 || rating > 10) {
    throw createError('Invalid TV series ID or rating', 400);
  }

  try {
    // Find existing watch history item and update rating
    const user = req.user;
    const existingItem = user.watchHistory.find(
      item => item.contentId === tvId.toString() && item.contentType === 'tv'
    );

    if (existingItem) {
      existingItem.rating = rating;
    } else {
      // Add new watch history item
      user.watchHistory.push({
        contentId: tvId.toString(),
        contentType: 'tv',
        watchedAt: new Date(),
        rating,
      });
    }

    await user.save();

    res.json({
      success: true,
      message: 'TV series rated successfully',
    });
  } catch (error) {
    throw createError('Failed to rate TV series', 500);
  }
});
