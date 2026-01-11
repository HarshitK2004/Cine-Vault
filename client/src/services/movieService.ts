import { apiService } from './api';
import { 
  Movie, 
  Genre, 
  SearchFilters, 
  ApiResponse, 
  PaginatedApiResponse 
} from '@/types';

class MovieService {
  async getMovieDetails(id: number): Promise<Movie> {
    const response = await apiService.get<ApiResponse<Movie>>(`/movies/${id}`);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch movie details');
    }
    return response.data;
  }

  async searchMovies(filters: SearchFilters): Promise<PaginatedApiResponse<Partial<Movie>>> {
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

    const response = await apiService.get<PaginatedApiResponse<Partial<Movie>>>(
      `/movies/search?${params.toString()}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to search movies');
    }
    return response;
  }

  async getTrendingMovies(timeWindow: 'day' | 'week' = 'week'): Promise<Partial<Movie>[]> {
    const response = await apiService.get<ApiResponse<Partial<Movie>[]>>(
      `/movies/trending?timeWindow=${timeWindow}`
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch trending movies');
    }
    return response.data;
  }

  async getPopularMovies(page = 1): Promise<PaginatedApiResponse<Partial<Movie>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<Movie>>>(
      `/movies/popular?page=${page}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch popular movies');
    }
    return response;
  }

  async getTopRatedMovies(page = 1): Promise<PaginatedApiResponse<Partial<Movie>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<Movie>>>(
      `/movies/top-rated?page=${page}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch top rated movies');
    }
    return response;
  }

  async getUpcomingMovies(page = 1): Promise<PaginatedApiResponse<Partial<Movie>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<Movie>>>(
      `/movies/upcoming?page=${page}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch upcoming movies');
    }
    return response;
  }

  async getNowPlayingMovies(page = 1): Promise<PaginatedApiResponse<Partial<Movie>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<Movie>>>(
      `/movies/now-playing?page=${page}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch now playing movies');
    }
    return response;
  }

  async getMoviesByGenre(
    genreId: number, 
    page = 1, 
    sortBy: 'popularity' | 'rating' | 'release_date' = 'popularity',
    sortOrder: 'asc' | 'desc' = 'desc'
  ): Promise<PaginatedApiResponse<Partial<Movie>>> {
    const response = await apiService.get<PaginatedApiResponse<Partial<Movie>>>(
      `/movies/genre/${genreId}?page=${page}&sortBy=${sortBy}&sortOrder=${sortOrder}`
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch movies by genre');
    }
    return response;
  }

  async getMovieGenres(): Promise<Genre[]> {
    const response = await apiService.get<ApiResponse<Genre[]>>('/movies/genres');
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to fetch movie genres');
    }
    return response.data;
  }

  async markAsWatched(id: number, rating?: number): Promise<void> {
    const response = await apiService.post<ApiResponse<void>>(`/movies/${id}/watch`, { rating });
    if (!response.success) {
      throw new Error(response.error || 'Failed to mark movie as watched');
    }
  }

  async rateMovie(id: number, rating: number): Promise<void> {
    const response = await apiService.post<ApiResponse<void>>(`/movies/${id}/rate`, { rating });
    if (!response.success) {
      throw new Error(response.error || 'Failed to rate movie');
    }
  }
}

export const movieService = new MovieService();
export default movieService;
