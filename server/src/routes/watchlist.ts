import { Router } from 'express';
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  updateWatchlistItem,
  checkWatchlistItem,
  getWatchlistStats,
  clearWatchlist,
} from '../controllers/watchlistController';
import { authenticate } from '../middleware/auth';
import { validateWatchlistItem } from '../middleware/validation';
import { param, body } from 'express-validator';

const router = Router();

// All watchlist routes require authentication
router.use(authenticate);

// Get user's watchlist
router.get('/', getWatchlist);

// Get watchlist statistics
router.get('/stats', getWatchlistStats);

// Add item to watchlist
router.post('/', validateWatchlistItem, addToWatchlist);

// Clear entire watchlist
router.delete('/', clearWatchlist);

// Check if specific item is in watchlist
router.get('/:contentType/:contentId', [
  param('contentType')
    .isIn(['movie', 'tv'])
    .withMessage('Content type must be either "movie" or "tv"'),
  param('contentId')
    .notEmpty()
    .withMessage('Content ID is required'),
], checkWatchlistItem);

// Update watchlist item
router.put('/:contentType/:contentId', [
  param('contentType')
    .isIn(['movie', 'tv'])
    .withMessage('Content type must be either "movie" or "tv"'),
  param('contentId')
    .notEmpty()
    .withMessage('Content ID is required'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be "low", "medium", or "high"'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes must be less than 500 characters'),
], updateWatchlistItem);

// Remove item from watchlist
router.delete('/:contentType/:contentId', [
  param('contentType')
    .isIn(['movie', 'tv'])
    .withMessage('Content type must be either "movie" or "tv"'),
  param('contentId')
    .notEmpty()
    .withMessage('Content ID is required'),
], removeFromWatchlist);

export default router;
