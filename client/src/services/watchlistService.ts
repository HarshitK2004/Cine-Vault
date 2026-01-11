import { apiService } from './api';
import { ApiResponse, WatchlistItem } from '@/types';

class WatchlistService {
    async getWatchlist(populate: boolean = false): Promise<WatchlistItem[]> {
        const response = await apiService.get<ApiResponse<any>>(`/watchlist?populate=${populate}`);
        if (!response.success || !response.data) {
            throw new Error(response.error || 'Failed to fetch watchlist');
        }
        // If populated, the items will have contentDetails, but the type definition might need adjustment or we cast it.
        // The server returns the watchlist object which contains items array.
        // Based on controller: res.json({ success: true, data: watchlist }) or data: { ...watchlist.toJSON(), items: detailedItems }
        // So response.data is the Watchlist object, not just the array of items.
        return response.data.items;
    }

    async addToWatchlist(contentId: string, contentType: 'movie' | 'tv'): Promise<WatchlistItem> {
        const response = await apiService.post<ApiResponse<any>>('/watchlist', {
            contentId,
            contentType,
        });
        if (!response.success || !response.data) {
            throw new Error(response.error || 'Failed to add to watchlist');
        }
        // The server returns the updated watchlist object.
        // We need to find the item we just added.
        // Since it's a new item, it should be at the end, but let's be safe and find it by contentId.
        const items = response.data.items;
        const addedItem = items.find((item: WatchlistItem) => item.contentId === contentId && item.contentType === contentType);

        if (!addedItem) {
            // Fallback to the last item if not found (shouldn't happen)
            return items[items.length - 1];
        }
        return addedItem;
    }

    async removeFromWatchlist(contentId: string, contentType: 'movie' | 'tv'): Promise<void> {
        const response = await apiService.delete<ApiResponse<void>>(`/watchlist/${contentType}/${contentId}`);
        if (!response.success) {
            throw new Error(response.error || 'Failed to remove from watchlist');
        }
    }

    async checkInWatchlist(contentId: string, contentType: 'movie' | 'tv'): Promise<boolean> {
        try {
            const response = await apiService.get<ApiResponse<{ isInWatchlist: boolean }>>(
                `/watchlist/${contentType}/${contentId}`
            );
            return response.success && !!response.data?.isInWatchlist;
        } catch (error) {
            return false;
        }
    }
}

export const watchlistService = new WatchlistService();
export default watchlistService;
