import axios from 'axios';
import NodeCache from 'node-cache';
import { config } from '../config/environment';
import { Movie, TVSeries, Genre, SearchFilters } from '../shared/types';
import { omdbService } from './omdbService';

const cache = new NodeCache({ stdTTL: 3600 }); // 1 hour cache

const tmdbApi = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000,
});

// Add request interceptor to add API key
tmdbApi.interceptors.request.use((reqConfig) => {
  reqConfig.params = reqConfig.params || {};
  reqConfig.params.api_key = config.TMDB_API_KEY;
  return reqConfig;
});

export class TMDBService {
  // Generic method to make TMDB API calls with caching
  private async makeRequest<T>(endpoint: string, params: any = {}): Promise<T> {
    const cacheKey = `tmdb_${endpoint}_${JSON.stringify(params)}`;
    const cached = cache.get<T>(cacheKey);

    if (cached) {
      return cached;
    }

    try {
      const response = await tmdbApi.get(endpoint, { params });
      cache.set(cacheKey, response.data);
      return response.data;
    } catch (error: any) {
      console.error(`TMDB API Error for ${endpoint}:`, error.response?.data || error.message);
      if (error.response?.status === 401) {
        throw new Error('Invalid TMDB API key');
      } else if (error.response?.status === 404) {
        throw new Error('Content not found');
      } else if (error.response?.status === 429) {
        throw new Error('TMDB API rate limit exceeded');
      }
      throw new Error(`Failed to fetch data from TMDB: ${endpoint}`);
    }
  }

  // Get movie details
  async getMovieDetails(movieId: number): Promise<Movie> {
    const [movie, credits, videos, images, recommendations, similar] = await Promise.all([
      this.makeRequest(`/movie/${movieId}`, { append_to_response: 'external_ids' }),
      this.makeRequest(`/movie/${movieId}/credits`),
      this.makeRequest(`/movie/${movieId}/videos`),
      this.makeRequest(`/movie/${movieId}/images`),
      this.makeRequest(`/movie/${movieId}/recommendations`),
      this.makeRequest(`/movie/${movieId}/similar`),
    ]);

    return await this.transformMovieData(movie, credits, videos, images, (recommendations as any)?.results, (similar as any)?.results);
  }

  // Get TV series details
  async getTVDetails(tvId: number): Promise<TVSeries> {
    const [tv, credits, videos, images, recommendations, similar] = await Promise.all([
      this.makeRequest(`/tv/${tvId}`, { append_to_response: 'external_ids' }),
      this.makeRequest(`/tv/${tvId}/credits`),
      this.makeRequest(`/tv/${tvId}/videos`),
      this.makeRequest(`/tv/${tvId}/images`),
      this.makeRequest(`/tv/${tvId}/recommendations`),
      this.makeRequest(`/tv/${tvId}/similar`),
    ]);

    return await this.transformTVData(tv, credits, videos, images, (recommendations as any)?.results, (similar as any)?.results);
  }

  // Search movies
  async searchMovies(filters: SearchFilters) {
    const params: any = {
      page: filters.page || 1,
    };

    if (filters.query) {
      params.query = filters.query;
      const response = await this.makeRequest('/search/movie', params);
      return {
        results: (response as any).results.map((movie: any) => this.transformBasicMovieData(movie)),
        totalPages: (response as any).total_pages,
        totalResults: (response as any).total_results,
      };
    } else {
      // Discover movies with filters
      if (filters.genres?.length) params.with_genres = filters.genres.join(',');
      if (filters.year) params.year = filters.year;
      if (filters.minRating) params['vote_average.gte'] = filters.minRating;
      if (filters.maxRating) params['vote_average.lte'] = filters.maxRating;
      if (filters.language) params.with_original_language = filters.language;

      const sortMap = {
        popularity: 'popularity.desc',
        rating: 'vote_average.desc',
        release_date: 'release_date.desc',
        title: 'title.asc',
      };

      if (filters.sortBy) {
        params.sort_by = sortMap[filters.sortBy] || 'popularity.desc';
        if (filters.sortOrder === 'asc') {
          params.sort_by = params.sort_by.replace('.desc', '.asc');
        }
      }

      const response = await this.makeRequest('/discover/movie', params);
      return {
        results: (response as any).results.map((movie: any) => this.transformBasicMovieData(movie)),
        totalPages: (response as any).total_pages,
        totalResults: (response as any).total_results,
      };
    }
  }

