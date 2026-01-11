import axios from 'axios';
import NodeCache from 'node-cache';
import { config } from '../config/environment';

const cache = new NodeCache({ stdTTL: 3600 }); // 1 hour cache

const omdbApi = axios.create({
  baseURL: 'http://www.omdbapi.com/',
  params: {
    apikey: config.OMDB_API_KEY,
  },
});

export class OMDBService {
  // Get additional ratings from OMDB
  async getAdditionalRatings(imdbId: string) {
    if (!config.OMDB_API_KEY || !imdbId) {
      return null;
    }

    const cacheKey = `omdb_${imdbId}`;
    const cached = cache.get(cacheKey);
    
    if (cached) {
      return cached;
    }

    try {
      const response = await omdbApi.get('/', {
        params: {
          i: imdbId,
          plot: 'short',
        },
      });

      if (response.data.Response === 'False') {
        return null;
      }

      const data = response.data;
      const ratings = {
        imdb: data.imdbRating ? parseFloat(data.imdbRating) : null,
        rottenTomatoes: null,
        metacritic: null,
      };

      // Parse additional ratings
      if (data.Ratings && Array.isArray(data.Ratings)) {
        for (const rating of data.Ratings) {
          if (rating.Source === 'Rotten Tomatoes') {
            const rtScore = rating.Value.replace('%', '');
            ratings.rottenTomatoes = parseFloat(rtScore) / 10; // Convert to 0-10 scale
          } else if (rating.Source === 'Metacritic') {
            const mcScore = rating.Value.split('/')[0];
            ratings.metacritic = parseFloat(mcScore) / 10; // Convert to 0-10 scale
          }
        }
      }

      const result = {
        ratings,
        plot: data.Plot,
        awards: data.Awards,
        boxOffice: data.BoxOffice,
        production: data.Production,
        website: data.Website,
      };

      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.warn(`OMDB API Error for ${imdbId}:`, error);
      return null;
    }
  }

  // Search OMDB for additional movie/series info
  async searchOMDB(title: string, year?: number, type?: 'movie' | 'series') {
    if (!config.OMDB_API_KEY) {
      return null;
    }

    const cacheKey = `omdb_search_${title}_${year}_${type}`;
    const cached = cache.get(cacheKey);
    
    if (cached) {
      return cached;
    }

    try {
      const params: any = {
        t: title,
        plot: 'short',
      };

      if (year) params.y = year;
      if (type) params.type = type;

      const response = await omdbApi.get('/', { params });

      if (response.data.Response === 'False') {
        return null;
      }

      const result = response.data;
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.warn(`OMDB Search Error for ${title}:`, error);
      return null;
    }
  }
}

export const omdbService = new OMDBService();
