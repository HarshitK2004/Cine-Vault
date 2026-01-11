import mongoose, { Document, Schema, Model } from 'mongoose';
import { Recommendation as IRecommendation } from '../shared/types';

export interface RecommendationDocument extends Omit<IRecommendation, '_id'>, Document {}

export interface RecommendationModel extends Model<RecommendationDocument> {
  removeOldRecommendations(userId: string, days: number): Promise<any>;
  createOrUpdate(userId: string, contentId: string, contentType: 'movie' | 'tv', score: number, reasons: string[]): Promise<RecommendationDocument>;
  findByUserIdAndType(userId: string, contentType: 'movie' | 'tv', limit?: number): Promise<RecommendationDocument[]>;
  findByUserId(userId: string, limit?: number): Promise<RecommendationDocument[]>;
  getTopRecommendations(userId: string, contentType?: 'movie' | 'tv', limit?: number): Promise<RecommendationDocument[]>;
}

const RecommendationSchema = new Schema<RecommendationDocument>({
  userId: {
    type: String,
    required: true,
    ref: 'User',
  },
  contentId: {
    type: String,
    required: true,
  },
  contentType: {
    type: String,
    enum: ['movie', 'tv'],
    required: true,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
  },
  reasons: [{
    type: String,
    required: true,
  }],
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
RecommendationSchema.index({ score: -1 });
RecommendationSchema.index({ createdAt: -1 });

// Compound indexes
RecommendationSchema.index({ userId: 1, score: -1 });
RecommendationSchema.index({ userId: 1, contentType: 1 });
RecommendationSchema.index({ userId: 1, contentId: 1, contentType: 1 }, { unique: true });

// Static methods
RecommendationSchema.statics.findByUserId = function(userId: string, limit = 20) {
  return this.find({ userId })
    .sort({ score: -1, createdAt: -1 })
    .limit(limit);
};

RecommendationSchema.statics.findByUserIdAndType = function(
  userId: string, 
  contentType: 'movie' | 'tv', 
  limit = 20
) {
  return this.find({ userId, contentType })
    .sort({ score: -1, createdAt: -1 })
    .limit(limit);
};

RecommendationSchema.statics.createOrUpdate = async function(
  userId: string,
  contentId: string,
  contentType: 'movie' | 'tv',
  score: number,
  reasons: string[]
) {
  return this.findOneAndUpdate(
    { userId, contentId, contentType },
    { score, reasons, updatedAt: new Date() },
    { upsert: true, new: true }
  );
};

RecommendationSchema.statics.removeOldRecommendations = function(userId: string, daysOld = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  
  return this.deleteMany({
    userId,
    createdAt: { $lt: cutoffDate }
  });
};

RecommendationSchema.statics.getTopRecommendations = function(
  userId: string,
  contentType?: 'movie' | 'tv',
  limit = 10
) {
  const query: any = { userId };
  if (contentType) {
    query.contentType = contentType;
  }

  return this.find(query)
    .sort({ score: -1, createdAt: -1 })
    .limit(limit);
};

// Add missing static methods



RecommendationSchema.statics.findByUserIdAndType = function(userId: string, contentType: 'movie' | 'tv', limit = 10) {
  return this.find({ userId, contentType })
    .sort({ score: -1, createdAt: -1 })
    .limit(limit);
};

RecommendationSchema.statics.findByUserId = function(userId: string, limit = 10) {
  return this.find({ userId })
    .sort({ score: -1, createdAt: -1 })
    .limit(limit);
};

export const Recommendation = mongoose.model<RecommendationDocument, RecommendationModel>('Recommendation', RecommendationSchema);
