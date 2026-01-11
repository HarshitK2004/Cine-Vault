import { User, UserDocument } from '../models/User';
import { Recommendation } from '../models/Recommendation';
import { tmdbService } from './tmdbService';
import { Movie, TVSeries, WatchHistoryItem } from '../shared/types';

export class RecommendationService {
  // Generate recommendations for a user
  async generateRecommendations(userId: string): Promise<void> {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Get user's preferences and history
      const { favoriteGenres, preferredLanguages } = user.preferences;
      const watchHistory = user.watchHistory;

      // Generate movie recommendations
      const movieRecommendations = await this.generateMovieRecommendations(
        userId,
        favoriteGenres,
        preferredLanguages,
        watchHistory
      );

      // Generate TV recommendations
      const tvRecommendations = await this.generateTVRecommendations(
        userId,
        favoriteGenres,
        preferredLanguages,
        watchHistory
      );

      // Save recommendations to database
      await this.saveRecommendations(userId, [...movieRecommendations, ...tvRecommendations]);

      console.log(`Generated ${movieRecommendations.length + tvRecommendations.length} recommendations for user ${userId}`);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      throw error;
    }
  }

  // Generate movie recommendations
  private async generateMovieRecommendations(
    userId: string,
    favoriteGenres: number[],
    preferredLanguages: string[],
    watchHistory: WatchHistoryItem[]
  ) {
    const recommendations: Array<{
      contentId: string;
      contentType: 'movie' | 'tv';
      score: number;
      reasons: string[];
    }> = [];

    // Get trending movies
    const trendingMovies = await tmdbService.getTrending('movie', 'week');

    // Get movies by favorite genres
    let genreBasedMovies: any[] = [];
    if (favoriteGenres.length > 0) {
      const genreMovies = await tmdbService.searchMovies({
        genres: favoriteGenres,
        sortBy: 'popularity',
        sortOrder: 'desc',
        page: 1,
        limit: 20,
      });
      genreBasedMovies = genreMovies.results;
    }

    // Get highly rated movies
    const highRatedMovies = await tmdbService.searchMovies({
      minRating: 7.5,
      sortBy: 'rating',
      sortOrder: 'desc',
      page: 1,
      limit: 20,
    });

    // Combine all movies and calculate scores
    const allMovies = [
      ...trendingMovies,
      ...genreBasedMovies,
      ...highRatedMovies.results,
    ];

    // Remove duplicates and movies already watched
    const watchedMovieIds = new Set(
      watchHistory
        .filter(item => item.contentType === 'movie')
        .map(item => item.contentId)
    );

    const uniqueMovies = allMovies.filter((movie, index, self) => 
      self.findIndex(m => m.id === movie.id) === index &&
      !watchedMovieIds.has(movie.id.toString())
    );

    // Calculate recommendation scores
    for (const movie of uniqueMovies.slice(0, 50)) {
      const score = this.calculateMovieScore(movie, favoriteGenres, preferredLanguages, watchHistory);
      const reasons = this.generateMovieReasons(movie, favoriteGenres, preferredLanguages);

      if (score > 0.3) { // Only recommend movies with decent scores
        recommendations.push({
          contentId: movie.id.toString(),
          contentType: 'movie',
          score,
          reasons,
        });
      }
    }

    return recommendations.sort((a, b) => b.score - a.score).slice(0, 20);
  }

  // Generate TV recommendations
  private async generateTVRecommendations(
    userId: string,
    favoriteGenres: number[],
    preferredLanguages: string[],
    watchHistory: WatchHistoryItem[]
  ) {
    const recommendations: Array<{
      contentId: string;
      contentType: 'movie' | 'tv';
      score: number;
      reasons: string[];
    }> = [];

    // Get trending TV shows
    const trendingTV = await tmdbService.getTrending('tv', 'week');

    // Get TV shows by favorite genres
    let genreBasedTV: any[] = [];
    if (favoriteGenres.length > 0) {
      const genreTV = await tmdbService.searchTV({
        genres: favoriteGenres,
        sortBy: 'popularity',
        sortOrder: 'desc',
        page: 1,
        limit: 20,
      });
      genreBasedTV = genreTV.results;
    }

    // Get highly rated TV shows
    const highRatedTV = await tmdbService.searchTV({
      minRating: 7.5,
      sortBy: 'rating',
      sortOrder: 'desc',
      page: 1,
      limit: 20,
    });

    // Combine all TV shows and calculate scores
    const allTV = [
      ...trendingTV,
      ...genreBasedTV,
      ...highRatedTV.results,
    ];

    // Remove duplicates and shows already watched
    const watchedTVIds = new Set(
      watchHistory
        .filter(item => item.contentType === 'tv')
        .map(item => item.contentId)
    );

    const uniqueTV = allTV.filter((tv, index, self) => 
      self.findIndex(t => t.id === tv.id) === index &&
      !watchedTVIds.has(tv.id.toString())
    );

    // Calculate recommendation scores
    for (const tv of uniqueTV.slice(0, 50)) {
      const score = this.calculateTVScore(tv, favoriteGenres, preferredLanguages, watchHistory);
      const reasons = this.generateTVReasons(tv, favoriteGenres, preferredLanguages);

      if (score > 0.3) { // Only recommend shows with decent scores
        recommendations.push({
          contentId: tv.id.toString(),
          contentType: 'tv',
          score,
          reasons,
        });
      }
    }

    return recommendations.sort((a, b) => b.score - a.score).slice(0, 20);
  }

  // Calculate movie recommendation score
  private calculateMovieScore(
    movie: any,
    favoriteGenres: number[],
    preferredLanguages: string[],
    watchHistory: WatchHistoryItem[]
  ): number {
    let score = 0;

    // Base score from TMDB rating (0-1)
    score += (movie.voteAverage || movie.vote_average || 0) / 10 * 0.3;

    // Popularity boost (0-0.2)
    score += Math.min((movie.popularity || 0) / 1000, 0.2);

    // Genre matching (0-0.4)
    if (favoriteGenres.length > 0 && movie.genres) {
      const movieGenreIds = movie.genres.map((g: any) => g.id || g);
      const genreMatches = movieGenreIds.filter((id: number) => favoriteGenres.includes(id)).length;
      score += (genreMatches / favoriteGenres.length) * 0.4;
    }

    // Language preference (0-0.1)
    if (preferredLanguages.includes(movie.originalLanguage || movie.original_language)) {
      score += 0.1;
    }

    // Recent release boost (0-0.1)
    const releaseYear = new Date(movie.releaseDate || movie.release_date || '').getFullYear();
    const currentYear = new Date().getFullYear();
    if (releaseYear >= currentYear - 2) {
      score += 0.1;
    }

    return Math.min(score, 1);
  }

  // Calculate TV recommendation score
  private calculateTVScore(
    tv: any,
    favoriteGenres: number[],
    preferredLanguages: string[],
    watchHistory: WatchHistoryItem[]
  ): number {
    let score = 0;

    // Base score from TMDB rating (0-1)
    score += (tv.voteAverage || tv.vote_average || 0) / 10 * 0.3;

    // Popularity boost (0-0.2)
    score += Math.min((tv.popularity || 0) / 1000, 0.2);

    // Genre matching (0-0.4)
    if (favoriteGenres.length > 0 && tv.genres) {
      const tvGenreIds = tv.genres.map((g: any) => g.id || g);
      const genreMatches = tvGenreIds.filter((id: number) => favoriteGenres.includes(id)).length;
      score += (genreMatches / favoriteGenres.length) * 0.4;
    }

    // Language preference (0-0.1)
    if (preferredLanguages.includes(tv.originalLanguage || tv.original_language)) {
      score += 0.1;
    }

    // Recent release boost (0-0.1)
    const firstAirYear = new Date(tv.firstAirDate || tv.first_air_date || '').getFullYear();
    const currentYear = new Date().getFullYear();
    if (firstAirYear >= currentYear - 2) {
      score += 0.1;
    }

    return Math.min(score, 1);
  }

  // Generate reasons for movie recommendations
  private generateMovieReasons(movie: any, favoriteGenres: number[], preferredLanguages: string[]): string[] {
    const reasons: string[] = [];

    // High rating
    const rating = movie.voteAverage || movie.vote_average || 0;
    if (rating >= 8) {
      reasons.push('Highly rated by critics and audiences');
    } else if (rating >= 7) {
      reasons.push('Well-received by audiences');
    }

    // Genre matching
    if (favoriteGenres.length > 0 && movie.genres) {
      const movieGenreIds = movie.genres.map((g: any) => g.id || g);
      const matchingGenres = movieGenreIds.filter((id: number) => favoriteGenres.includes(id));
      if (matchingGenres.length > 0) {
        reasons.push('Matches your favorite genres');
      }
    }

    // Popularity
    if ((movie.popularity || 0) > 500) {
      reasons.push('Currently trending');
    }

    // Recent release
    const releaseYear = new Date(movie.releaseDate || movie.release_date || '').getFullYear();
    const currentYear = new Date().getFullYear();
    if (releaseYear === currentYear) {
      reasons.push('New release');
    } else if (releaseYear >= currentYear - 1) {
      reasons.push('Recent release');
    }

    return reasons.length > 0 ? reasons : ['Recommended for you'];
  }

  // Generate reasons for TV recommendations
  private generateTVReasons(tv: any, favoriteGenres: number[], preferredLanguages: string[]): string[] {
    const reasons: string[] = [];

    // High rating
    const rating = tv.voteAverage || tv.vote_average || 0;
    if (rating >= 8) {
      reasons.push('Highly rated series');
    } else if (rating >= 7) {
      reasons.push('Well-received series');
    }

    // Genre matching
    if (favoriteGenres.length > 0 && tv.genres) {
      const tvGenreIds = tv.genres.map((g: any) => g.id || g);
      const matchingGenres = tvGenreIds.filter((id: number) => favoriteGenres.includes(id));
      if (matchingGenres.length > 0) {
        reasons.push('Matches your favorite genres');
      }
    }

    // Popularity
    if ((tv.popularity || 0) > 500) {
      reasons.push('Currently trending');
    }

    // Recent release
    const firstAirYear = new Date(tv.firstAirDate || tv.first_air_date || '').getFullYear();
    const currentYear = new Date().getFullYear();
    if (firstAirYear === currentYear) {
      reasons.push('New series');
    } else if (firstAirYear >= currentYear - 1) {
      reasons.push('Recent series');
    }

    return reasons.length > 0 ? reasons : ['Recommended for you'];
  }

  // Save recommendations to database
  private async saveRecommendations(userId: string, recommendations: Array<{
    contentId: string;
    contentType: 'movie' | 'tv';
    score: number;
    reasons: string[];
  }>) {
    // Remove old recommendations
    await Recommendation.removeOldRecommendations(userId, 7); // Remove recommendations older than 7 days

    // Save new recommendations
    for (const rec of recommendations) {
      await Recommendation.createOrUpdate(
        userId,
        rec.contentId,
        rec.contentType,
        rec.score,
        rec.reasons
      );
    }
  }

  // Get user recommendations
  async getUserRecommendations(userId: string, contentType?: 'movie' | 'tv', limit = 20) {
    if (contentType) {
      return await Recommendation.findByUserIdAndType(userId, contentType, limit);
    }
    return await Recommendation.findByUserId(userId, limit);
  }

  // Update user activity and trigger recommendation refresh
  async updateUserActivity(userId: string, contentId: string, contentType: 'movie' | 'tv', rating?: number) {
    try {
      // Add to watch history
      const user = await User.findById(userId);
      if (user) {
        user.watchHistory.push({
          contentId,
          contentType,
          watchedAt: new Date(),
          rating,
        });
        await user.save();

        // Trigger recommendation refresh (could be done asynchronously)
        setTimeout(() => {
          this.generateRecommendations(userId).catch(console.error);
        }, 1000);
      }
    } catch (error) {
      console.error('Error updating user activity:', error);
    }
  }
}

export const recommendationService = new RecommendationService();
