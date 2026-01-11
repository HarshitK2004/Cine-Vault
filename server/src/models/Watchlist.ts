import mongoose, { Document, Schema, Model } from 'mongoose';
import { Watchlist as IWatchlist, WatchlistItem } from '../shared/types';

export interface WatchlistDocument extends Omit<IWatchlist, '_id'>, Document {
  addItem(item: Omit<WatchlistItem, 'addedAt'>): Promise<WatchlistDocument>;
  removeItem(contentId: string, contentType: 'movie' | 'tv'): Promise<WatchlistDocument>;
  updateItem(contentId: string, contentType: 'movie' | 'tv', updates: Partial<Pick<WatchlistItem, 'priority' | 'notes'>>): Promise<WatchlistDocument>;
  hasItem(contentId: string, contentType: 'movie' | 'tv'): boolean;
}

export interface WatchlistModel extends Model<WatchlistDocument> {
  findByUserId(userId: string): Promise<WatchlistDocument | null>;
  createForUser(userId: string): Promise<WatchlistDocument>;
}

const WatchlistItemSchema = new Schema<WatchlistItem>({
  contentId: { type: String, required: true },
  contentType: { type: String, enum: ['movie', 'tv'], required: true },
  addedAt: { type: Date, default: Date.now },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high'], 
    default: 'medium' 
  },
  notes: { type: String, maxlength: 500 },
}, { _id: false });

const WatchlistSchema = new Schema<WatchlistDocument>({
  userId: {
    type: String,
    required: true,
    ref: 'User',
  },
  items: [WatchlistItemSchema],
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc: any, ret: any) {
      delete ret.__v;
      return ret;
    },
  },
});

// Indexes
WatchlistSchema.index({ 'items.contentId': 1 });
WatchlistSchema.index({ 'items.contentType': 1 });
WatchlistSchema.index({ 'items.addedAt': -1 });

// Ensure one watchlist per user
WatchlistSchema.index({ userId: 1 }, { unique: true });

// Instance methods
WatchlistSchema.methods.addItem = function(item: Omit<WatchlistItem, 'addedAt'>) {
  // Check if item already exists
  const existingItem = this.items.find(
    (existingItem: WatchlistItem) => 
      existingItem.contentId === item.contentId && 
      existingItem.contentType === item.contentType
  );
  
  if (existingItem) {
    throw new Error('Item already exists in watchlist');
  }
  
  this.items.push({
    ...item,
    addedAt: new Date(),
  });
  
  return this.save();
};

WatchlistSchema.methods.removeItem = function(contentId: string, contentType: 'movie' | 'tv') {
  this.items = this.items.filter(
    (item: WatchlistItem) => 
      !(item.contentId === contentId && item.contentType === contentType)
  );
  
  return this.save();
};

WatchlistSchema.methods.updateItem = function(
  contentId: string, 
  contentType: 'movie' | 'tv', 
  updates: Partial<Pick<WatchlistItem, 'priority' | 'notes'>>
) {
  const item = this.items.find(
    (item: WatchlistItem) => 
      item.contentId === contentId && item.contentType === contentType
  );
  
  if (!item) {
    throw new Error('Item not found in watchlist');
  }
  
  Object.assign(item, updates);
  return this.save();
};

WatchlistSchema.methods.hasItem = function(contentId: string, contentType: 'movie' | 'tv'): boolean {
  return this.items.some(
    (item: WatchlistItem) => 
      item.contentId === contentId && item.contentType === contentType
  );
};

// Static methods
WatchlistSchema.statics.findByUserId = function(userId: string) {
  return this.findOne({ userId });
};

WatchlistSchema.statics.createForUser = function(userId: string) {
  return this.create({ userId, items: [] });
};

export const Watchlist = mongoose.model<WatchlistDocument, WatchlistModel>('Watchlist', WatchlistSchema);
