import { Router } from 'express';
import {
  getRecommendations,
  refreshRecommendations,
  getTrendingContent,
  getHomepageContent,
  getSimilarContent,
  provideFeedback,
} from '../controllers/recommendationController';
import { authenticate, optionalAuth } from '../middleware/auth';
import { validateId } from '../middleware/validation';
import { param, body } from 'express-validator';

const router = Router();

// Public routes
router.get('/trending', getTrendingContent);
router.get('/homepage', optionalAuth, getHomepageContent);
router.get('/similar/:contentType/:contentId', [
  param('contentType')
    .isIn(['movie', 'tv'])
    .withMessage('Content type must be either "movie" or "tv"'),
  param('contentId')
    .isInt({ min: 1 })
    .withMessage('Content ID must be a positive integer'),
], getSimilarContent);

// Protected routes (require authentication)
router.use(authenticate);

router.get('/', getRecommendations);
router.post('/refresh', refreshRecommendations);
router.post('/feedback', [
  body('contentId')
    .notEmpty()
    .withMessage('Content ID is required'),
  body('contentType')
    .isIn(['movie', 'tv'])
    .withMessage('Content type must be either "movie" or "tv"'),
  body('feedback')
    .isIn(['like', 'dislike', 'not_interested'])
    .withMessage('Feedback must be "like", "dislike", or "not_interested"'),
], provideFeedback);

export default router;
