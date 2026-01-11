import React, { useEffect, useState } from 'react';
import { tvService } from '@/services/tvService';
import TVCard from '@/components/Content/TVCard';
import { TVSeries } from '@/types';
import { Loader2 } from 'lucide-react';

const TVSeriesPage: React.FC = () => {
  const [tvSeries, setTvSeries] = useState<Partial<TVSeries>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchTVSeries = async () => {
      try {
        setLoading(true);
        const response = await tvService.getPopularTV(page);
        setTvSeries(response.data || []);
        setTotalPages(response.pagination.totalPages);
      } catch (err) {
        setError('Failed to fetch TV series. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTVSeries();
  }, [page]);

  if (loading && tvSeries.length === 0) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">
        Popular TV Series
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {tvSeries.map((series) => (
          <TVCard key={series.id} tvSeries={series as TVSeries} />
        ))}
      </div>

      <div className="mt-8 flex justify-center gap-4">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 dark:border-gray-700 dark:text-gray-300"
        >
          Previous
        </button>
        <span className="flex items-center text-gray-700 dark:text-gray-300">
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 dark:border-gray-700 dark:text-gray-300"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default TVSeriesPage;
