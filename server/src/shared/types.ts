// Shared types between frontend and backend

export interface User {
  _id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  preferences: UserPreferences;
  watchlist: string[]; // Array of movie/series IDs
  watchHistory: WatchHistoryItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreferences {
  favoriteGenres: number[];
  preferredLanguages: string[];
  adultContent: boolean;
  notifications: NotificationSettings;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  newReleases: boolean;
  recommendations: boolean;
}

export interface WatchHistoryItem {
  contentId: string;
  contentType: 'movie' | 'tv';
  watchedAt: Date;
  rating?: number;
}

export interface Movie {
  id: number;
  title: string;
  originalTitle: string;
  overview: string;
  releaseDate: string;
  runtime?: number;
  genres: Genre[];
  posterPath?: string;
  backdropPath?: string;
  voteAverage: number;
  voteCount: number;
  popularity: number;
  adult: boolean;
  originalLanguage: string;
  productionCountries: ProductionCountry[];
  productionCompanies: ProductionCompany[];
  budget?: number;
  revenue?: number;
  status: string;
  tagline?: string;
  homepage?: string;
  imdbId?: string;
  ratings: ExternalRatings;
  streamingAvailability: StreamingProvider[];
  cast: CastMember[];
  crew: CrewMember[];
  videos: Video[];
  images: ImageCollection;
  recommendations: Movie[];
  similar: Movie[];
}

export interface TVSeries {
  id: number;
  name: string;
  originalName: string;
  overview: string;
  firstAirDate: string;
  lastAirDate?: string;
  numberOfSeasons: number;
  numberOfEpisodes: number;
  episodeRunTime: number[];
  genres: Genre[];
  posterPath?: string;
  backdropPath?: string;
  voteAverage: number;
  voteCount: number;
  popularity: number;
  adult: boolean;
  originalLanguage: string;
  originCountry: string[];
  productionCountries: ProductionCountry[];
  productionCompanies: ProductionCompany[];
  status: string;
  tagline?: string;
  homepage?: string;
  imdbId?: string;
  ratings: ExternalRatings;
  streamingAvailability: StreamingProvider[];
  cast: CastMember[];
  crew: CrewMember[];
  videos: Video[];
  images: ImageCollection;
  seasons: Season[];
  recommendations: TVSeries[];
  similar: TVSeries[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface ProductionCompany {
  id: number;
  name: string;
  logoPath?: string;
  originCountry: string;
}

export interface ExternalRatings {
  tmdb: number;
  imdb?: number;
  rottenTomatoes?: number;
  metacritic?: number;
}

export interface StreamingProvider {
  providerId: number;
  providerName: string;
  logoPath: string;
  displayPriority: number;
  type: 'flatrate' | 'rent' | 'buy';
  link?: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath?: string;
  order: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profilePath?: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  publishedAt: string;
}

export interface ImageCollection {
  backdrops: Image[];
  posters: Image[];
}

export interface Image {
  aspectRatio: number;
  height: number;
  width: number;
  filePath: string;
  voteAverage: number;
  voteCount: number;
}

export interface Season {
  id: number;
  name: string;
  overview: string;
  airDate?: string;
  episodeCount: number;
  posterPath?: string;
  seasonNumber: number;
}

export interface Watchlist {
  _id: string;
  userId: string;
  items: WatchlistItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface WatchlistItem {
  contentId: string;
  contentType: 'movie' | 'tv';
  addedAt: Date;
  priority?: 'low' | 'medium' | 'high';
  notes?: string;
}

export interface Recommendation {
  _id: string;
  userId: string;
  contentId: string;
  contentType: 'movie' | 'tv';
  score: number;
  reasons: string[];
  createdAt: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    totalPages: number;
    totalResults: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// Search and Filter types
export interface SearchFilters {
  query?: string;
  genres?: number[];
  year?: number;
  minRating?: number;
  maxRating?: number;
  language?: string;
  sortBy?: 'popularity' | 'rating' | 'release_date' | 'title';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface TrendingTimeWindow {
  timeWindow: 'day' | 'week';
}

// Authentication types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// Content types union
export type Content = Movie | TVSeries;
export type ContentType = 'movie' | 'tv';
