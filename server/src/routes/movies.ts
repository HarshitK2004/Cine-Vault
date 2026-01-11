import { Router } from 'express';
import {
  getMovieDetails,
  searchMovies,
  getTrendingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getMoviesByGenre,
  getUpcomingMovies,
  getNowPlayingMovies,
  getMovieGenres,
  markAsWatched,
  rateMovie,
} from '../controllers/movieController';
import { authenticate, optionalAuth } from '../middleware/auth';
import { validateSearch, validateId } from '../middleware/validation';
import { body } from 'express-validator';

const router = Router();

// Public routes (no authentication required)
router.get('/genres', getMovieGenres);
router.get('/trending', getTrendingMovies);
router.get('/popular', getPopularMovies);
router.get('/top-rated', getTopRatedMovies);
router.get('/upcoming', getUpcomingMovies);
router.get('/now-playing', getNowPlayingMovies);
router.get('/search', validateSearch, searchMovies);
router.get('/genre/:genreId', validateId, getMoviesByGenre);
router.get('/:id', validateId, getMovieDetails);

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
  rateMovie
);

export default router;
