import { Router } from 'express';
import {
  getTVDetails,
  searchTV,
  getTrendingTV,
  getPopularTV,
  getTopRatedTV,
  getTVByGenre,
  getAiringTodayTV,
  getOnTheAirTV,
  getTVGenres,
  markAsWatched,
  rateTV,
} from '../controllers/tvController';
import { authenticate } from '../middleware/auth';
import { validateSearch, validateId } from '../middleware/validation';
import { body } from 'express-validator';

const router = Router();

// Public routes (no authentication required)
router.get('/genres', getTVGenres);
router.get('/trending', getTrendingTV);
router.get('/popular', getPopularTV);
router.get('/top-rated', getTopRatedTV);
router.get('/airing-today', getAiringTodayTV);
router.get('/on-the-air', getOnTheAirTV);
router.get('/search', validateSearch, searchTV);
router.get('/genre/:genreId', validateId, getTVByGenre);
router.get('/:id', validateId, getTVDetails);

// Protected routes (require authentication)
router.use(authenticate);

router.post(
  '/:id/watch',
  validateId,
  body('rating')
    .optional()
    .isFloat({ min: 1, max: 10 })
    .withMessage('Rating must be between 1 and 10'),
  markAsWatched
);

router.post(
  '/:id/rate',
  validateId,
  body('rating')
    .isFloat({ min: 1, max: 10 })
    .withMessage('Rating must be between 1 and 10'),
  rateTV
);

export default router;
