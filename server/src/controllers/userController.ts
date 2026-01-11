import { Request, Response } from 'express';
import { User } from '../models/User';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { recommendationService } from '../services/recommendationService';

// Get user profile
export const getUserProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('User not found', 404);
  }

  res.json({
    success: true,
    data: req.user.toJSON(),
  });
});

// Update user profile
export const updateUserProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('User not found', 404);
  }

  const { firstName, lastName, preferences } = req.body;

  try {
    const user = req.user;

    // Update basic info
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;

    // Update preferences
    if (preferences) {
      if (preferences.favoriteGenres !== undefined) {
        user.preferences.favoriteGenres = preferences.favoriteGenres;
      }
      if (preferences.preferredLanguages !== undefined) {
        user.preferences.preferredLanguages = preferences.preferredLanguages;
      }
      if (preferences.adultContent !== undefined) {
        user.preferences.adultContent = preferences.adultContent;
      }
      if (preferences.notifications) {
        Object.assign(user.preferences.notifications, preferences.notifications);
      }
    }

    await user.save();

    // Regenerate recommendations if preferences changed
    if (preferences && (preferences.favoriteGenres || preferences.preferredLanguages)) {
      setTimeout(() => {
        recommendationService.generateRecommendations(user._id.toString()).catch(console.error);
      }, 1000);
    }

    res.json({
      success: true,
      data: user.toJSON(),
      message: 'Profile updated successfully',
    });
  } catch (error) {
    throw createError('Failed to update profile', 500);
  }
});

// Get user's watch history
export const getWatchHistory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('User not found', 404);
  }

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const contentType = req.query.contentType as 'movie' | 'tv' | undefined;

  try {
    let watchHistory = req.user.watchHistory;

    // Filter by content type if specified
    if (contentType) {
      watchHistory = watchHistory.filter(item => item.contentType === contentType);
    }

    // Sort by watch date (most recent first)
    watchHistory.sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime());

    // Paginate
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedHistory = watchHistory.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedHistory,
      pagination: {
        page,
        totalPages: Math.ceil(watchHistory.length / limit),
        totalResults: watchHistory.length,
        hasNextPage: endIndex < watchHistory.length,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    throw createError('Failed to fetch watch history', 500);
  }
});

// Clear watch history
export const clearWatchHistory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('User not found', 404);
  }

  try {
    req.user.watchHistory = [];
    await req.user.save();

    res.json({
      success: true,
      message: 'Watch history cleared successfully',
    });
  } catch (error) {
    throw createError('Failed to clear watch history', 500);
  }
});

// Remove specific item from watch history
export const removeFromWatchHistory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('User not found', 404);
  }

  const { contentId, contentType } = req.params;

  try {
    req.user.watchHistory = req.user.watchHistory.filter(
      item => !(item.contentId === contentId && item.contentType === contentType)
    );
    
    await req.user.save();

    res.json({
      success: true,
      message: 'Item removed from watch history',
    });
  } catch (error) {
    throw createError('Failed to remove item from watch history', 500);
  }
});

// Get user statistics
export const getUserStats = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('User not found', 404);
  }

  try {
    const user = req.user;
    const watchHistory = user.watchHistory;

    const stats = {
      totalWatched: watchHistory.length,
      moviesWatched: watchHistory.filter(item => item.contentType === 'movie').length,
      tvSeriesWatched: watchHistory.filter(item => item.contentType === 'tv').length,
      averageRating: watchHistory.length > 0 ? 
        watchHistory
          .filter(item => item.rating)
          .reduce((sum, item) => sum + (item.rating || 0), 0) / 
        watchHistory.filter(item => item.rating).length : 0,
      favoriteGenres: user.preferences.favoriteGenres,
      preferredLanguages: user.preferences.preferredLanguages,
      watchlistSize: user.watchlist.length,
      memberSince: user.createdAt,
      lastActivity: watchHistory.length > 0 ? 
        Math.max(...watchHistory.map(item => new Date(item.watchedAt).getTime())) : 
        user.updatedAt,
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    throw createError('Failed to fetch user statistics', 500);
  }
});

// Update user avatar (placeholder for future file upload implementation)
export const updateAvatar = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('User not found', 404);
  }

  // TODO: Implement file upload logic
  res.json({
    success: true,
    message: 'Avatar upload functionality will be implemented soon',
  });
});

// Delete user account
export const deleteAccount = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('User not found', 404);
  }

  const { password } = req.body;

  if (!password) {
    throw createError('Password is required to delete account', 400);
  }

  try {
    // Verify password
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      throw createError('User not found', 404);
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw createError('Invalid password', 400);
    }

    // Delete user account
    await User.findByIdAndDelete(req.user._id);

    // Clear cookie
    res.clearCookie('token');

    res.json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Invalid password') {
      throw error;
    }
    throw createError('Failed to delete account', 500);
  }
});
