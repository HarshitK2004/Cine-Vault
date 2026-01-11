import { Request, Response } from 'express';
import { recommendationService } from '../services/recommendationService';
import { tmdbService } from '../services/tmdbService';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';

// Get user recommendations
export const getRecommendations = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const contentType = req.query.contentType as 'movie' | 'tv' | undefined;
  const limit = parseInt(req.query.limit as string) || 20;
  const populateDetails = req.query.populate === 'true';

  try {
    const recommendations = await recommendationService.getUserRecommendations(
      req.user._id.toString(),
      contentType,
      limit
    );

    // Optionally populate with detailed content information
    if (populateDetails && recommendations.length > 0) {
      const detailedRecommendations = await Promise.all(
        recommendations.map(async (rec) => {
          try {
            let contentDetails;
            if (rec.contentType === 'movie') {
              contentDetails = await tmdbService.getMovieDetails(parseInt(rec.contentId));
            } else {
              contentDetails = await tmdbService.getTVDetails(parseInt(rec.contentId));
            }
            
            return {
              ...rec.toJSON(),
              contentDetails,
            };
          } catch (error) {
            // If content details can't be fetched, return recommendation without details
            console.warn(`Failed to fetch details for ${rec.contentType} ${rec.contentId}:`, error);
            return rec.toJSON();
          }
        })
      );

      res.json({
        success: true,
        data: detailedRecommendations,
      });
    } else {
      res.json({
        success: true,
        data: recommendations,
      });
    }
  } catch (error) {
    throw createError('Failed to fetch recommendations', 500);
  }
});

// Refresh user recommendations
export const refreshRecommendations = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  try {
    // Generate new recommendations
    await recommendationService.generateRecommendations(req.user._id.toString());

    res.json({
      success: true,
      message: 'Recommendations refreshed successfully',
    });
  } catch (error) {
    throw createError('Failed to refresh recommendations', 500);
  }
});

// Get trending content (mixed movies and TV)
export const getTrendingContent = asyncHandler(async (req: Request, res: Response) => {
  const timeWindow = (req.query.timeWindow as 'day' | 'week') || 'week';

  try {
    const trendingContent = await tmdbService.getTrending('all', timeWindow);
    
    res.json({
      success: true,
      data: trendingContent,
    });
  } catch (error) {
    throw createError('Failed to fetch trending content', 500);
  }
});

// Get personalized homepage content
export const getHomepageContent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Get trending content for all users
    const [trendingMovies, trendingTV, trendingAll] = await Promise.all([
      tmdbService.getTrending('movie', 'week'),
      tmdbService.getTrending('tv', 'week'),
      tmdbService.getTrending('all', 'week'),
    ]);

    let personalizedRecommendations = [];
    
    // If user is authenticated, get personalized recommendations
    if (req.user) {
      try {
        personalizedRecommendations = await recommendationService.getUserRecommendations(
          req.user._id.toString(),
          undefined,
          10
        );

        // Populate with content details
        personalizedRecommendations = await Promise.all(
          personalizedRecommendations.map(async (rec) => {
            try {
              let contentDetails;
              if (rec.contentType === 'movie') {
                contentDetails = await tmdbService.getMovieDetails(parseInt(rec.contentId));
              } else {
                contentDetails = await tmdbService.getTVDetails(parseInt(rec.contentId));
              }
              
              return {
                ...rec.toJSON(),
                contentDetails,
              };
            } catch (error) {
              return rec.toJSON();
            }
          })
        );
      } catch (error) {
        console.warn('Failed to fetch personalized recommendations:', error);
      }
    }

    const homepageContent = {
      trending: {
        all: trendingAll.slice(0, 10),
        movies: trendingMovies.slice(0, 10),
        tv: trendingTV.slice(0, 10),
      },
      personalized: personalizedRecommendations,
      isAuthenticated: !!req.user,
    };

    res.json({
      success: true,
      data: homepageContent,
    });
  } catch (error) {
    throw createError('Failed to fetch homepage content', 500);
  }
});

// Get content recommendations based on a specific item
export const getSimilarContent = asyncHandler(async (req: Request, res: Response) => {
  const { contentType, contentId } = req.params;
  const limit = parseInt(req.query.limit as string) || 10;

  if (!['movie', 'tv'].includes(contentType)) {
    throw createError('Invalid content type', 400);
  }

  const id = parseInt(contentId);
  if (isNaN(id)) {
    throw createError('Invalid content ID', 400);
  }

  try {
    let content;
    if (contentType === 'movie') {
      content = await tmdbService.getMovieDetails(id);
    } else {
      content = await tmdbService.getTVDetails(id);
    }

    // Get similar and recommended content
    const similarContent = [
      ...content.similar.slice(0, limit / 2),
      ...content.recommendations.slice(0, limit / 2),
    ].slice(0, limit);

    res.json({
      success: true,
      data: similarContent,
    });
  } catch (error) {
    throw createError('Failed to fetch similar content', 500);
  }
});

// Provide feedback on recommendation
export const provideFeedback = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401);
  }

  const { contentId, contentType, feedback } = req.body;

  if (!['like', 'dislike', 'not_interested'].includes(feedback)) {
    throw createError('Invalid feedback type', 400);
  }

  try {
    // For now, we'll just log the feedback
    // In a more advanced system, this would be used to improve recommendations
    console.log(`User ${req.user._id} provided feedback "${feedback}" for ${contentType} ${contentId}`);

    res.json({
      success: true,
      message: 'Feedback recorded successfully',
    });
  } catch (error) {
    throw createError('Failed to record feedback', 500);
  }
});
