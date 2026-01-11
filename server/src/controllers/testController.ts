import { Request, Response } from 'express';
import { tmdbService } from '../services/tmdbService';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { config } from '../config/environment';

// Test TMDB API connection
export const testTMDB = asyncHandler(async (req: Request, res: Response) => {
  try {
    // Test basic TMDB API call
    const response = await tmdbService.getTrending('movie', 'week');
    
    res.json({
      success: true,
      message: 'TMDB API is working',
      data: {
        resultCount: response.length,
        firstResult: response[0] || null,
        apiKeyConfigured: !!config.TMDB_API_KEY,
      },
    });
  } catch (error) {
    console.error('TMDB Test Error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      apiKeyConfigured: !!config.TMDB_API_KEY,
    });
  }
});

// Test database connection
export const testDatabase = asyncHandler(async (req: Request, res: Response) => {
  try {
    // Import mongoose here to avoid circular dependencies
    const mongoose = require('mongoose');
    
    const dbState = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    res.json({
      success: true,
      message: 'Database connection test',
      data: {
        state: states[dbState as keyof typeof states] || 'unknown',
        host: mongoose.connection.host,
        name: mongoose.connection.name,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Test all services
export const testAll = asyncHandler(async (req: Request, res: Response) => {
  const results: any = {
    config: {
      tmdbApiKey: !!config.TMDB_API_KEY,
      omdbApiKey: !!config.OMDB_API_KEY,
      mongoUri: !!config.MONGODB_URI,
      nodeEnv: config.NODE_ENV,
    },
    tmdb: null,
    database: null,
  };

  // Test TMDB
  try {
    const trendingMovies = await tmdbService.getTrending('movie', 'week');
    results.tmdb = {
      success: true,
      resultCount: trendingMovies.length,
      sampleTitle: trendingMovies[0]?.title || 'No title',
    };
  } catch (error) {
    results.tmdb = {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }

  // Test Database
  try {
    const mongoose = require('mongoose');
    const dbState = mongoose.connection.readyState;
    results.database = {
      success: dbState === 1,
      state: dbState,
      connected: dbState === 1,
    };
  } catch (error) {
    results.database = {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }

  res.json({
    success: true,
    message: 'Service tests completed',
    results,
  });
});
