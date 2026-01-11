import mongoose, { Document, Schema, Types, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { User as IUser, UserPreferences, NotificationSettings, WatchHistoryItem } from '../shared/types';

export interface UserDocument extends Omit<IUser, '_id'>, Document {
  _id: Types.ObjectId;
  password: string;
  refreshTokens: string[];
  comparePassword(candidatePassword: string): Promise<boolean>;
  generatePasswordHash(password: string): Promise<string>;
}

export interface UserModel extends Model<UserDocument> {
  findByEmail(email: string): Promise<UserDocument | null>;
  findByUsername(username: string): Promise<UserDocument | null>;
}

const NotificationSettingsSchema = new Schema<NotificationSettings>({
  email: { type: Boolean, default: true },
  push: { type: Boolean, default: true },
  newReleases: { type: Boolean, default: true },
  recommendations: { type: Boolean, default: true },
}, { _id: false });

const UserPreferencesSchema = new Schema<UserPreferences>({
  favoriteGenres: [{ type: Number, default: [] }],
  preferredLanguages: [{ type: String, default: ['en'] }],
  adultContent: { type: Boolean, default: false },
  notifications: { type: NotificationSettingsSchema, default: () => ({}) },
}, { _id: false });

const WatchHistoryItemSchema = new Schema<WatchHistoryItem>({
  contentId: { type: String, required: true },
  contentType: { type: String, enum: ['movie', 'tv'], required: true },
  watchedAt: { type: Date, default: Date.now },
  rating: { type: Number, min: 1, max: 10 },
}, { _id: false });

const UserSchema = new Schema<UserDocument, UserModel>({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
    match: /^[a-zA-Z0-9_]+$/,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
  },
  firstName: {
    type: String,
    trim: true,
    maxlength: 50,
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: 50,
  },
  avatar: {
    type: String,
    default: null,
  },
  preferences: {
    type: UserPreferencesSchema,
    default: () => ({}),
  },
  watchlist: [{
    type: String,
    default: undefined,
  }],
  watchHistory: [WatchHistoryItemSchema],
  refreshTokens: [{
    type: String,
    default: undefined,
  }],
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc: any, ret: any) {
      delete ret.password;
      delete ret.refreshTokens;
      delete ret.__v;
      return ret;
    },
  },
});

// Indexes
UserSchema.index({ 'watchHistory.contentId': 1 });

// Pre-save middleware to hash password
UserSchema.pre<UserDocument>('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    this.password = await this.generatePasswordHash(this.password);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Instance methods
UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.methods.generatePasswordHash = async function(password: string): Promise<string> {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
};

// Static methods
UserSchema.statics.findByEmail = function(email: string) {
  return this.findOne({ email: email.toLowerCase() });
};

UserSchema.statics.findByUsername = function(username: string) {
  return this.findOne({ username });
};

export const User = mongoose.model<UserDocument, UserModel>('User', UserSchema);
