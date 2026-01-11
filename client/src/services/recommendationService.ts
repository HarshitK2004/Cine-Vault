import { apiService } from './api';
import { 
  Recommendation, 
  ApiResponse 
} from '@/types';

class RecommendationService {
  async getRecommendations(
    contentType?: 'movie' | 'tv',
    limit = 20,
    populateDetails = false
  ): Promise<Recommendation[]> {
    const params = new URLSearchParams();
    
    if (contentType) params.append('contentType', contentType);
    if (limit) params.append('limit', limit.toString());
    if (populateDetails) params.append('populate', 'true');

    const response = await apiService.get<ApiResponse<Recommendation[]>>(
      `/recommendations?${params.toString()}`
    );

    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch recommendations');
    }

    return response.data;
  }

  async refreshRecommendations(): Promise<void> {
    const response = await apiService.post<ApiResponse<void>>('/recommendations/refresh');
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to refresh recommendations');
    }
  }

  async getTrendingContent(timeWindow: 'day' | 'week' = 'week'): Promise<any[]> {
    const response = await apiService.get<ApiResponse<any[]>>(
      `/recommendations/trending?timeWindow=${timeWindow}`
    );

    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch trending content');
    }

    return response.data;
  }

  async getHomepageContent(): Promise<{
    trending: {
      all: any[];
      movies: any[];
      tv: any[];
    };
    personalized: any[];
    isAuthenticated: boolean;
  }> {
    const response = await apiService.get<ApiResponse<{
      trending: {
        all: any[];
        movies: any[];
        tv: any[];
      };
      personalized: any[];
      isAuthenticated: boolean;
    }>>('/recommendations/homepage');

    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch homepage content');
    }

    return response.data;
  }

  async getSimilarContent(
    contentType: 'movie' | 'tv',
    contentId: number,
    limit = 10
  ): Promise<any[]> {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());

    const response = await apiService.get<ApiResponse<any[]>>(
      `/recommendations/similar/${contentType}/${contentId}?${params.toString()}`
    );

    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch similar content');
    }

    return response.data;
  }

  async provideFeedback(
    contentId: string,
    contentType: 'movie' | 'tv',
    feedback: 'like' | 'dislike' | 'not_interested'
  ): Promise<void> {
    const response = await apiService.post<ApiResponse<void>>('/recommendations/feedback', {
      contentId,
      contentType,
      feedback,
    });

    if (!response.success) {
      throw new Error(response.error || 'Failed to provide feedback');
    }
  }
}

export const recommendationService = new RecommendationService();
export default recommendationService;
