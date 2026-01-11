import { Router } from 'express';
import {
  getUserProfile,
  updateUserProfile,
  getWatchHistory,
  clearWatchHistory,
  removeFromWatchHistory,
  getUserStats,
  updateAvatar,
  deleteAccount,
} from '../controllers/userController';
import { authenticate } from '../middleware/auth';
import { validateUpdateProfile } from '../middleware/validation';
import { param, body } from 'express-validator';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// Get user profile
router.get('/profile', getUserProfile);

// Update user profile
router.put('/profile', validateUpdateProfile, updateUserProfile);

// Get user statistics
router.get('/stats', getUserStats);

// Watch history routes
router.get('/watch-history', getWatchHistory);
router.delete('/watch-history', clearWatchHistory);
router.delete('/watch-history/:contentType/:contentId', [
  param('contentType')
    .isIn(['movie', 'tv'])
    .withMessage('Content type must be either "movie" or "tv"'),
  param('contentId')
    .notEmpty()
    .withMessage('Content ID is required'),
], removeFromWatchHistory);

// Avatar upload
router.post('/avatar', updateAvatar);

// Delete account
router.delete('/account', [
  body('password')
    .notEmpty()
    .withMessage('Password is required to delete account'),
], deleteAccount);

export default router;
