import { Router } from 'express';
import {
  universalSearch,
  advancedSearch,
  getSearchSuggestions,
  getPopularSearchTerms,
  getAllGenres,
} from '../controllers/searchController';
import { validateSearch } from '../middleware/validation';
import { query } from 'express-validator';

const router = Router();

// All search routes are public (no authentication required)

// Universal search
router.get('/', [
  query('query')
    .notEmpty()
    .withMessage('Search query is required')
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters')
    .trim(),
], universalSearch);

// Advanced search with filters
router.get('/advanced', validateSearch, advancedSearch);

// Search suggestions
router.get('/suggestions', [
  query('query')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Search query must be between 2 and 100 characters')
    .trim(),
], getSearchSuggestions);

// Popular search terms
router.get('/popular', getPopularSearchTerms);

// All genres
router.get('/genres', getAllGenres);

export default router;