  // Search TV series
  async searchTV(filters: SearchFilters) {
    const params: any = {
      page: filters.page || 1,
    };

    if (filters.query) {
      params.query = filters.query;
      const response = await this.makeRequest('/search/tv', params);
      return {
        results: (response as any).results.map((tv: any) => this.transformBasicTVData(tv)),
        totalPages: (response as any).total_pages,
        totalResults: (response as any).total_results,
      };
    } else {
      // Discover TV with filters
      if (filters.genres?.length) params.with_genres = filters.genres.join(',');
      if (filters.year) params.first_air_date_year = filters.year;
      if (filters.minRating) params['vote_average.gte'] = filters.minRating;
      if (filters.maxRating) params['vote_average.lte'] = filters.maxRating;
      if (filters.language) params.with_original_language = filters.language;

      const sortMap = {
        popularity: 'popularity.desc',
        rating: 'vote_average.desc',
        release_date: 'first_air_date.desc',
        title: 'name.asc',
      };

      if (filters.sortBy) {
        params.sort_by = sortMap[filters.sortBy] || 'popularity.desc';
        if (filters.sortOrder === 'asc') {
          params.sort_by = params.sort_by.replace('.desc', '.asc');
        }
      }

      const response = await this.makeRequest('/discover/tv', params);
      return {
        results: (response as any).results.map((tv: any) => this.transformBasicTVData(tv)),
        totalPages: (response as any).total_pages,
        totalResults: (response as any).total_results,
      };
    }
  }

  // Get trending content
  async getTrending(mediaType: 'movie' | 'tv' | 'all', timeWindow: 'day' | 'week' = 'week') {
    const response = await this.makeRequest(`/trending/${mediaType}/${timeWindow}`);
    return (response as any).results.map((item: any) => {
      if (item.media_type === 'movie' || mediaType === 'movie') {
        return this.transformBasicMovieData(item);
      } else {
        return this.transformBasicTVData(item);
      }
    });
  }

  // Get genres
  async getGenres(type: 'movie' | 'tv'): Promise<Genre[]> {
    const response = await this.makeRequest(`/genre/${type}/list`);
    return (response as any).genres;
  }

  // Transform movie data
  private async transformMovieData(movie: any, credits: any, videos: any, images: any, recommendations: any[], similar: any[]): Promise<Movie> {
    // Get additional ratings from OMDB if IMDB ID is available
    let additionalRatings = {};
    if (movie.external_ids?.imdb_id) {
      const omdbData = await omdbService.getAdditionalRatings(movie.external_ids.imdb_id);
      if ((omdbData as any)?.ratings) {
        additionalRatings = (omdbData as any).ratings;
      }
    }

    return {
      id: movie.id,
      title: movie.title,
      originalTitle: movie.original_title,
      overview: movie.overview,
      releaseDate: movie.release_date,
      runtime: movie.runtime,
      genres: movie.genres,
      posterPath: movie.poster_path,
      backdropPath: movie.backdrop_path,
      voteAverage: movie.vote_average,
      voteCount: movie.vote_count,
      popularity: movie.popularity,
      adult: movie.adult,
      originalLanguage: movie.original_language,
      productionCountries: movie.production_countries,
      productionCompanies: movie.production_companies,
      budget: movie.budget,
      revenue: movie.revenue,
      status: movie.status,
      tagline: movie.tagline,
      homepage: movie.homepage,
      imdbId: movie.external_ids?.imdb_id,
      ratings: {
        tmdb: movie.vote_average,
        ...additionalRatings,
      },
      streamingAvailability: [], // Will be populated by streaming service
      cast: credits.cast?.slice(0, 20).map((person: any) => ({
        id: person.id,
        name: person.name,
        character: person.character,
        profilePath: person.profile_path,
        order: person.order,
      })) || [],
      crew: credits.crew?.filter((person: any) => ['Director', 'Producer', 'Writer'].includes(person.job))
        .map((person: any) => ({
          id: person.id,
          name: person.name,
          job: person.job,
          department: person.department,
          profilePath: person.profile_path,
        })) || [],
      videos: videos.results?.filter((video: any) => video.site === 'YouTube').slice(0, 10) || [],
      images: {
        backdrops: images.backdrops?.slice(0, 10) || [],
        posters: images.posters?.slice(0, 10) || [],
      },
      recommendations: recommendations?.slice(0, 10).map((movie: any) => this.transformBasicMovieData(movie)) as any || [],
      similar: similar?.slice(0, 10).map((movie: any) => this.transformBasicMovieData(movie)) as any || [],
    };
  }

