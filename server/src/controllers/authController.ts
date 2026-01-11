import { Request, Response } from 'express';
import { User, UserDocument } from '../models/User';
import { Watchlist } from '../models/Watchlist';
import { generateTokens, verifyRefreshToken, AuthenticatedRequest } from '../middleware/auth';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { LoginCredentials, RegisterData, AuthResponse, User as IUser } from '../shared/types';
import { recommendationService } from '../services/recommendationService';

// Helper function to convert UserDocument to User type
const convertUserToResponse = (userDoc: UserDocument): IUser => {
  const userObj = userDoc.toJSON();
  return {
    ...userObj,
    _id: userDoc._id.toString(),
  } as IUser;
};

// Register new user
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { username, email, password, firstName, lastName }: RegisterData = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({
    $or: [{ email }, { username }]
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw createError('User with this email already exists', 409);
    }
    if (existingUser.username === username) {
      throw createError('Username is already taken', 409);
    }
  }

  // Create new user
  const user = new User({
    username,
    email,
    password,
    firstName,
    lastName,
    preferences: {
      favoriteGenres: [],
      preferredLanguages: ['en'],
      adultContent: false,
      notifications: {
        email: true,
        push: true,
        newReleases: true,
        recommendations: true,
      },
    },
    watchlist: [],
    watchHistory: [],
  });

  await user.save();

  // Create watchlist for user
  await Watchlist.createForUser(user._id.toString());

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.email);

  // Save refresh token
  user.refreshTokens.push(refreshToken);
  await user.save();

  // Generate initial recommendations (async)
  setTimeout(() => {
    recommendationService.generateRecommendations(user._id.toString()).catch(console.error);
  }, 2000);

  const response: AuthResponse = {
    user: convertUserToResponse(user),
    token: accessToken,
    refreshToken,
  };

  // Set secure cookie
  res.cookie('token', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.status(201).json({
    success: true,
    data: response,
    message: 'User registered successfully',
  });
});

// Login user
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password }: LoginCredentials = req.body;

  // Find user and include password for comparison
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw createError('Invalid email or password', 401);
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw createError('Invalid email or password', 401);
  }

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.email);

  // Save refresh token
  user.refreshTokens.push(refreshToken);
  await user.save();

  const response: AuthResponse = {
    user: convertUserToResponse(user),
    token: accessToken,
    refreshToken,
  };

  // Set secure cookie
  res.cookie('token', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.json({
    success: true,
    data: response,
    message: 'Login successful',
  });
});

// Logout user
export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { refreshToken } = req.body;

  if (req.user && refreshToken) {
    // Remove refresh token from user
    req.user.refreshTokens = req.user.refreshTokens.filter(token => token !== refreshToken);
    await req.user.save();
  }

  // Clear cookie
  res.clearCookie('token');

  res.json({
    success: true,
    message: 'Logout successful',
  });
});

// Refresh access token
export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw createError('Refresh token is required', 400);
  }

  try {
    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Find user and check if refresh token exists
    const user = await User.findById(decoded.userId);
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      throw createError('Invalid refresh token', 401);
    }

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id.toString(), user.email);

    // Replace old refresh token with new one
    user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
    user.refreshTokens.push(newRefreshToken);
    await user.save();

    const response = {
      token: accessToken,
      refreshToken: newRefreshToken,
    };

    // Set new cookie
    res.cookie('token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
      success: true,
      data: response,
      message: 'Token refreshed successfully',
    });
  } catch (error) {
    throw createError('Invalid refresh token', 401);
  }
});

// Get current user
export const getCurrentUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('User not found', 404);
  }

  res.json({
    success: true,
    data: req.user.toJSON(),
  });
});

// Change password
export const changePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;

  if (!req.user) {
    throw createError('User not found', 404);
  }

  // Get user with password
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw createError('User not found', 404);
  }

  // Verify current password
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    throw createError('Current password is incorrect', 400);
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully',
  });
});

// Forgot password (placeholder for future implementation)
export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    // Don't reveal if email exists
    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
    return;
  }

  // TODO: Implement email sending logic
  // For now, just return success message
  res.json({
    success: true,
    message: 'If an account with that email exists, a password reset link has been sent.',
  });
});

// Reset password (placeholder for future implementation)
export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, newPassword } = req.body;

  // TODO: Implement password reset logic
  res.json({
    success: true,
    message: 'Password reset functionality will be implemented soon.',
  });
});
