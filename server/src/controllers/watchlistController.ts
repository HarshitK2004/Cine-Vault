import { Request, Response } from 'express';
import { Watchlist } from '../models/Watchlist';
import { tmdbService } from '../services/tmdbService';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { WatchlistItem } from '../shared/types';

// Get user's watchlist
export const getWatchlist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  try {
    let watchlist = await Watchlist.findByUserId(req.user._id.toString());
    
    // Create watchlist if it doesn't exist
    if (!watchlist) {
      watchlist = await Watchlist.createForUser(req.user._id.toString());
    }

    // Optionally populate with detailed content information
    const populateDetails = req.query.populate === 'true';
    
    if (populateDetails && watchlist.items.length > 0) {
      const detailedItems = await Promise.all(
        watchlist.items.map(async (item) => {
          try {
            let contentDetails;
            if (item.contentType === 'movie') {
              contentDetails = await tmdbService.getMovieDetails(parseInt(item.contentId));
            } else {
              contentDetails = await tmdbService.getTVDetails(parseInt(item.contentId));
            }
            
            return {
              ...item,
              contentDetails,
            };
          } catch (error) {
            // If content details can't be fetched, return item without details
            console.warn(`Failed to fetch details for ${item.contentType} ${item.contentId}:`, error);
            return item;
          }
        })
      );

      res.json({
        success: true,
        data: {
          ...watchlist.toJSON(),
          items: detailedItems,
        },
      });
    } else {
      res.json({
        success: true,
        data: watchlist,
      });
    }
  } catch (error) {
    throw createError('Failed to fetch watchlist', 500);
  }
});

// Add item to watchlist
export const addToWatchlist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const { contentId, contentType, priority, notes }: Omit<WatchlistItem, 'addedAt'> = req.body;

  try {
    let watchlist = await Watchlist.findByUserId(req.user._id.toString());
    
    // Create watchlist if it doesn't exist
    if (!watchlist) {
      watchlist = await Watchlist.createForUser(req.user._id.toString());
    }

    // Check if item already exists
    if (watchlist.hasItem(contentId, contentType)) {
      throw createError('Item already exists in watchlist', 409);
    }

    // Verify that the content exists
    try {
      if (contentType === 'movie') {
        await tmdbService.getMovieDetails(parseInt(contentId));
      } else {
        await tmdbService.getTVDetails(parseInt(contentId));
      }
    } catch (error) {
      throw createError('Content not found', 404);
    }

    // Add item to watchlist
    await watchlist.addItem({
      contentId,
      contentType,
      priority: priority || 'medium',
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Item added to watchlist successfully',
      data: watchlist,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Item already exists in watchlist') {
      throw error;
    }
    throw createError('Failed to add item to watchlist', 500);
  }
});

// Remove item from watchlist
export const removeFromWatchlist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const { contentId, contentType } = req.params;

  try {
    const watchlist = await Watchlist.findByUserId(req.user._id.toString());
    
    if (!watchlist) {
      throw createError('Watchlist not found', 404);
    }

    // Check if item exists
    if (!watchlist.hasItem(contentId, contentType as 'movie' | 'tv')) {
      throw createError('Item not found in watchlist', 404);
    }

    // Remove item from watchlist
    await watchlist.removeItem(contentId, contentType as 'movie' | 'tv');

    res.json({
      success: true,
      message: 'Item removed from watchlist successfully',
      data: watchlist,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('not found')) {
      throw error;
    }
    throw createError('Failed to remove item from watchlist', 500);
  }
});

// Update watchlist item
export const updateWatchlistItem = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const { contentId, contentType } = req.params;
  const { priority, notes } = req.body;

  try {
    const watchlist = await Watchlist.findByUserId(req.user._id.toString());
    
    if (!watchlist) {
      throw createError('Watchlist not found', 404);
    }

    // Check if item exists
    if (!watchlist.hasItem(contentId, contentType as 'movie' | 'tv')) {
      throw createError('Item not found in watchlist', 404);
    }

    // Update item
    await watchlist.updateItem(contentId, contentType as 'movie' | 'tv', {
      priority,
      notes,
    });

    res.json({
      success: true,
      message: 'Watchlist item updated successfully',
      data: watchlist,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('not found')) {
      throw error;
    }
    throw createError('Failed to update watchlist item', 500);
  }
});

// Check if item is in watchlist
export const checkWatchlistItem = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const { contentId, contentType } = req.params;

  try {
    const watchlist = await Watchlist.findByUserId(req.user._id.toString());
    
    const isInWatchlist = watchlist ? 
      watchlist.hasItem(contentId, contentType as 'movie' | 'tv') : 
      false;

    res.json({
      success: true,
      data: {
        isInWatchlist,
        contentId,
        contentType,
      },
    });
  } catch (error) {
    throw createError('Failed to check watchlist item', 500);
  }
});

// Get watchlist statistics
export const getWatchlistStats = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  try {
    const watchlist = await Watchlist.findByUserId(req.user._id.toString());
    
    if (!watchlist) {
      res.json({
        success: true,
        data: {
          totalItems: 0,
          movies: 0,
          tvSeries: 0,
          priorities: {
            high: 0,
            medium: 0,
            low: 0,
          },
        },
      });
      return;
    }

    const stats = {
      totalItems: watchlist.items.length,
      movies: watchlist.items.filter(item => item.contentType === 'movie').length,
      tvSeries: watchlist.items.filter(item => item.contentType === 'tv').length,
      priorities: {
        high: watchlist.items.filter(item => item.priority === 'high').length,
        medium: watchlist.items.filter(item => item.priority === 'medium').length,
        low: watchlist.items.filter(item => item.priority === 'low').length,
      },
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    throw createError('Failed to get watchlist statistics', 500);
  }
});

// Clear entire watchlist
export const clearWatchlist = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  try {
    const watchlist = await Watchlist.findByUserId(req.user._id.toString());
    
    if (!watchlist) {
      throw createError('Watchlist not found', 404);
    }

    // Clear all items
    watchlist.items = [];
    await watchlist.save();

    res.json({
      success: true,
      message: 'Watchlist cleared successfully',
      data: watchlist,
    });
  } catch (error) {
    throw createError('Failed to clear watchlist', 500);
  }
});
