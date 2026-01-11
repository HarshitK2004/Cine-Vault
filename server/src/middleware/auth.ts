import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config/environment';
import { User, UserDocument } from '../models/User';
import { createError, asyncHandler } from './errorHandler';

export interface AuthenticatedRequest extends Request {
  user?: UserDocument;
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

export const authenticate = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  let token: string | undefined;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies
  else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (!token) {
    // Distinguish between no token and an invalid one for clearer client-side error handling
    throw createError('Authentication token is missing. Please log in.', 401);
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, config.JWT_SECRET) as JWTPayload;
    
    // Find user
    const user = await User.findById(decoded.userId).select('-password -refreshTokens');
    if (!user) {
      throw createError('Token is valid but user not found', 401);
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw createError('Invalid token', 401);
    } else if (error instanceof jwt.TokenExpiredError) {
      throw createError('Token expired', 401);
    }
    throw error;
  }
});

export const optionalAuth = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  let token: string | undefined;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies
  else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (token) {
    try {
      // Verify token
      const decoded = jwt.verify(token, config.JWT_SECRET) as JWTPayload;
      
      // Find user
      const user = await User.findById(decoded.userId).select('-password -refreshTokens');
      if (user) {
        req.user = user;
      }
    } catch (error) {
      // Silently fail for optional auth
      console.warn('Optional auth failed:', error instanceof Error ? error.message : 'Unknown error');
    }
  }

  next();
});

export const authorize = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw createError('Access denied. Authentication required.', 401);
    }

    // For now, we don't have roles in our user model
    // This is a placeholder for future role-based authorization
    next();
  };
};

export const generateTokens = (userId: string, email: string) => {
  const payload = { userId, email };

  // Use type assertion to bypass strict typing issues
  const accessToken = jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN,
  } as any);

  const refreshToken = jwt.sign(payload, config.JWT_REFRESH_SECRET, {
    expiresIn: config.JWT_REFRESH_EXPIRES_IN,
  } as any);

  return { accessToken, refreshToken };
};

export const verifyRefreshToken = (token: string): JWTPayload => {
  return jwt.verify(token, config.JWT_REFRESH_SECRET) as JWTPayload;
};