  // Transform TV data
  private async transformTVData(tv: any, credits: any, videos: any, images: any, recommendations: any[], similar: any[]): Promise<TVSeries> {
    // Get additional ratings from OMDB if IMDB ID is available
    let additionalRatings = {};
    if (tv.external_ids?.imdb_id) {
      const omdbData = await omdbService.getAdditionalRatings(tv.external_ids.imdb_id);
      if ((omdbData as any)?.ratings) {
        additionalRatings = (omdbData as any).ratings;
      }
    }
    return {
      id: tv.id,
      name: tv.name,
      originalName: tv.original_name,
      overview: tv.overview,
      firstAirDate: tv.first_air_date,
      lastAirDate: tv.last_air_date,
      numberOfSeasons: tv.number_of_seasons,
      numberOfEpisodes: tv.number_of_episodes,
      episodeRunTime: tv.episode_run_time,
      genres: tv.genres,
      posterPath: tv.poster_path,
      backdropPath: tv.backdrop_path,
      voteAverage: tv.vote_average,
      voteCount: tv.vote_count,
      popularity: tv.popularity,
      adult: tv.adult,
      originalLanguage: tv.original_language,
      originCountry: tv.origin_country,
      productionCountries: tv.production_countries,
      productionCompanies: tv.production_companies,
      status: tv.status,
      tagline: tv.tagline,
      homepage: tv.homepage,
      imdbId: tv.external_ids?.imdb_id,
      ratings: {
        tmdb: tv.vote_average,
        ...additionalRatings,
      },
      streamingAvailability: [], // Will be populated by streaming service
      cast: credits.cast?.slice(0, 20).map((person: any) => ({
        id: person.id,
        name: person.name,
        character: person.character,
        profilePath: person.profile_path,
        order: person.order,
      })) || [],
      crew: credits.crew?.filter((person: any) => ['Director', 'Producer', 'Writer', 'Creator'].includes(person.job))
        .map((person: any) => ({
          id: person.id,
          name: person.name,
          job: person.job,
          department: person.department,
          profilePath: person.profile_path,
        })) || [],
      videos: videos.results?.filter((video: any) => video.site === 'YouTube').slice(0, 10) || [],
      images: {
        backdrops: images.backdrops?.slice(0, 10) || [],
        posters: images.posters?.slice(0, 10) || [],
      },
      seasons: tv.seasons || [],
      recommendations: recommendations?.slice(0, 10).map((tv: any) => this.transformBasicTVData(tv)) as any || [],
      similar: similar?.slice(0, 10).map((tv: any) => this.transformBasicTVData(tv)) as any || [],
    };
  }

  // Transform basic movie data for lists
  private transformBasicMovieData(movie: any): Partial<Movie> {
    return {
      id: movie.id,
      title: movie.title,
      originalTitle: movie.original_title,
      overview: movie.overview,
      releaseDate: movie.release_date,
      genres: movie.genre_ids?.map((id: number) => ({ id, name: '' })) || [],
      posterPath: movie.poster_path,
      backdropPath: movie.backdrop_path,
      voteAverage: movie.vote_average,
      voteCount: movie.vote_count,
      popularity: movie.popularity,
      adult: movie.adult,
      originalLanguage: movie.original_language,
      ratings: {
        tmdb: movie.vote_average,
      },
      streamingAvailability: [],
      cast: [],
      crew: [],
      videos: [],
      images: { backdrops: [], posters: [] },
      recommendations: [],
      similar: [],
    };
  }

  // Transform basic TV data for lists
  private transformBasicTVData(tv: any): Partial<TVSeries> {
    return {
      id: tv.id,
      name: tv.name,
      originalName: tv.original_name,
      overview: tv.overview,
      firstAirDate: tv.first_air_date,
      genres: tv.genre_ids?.map((id: number) => ({ id, name: '' })) || [],
      posterPath: tv.poster_path,
      backdropPath: tv.backdrop_path,
      voteAverage: tv.vote_average,
      voteCount: tv.vote_count,
      popularity: tv.popularity,
      adult: tv.adult,
      originalLanguage: tv.original_language,
      originCountry: tv.origin_country,
      ratings: {
        tmdb: tv.vote_average,
      },
      streamingAvailability: [],
      cast: [],
      crew: [],
      videos: [],
      images: { backdrops: [], posters: [] },
      seasons: [],
      recommendations: [],
      similar: [],
    };
  }
}

export const tmdbService = new TMDBService();
