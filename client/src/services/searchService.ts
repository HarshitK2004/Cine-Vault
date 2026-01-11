import { apiService } from './api';
import {
  Movie,
  TVSeries,
  Genre,
  SearchFilters,
  ApiResponse,
  SearchSuggestion
} from '@/types';

class SearchService {
  async universalSearch(query: string, page = 1): Promise<{
    results: (Partial<Movie> | Partial<TVSeries>)[];
    movies: Partial<Movie>[];
    tv: Partial<TVSeries>[];
    pagination: {
      page: number;
      totalResults: number;
      movieResults: number;
      tvResults: number;
    };
  }> {
    const params = new URLSearchParams({
      query,
      page: page.toString(),
    });

    const response = await apiService.get<ApiResponse<{
      results: (Partial<Movie> | Partial<TVSeries>)[];
      movies: Partial<Movie>[];
      tv: Partial<TVSeries>[];
    }> & {
      pagination: {
        page: number;
        totalResults: number;
        movieResults: number;
        tvResults: number;
      };
    }>(`/search?${params.toString()}`);

    if (!response.success || !response.data) {
      throw new Error(response.error || 'Search failed');
    }

    return {
      results: response.data.results,
      movies: response.data.movies,
      tv: response.data.tv,
      pagination: response.pagination,
    };
  }

  async advancedSearch(filters: SearchFilters & { contentType?: 'all' | 'movie' | 'tv' }): Promise<{
    results?: (Partial<Movie> | Partial<TVSeries>)[];
    movies?: Partial<Movie>[];
    tv?: Partial<TVSeries>[];
    pagination?: {
      page: number;
      totalPages: number;
      totalResults: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
      movieResults?: number;
      tvResults?: number;
    };
  }> {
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
    if (filters.contentType) params.append('contentType', filters.contentType);

    const response = await apiService.get<any>(`/search/advanced?${params.toString()}`);

    if (!response.success) {
      throw new Error(response.error || 'Advanced search failed');
    }

    return response;
  }

  async getSearchSuggestions(query: string, limit = 5): Promise<SearchSuggestion[]> {
    if (!query || query.length < 2) {
      return [];
    }

    const params = new URLSearchParams({
      query,
      limit: limit.toString(),
    });

    const response = await apiService.get<ApiResponse<SearchSuggestion[]>>(
      `/search/suggestions?${params.toString()}`
    );

    if (!response.success || !response.data) {
      return [];
    }

    return response.data;
  }

  async getPopularSearchTerms(): Promise<string[]> {
    const response = await apiService.get<ApiResponse<string[]>>('/search/popular');

    if (!response.success || !response.data) {
      return [];
    }

    return response.data;
  }

  async getAllGenres(): Promise<{
    all: Genre[];
    movie: Genre[];
    tv: Genre[];
  }> {
    const response = await apiService.get<ApiResponse<{
      all: Genre[];
      movie: Genre[];
      tv: Genre[];
    }>>('/search/genres');

    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch genres');
    }

    return response.data;
  }
}

export const searchService = new SearchService();
export default searchService;
