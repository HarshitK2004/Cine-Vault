import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { createError } from './errorHandler';

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    throw createError(`Validation failed: ${errorMessages.join(', ')}`, 400);
  }
  next();
};

// Auth validation rules
export const validateRegister = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  body('firstName')
    .optional()
    .isLength({ max: 50 })
    .withMessage('First name must be less than 50 characters')
    .trim(),
  body('lastName')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Last name must be less than 50 characters')
    .trim(),
  handleValidationErrors,
];

export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors,
];

// User validation rules
export const validateUpdateProfile = [
  body('firstName')
    .optional()
    .isLength({ max: 50 })
    .withMessage('First name must be less than 50 characters')
    .trim(),
  body('lastName')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Last name must be less than 50 characters')
    .trim(),
  body('preferences.favoriteGenres')
    .optional()
    .isArray()
    .withMessage('Favorite genres must be an array'),
  body('preferences.favoriteGenres.*')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Genre IDs must be positive integers'),
  body('preferences.preferredLanguages')
    .optional()
    .isArray()
    .withMessage('Preferred languages must be an array'),
  body('preferences.preferredLanguages.*')
    .optional()
    .isLength({ min: 2, max: 5 })
    .withMessage('Language codes must be 2-5 characters'),
  body('preferences.adultContent')
    .optional()
    .isBoolean()
    .withMessage('Adult content preference must be a boolean'),
  handleValidationErrors,
];

// Watchlist validation rules
export const validateWatchlistItem = [
  body('contentId')
    .notEmpty()
    .withMessage('Content ID is required')
    .isString()
    .withMessage('Content ID must be a string'),
  body('contentType')
    .isIn(['movie', 'tv'])
    .withMessage('Content type must be either "movie" or "tv"'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be "low", "medium", or "high"'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes must be less than 500 characters'),
  handleValidationErrors,
];

// Search validation rules
export const validateSearch = [
  query('query')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters')
    .trim(),
  query('genres')
    .optional()
    .custom((value) => {
      if (typeof value === 'string') {
        const genres = value.split(',').map(g => parseInt(g.trim()));
        return genres.every(g => Number.isInteger(g) && g > 0);
      }
      return Array.isArray(value) && value.every(g => Number.isInteger(parseInt(g)) && parseInt(g) > 0);
    })
    .withMessage('Genres must be comma-separated positive integers'),
  query('year')
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() + 5 })
    .withMessage('Year must be between 1900 and 5 years from now'),
  query('minRating')
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage('Minimum rating must be between 0 and 10'),
  query('maxRating')
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage('Maximum rating must be between 0 and 10'),
  query('sortBy')
    .optional()
    .isIn(['popularity', 'rating', 'release_date', 'title'])
    .withMessage('Sort by must be one of: popularity, rating, release_date, title'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be "asc" or "desc"'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors,
];

// ID validation rules
export const validateId = [
  param('id')
    .notEmpty()
    .withMessage('ID is required')
    .isString()
    .withMessage('ID must be a string'),
  handleValidationErrors,
];

export const validateMongoId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
  handleValidationErrors,
];
