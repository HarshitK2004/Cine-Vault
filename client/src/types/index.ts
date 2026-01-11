// Shared types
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

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

// Frontend-specific types
export interface ApiError {
  message: string;
  statusCode?: number;
  errors?: string[];
}

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

export interface PaginationState {
  page: number;
  totalPages: number;
  totalResults: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface SearchState {
  query: string;
  filters: {
    genres: number[];
    year?: number;
    minRating?: number;
    maxRating?: number;
    language?: string;
    sortBy: 'popularity' | 'rating' | 'release_date' | 'title';
    sortOrder: 'asc' | 'desc';
  };
  contentType: 'all' | 'movie' | 'tv';
}

export interface ThemeState {
  isDark: boolean;
  toggleTheme: () => void;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export interface WatchlistState {
  items: WatchlistItem[];
  isLoading: boolean;
  error: string | null;
  addToWatchlist: (contentId: string, contentType: 'movie' | 'tv') => Promise<void>;
  removeFromWatchlist: (contentId: string, contentType: 'movie' | 'tv') => Promise<void>;
  isInWatchlist: (contentId: string, contentType: 'movie' | 'tv') => boolean;
}

export interface ModalState {
  isOpen: boolean;
  content: React.ReactNode | null;
  onClose: () => void;
}

export interface ToastType {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

// Component prop types
export interface MovieCardProps {
  movie: Partial<Movie>;
  size?: 'sm' | 'md' | 'lg';
  showRating?: boolean;
  showYear?: boolean;
  onClick?: () => void;
}

export interface TVCardProps {
  tvSeries: Partial<TVSeries>;
  size?: 'sm' | 'md' | 'lg';
  showRating?: boolean;
  showYear?: boolean;
  onClick?: () => void;
}

export interface ContentGridProps {
  content: (Partial<Movie> | Partial<TVSeries>)[];
  isLoading?: boolean;
  hasNextPage?: boolean;
  onLoadMore?: () => void;
  emptyMessage?: string;
}

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  suggestions?: SearchSuggestion[];
  isLoading?: boolean;
}

export interface SearchSuggestion {
  id: number;
  title: string;
  mediaType: 'movie' | 'tv';
  year?: number;
  posterPath?: string;
}

export interface FilterPanelProps {
  filters: SearchState['filters'];
  onFiltersChange: (filters: SearchState['filters']) => void;
  genres: Genre[];
  isLoading?: boolean;
}

export interface RatingDisplayProps {
  ratings: ExternalRatings;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
}

export interface GenreTagProps {
  genre: Genre;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  isSelected?: boolean;
}

export interface HeroSectionProps {
  content: Partial<Movie> | Partial<TVSeries>;
  onWatchTrailer?: () => void;
  onAddToWatchlist?: () => void;
}

export interface NavigationItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  isActive?: boolean;
  requiresAuth?: boolean;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
}

// Hook return types
export interface UseSearchReturn {
  searchState: SearchState;
  results: (Partial<Movie> | Partial<TVSeries>)[];
  pagination: PaginationState;
  isLoading: boolean;
  error: string | null;
  search: (query: string) => void;
  updateFilters: (filters: Partial<SearchState['filters']>) => void;
  loadMore: () => void;
  reset: () => void;
}

export interface UseWatchlistReturn extends WatchlistState {
  refetch: () => void;
}

export interface UseRecommendationsReturn {
  recommendations: Recommendation[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

// Form types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  firstName?: string;
  lastName?: string;
}

export interface ProfileFormData {
  firstName?: string;
  lastName?: string;
  preferences: {
    favoriteGenres: number[];
    preferredLanguages: string[];
    adultContent: boolean;
    notifications: {
      email: boolean;
      push: boolean;
      newReleases: boolean;
      recommendations: boolean;
    };
  };
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedApiResponse<T> extends ApiResponse<T[]> {
  pagination: PaginationState;
}

// Environment variables
export interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_TMDB_IMAGE_BASE_URL: string;
  readonly VITE_TMDB_POSTER_SIZE: string;
  readonly VITE_TMDB_BACKDROP_SIZE: string;
  readonly VITE_ENABLE_ANALYTICS: string;
  readonly VITE_ENABLE_NOTIFICATIONS: string;
  readonly VITE_ENABLE_DARK_MODE: string;
  readonly VITE_DEBUG_MODE: string;
}

export interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Added types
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

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
