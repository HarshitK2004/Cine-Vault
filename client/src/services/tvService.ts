import { apiService } from './api';
import { 
  TVSeries, 
  Genre, 
  SearchFilters, 
  ApiResponse, 
  PaginatedApiResponse 
} from '@/types';

class TVService {
  async getTVDetails(id: number): Promise<TVSeries> {
    const response = await apiService.get<ApiResponse<TVSeries>>(`/tv/${id}`);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch TV series details');
    }
    return response.data;
  }

  async searchTV(filters: SearchFilters): Promise<PaginatedApiResponse<Partial<TVSeries>>> {
    const params = new URLSearchParams();
    
    if (filters.query) params.append('query', filters.query);
    if (filters.genres?.length) params.append('genres', filters.genres.join(','));
    if (filters.year) params.append('year', filters.year.toString());
    if (filters.minRating) params.append('minRating', filters.minRating.toString());
    if (filters.maxRating) params.append('maxRating', filters.maxRating.toString());
    if (filters.language) params.append('language', filters.language);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const response = await apiService.get<PaginatedApiResponse<Partial<TVSeries>>>(
      `/tv/search?${params.toString()}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to search TV series');
    }
    return response;
  }

  async getTrendingTV(timeWindow: 'day' | 'week' = 'week'): Promise<Partial<TVSeries>[]> {
    const response = await apiService.get<ApiResponse<Partial<TVSeries>[]>>(
      `/tv/trending?timeWindow=${timeWindow}`
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch trending TV series');
    }
    return response.data;
  }

  async getPopularTV(page = 1): Promise<PaginatedApiResponse<Partial<TVSeries>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<TVSeries>>>(
      `/tv/popular?page=${page}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch popular TV series');
    }
    return response;
  }

  async getTopRatedTV(page = 1): Promise<PaginatedApiResponse<Partial<TVSeries>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<TVSeries>>>(
      `/tv/top-rated?page=${page}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch top rated TV series');
    }
    return response;
  }

  async getAiringTodayTV(page = 1): Promise<PaginatedApiResponse<Partial<TVSeries>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<TVSeries>>>(
      `/tv/airing-today?page=${page}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch airing today TV series');
    }
    return response;
  }

  async getOnTheAirTV(page = 1): Promise<PaginatedApiResponse<Partial<TVSeries>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<TVSeries>>>(
      `/tv/on-the-air?page=${page}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch on the air TV series');
    }
    return response;
  }

  async getTVByGenre(
    genreId: number, 
    page = 1, 
    sortBy: 'popularity' | 'rating' | 'release_date' = 'popularity',
    sortOrder: 'asc' | 'desc' = 'desc'
  ): Promise<PaginatedApiResponse<Partial<TVSeries>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<TVSeries>>>(
      `/tv/genre/${genreId}?page=${page}&sortBy=${sortBy}&sortOrder=${sortOrder}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch TV series by genre');
    }
    return response;
  }

  async getTVGenres(): Promise<Genre[]> {
    const response = await apiService.get<ApiResponse<Genre[]>>('/tv/genres');
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch TV genres');
    }
    return response.data;
  }

  async markAsWatched(id: number, rating?: number): Promise<void> {
    const response = await apiService.post<ApiResponse<void>>(`/tv/${id}/watch`, { rating });
    if (!response.success) {
      throw new Error(response.error || 'Failed to mark TV series as watched');
    }
  }

  async rateTV(id: number, rating: number): Promise<void> {
    const response = await apiService.post<ApiResponse<void>>(`/tv/${id}/rate`, { rating });
    if (!response.success) {
      throw new Error(response.error || 'Failed to rate TV series');
    }
  }
}

export const tvService = new TVService();
export default tvService;
