import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { apiService } from '@/services/api';
import LoadingSpinner from '@/components/UI/LoadingSpinner';

const DebugPage: React.FC = () => {
  const [testResults, setTestResults] = useState<any>(null);

  // Test API health
  const { data: healthData, isLoading: healthLoading, error: healthError } = useQuery(
    'health',
    async () => {
      // Health endpoint is at root level, not under /api
      const response = await fetch('http://localhost:5000/health');
      if (!response.ok) throw new Error('Health check failed');
      return response.json();
    },
    { retry: 1 }
  );

  // Test API endpoint
  const { data: testData, isLoading: testLoading, error: testError } = useQuery(
    'apiTest',
    () => apiService.get('/test'),
    { retry: 1 }
  );

  // Test all services
  const { data: allTestsData, isLoading: allTestsLoading, error: allTestsError } = useQuery(
    'allTests',
    () => apiService.get('/test/all'),
    { retry: 1 }
  );

  const runManualTest = async () => {
    try {
      setTestResults({ loading: true });
      const result = await apiService.get('/test/tmdb');
      setTestResults({ success: true, data: result });
    } catch (error) {
      setTestResults({ success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">
        Debug Information
      </h1>

      <div className="space-y-6">
        {/* Environment Info */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">Environment Configuration</h2>
          <div className="bg-gray-100 dark:bg-dark-700 p-4 rounded-lg">
            <pre className="text-sm">
              {JSON.stringify({
                API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
                APP_NAME: import.meta.env.VITE_APP_NAME,
                MODE: import.meta.env.MODE,
                DEV: import.meta.env.DEV,
                PROD: import.meta.env.PROD,
              }, null, 2)}
            </pre>
          </div>
        </div>

        {/* Health Check */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">Health Check</h2>
          {healthLoading ? (
            <LoadingSpinner />
          ) : healthError ? (
            <div className="text-red-600">
              <p>Error: {(healthError as Error).message}</p>
            </div>
          ) : (
            <div className="bg-green-100 dark:bg-green-900/20 p-4 rounded-lg">
              <pre className="text-sm">{JSON.stringify(healthData, null, 2)}</pre>
            </div>
          )}
        </div>

        {/* API Test */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">API Test</h2>
          {testLoading ? (
            <LoadingSpinner />
          ) : testError ? (
            <div className="text-red-600">
              <p>Error: {(testError as Error).message}</p>
            </div>
          ) : (
            <div className="bg-blue-100 dark:bg-blue-900/20 p-4 rounded-lg">
              <pre className="text-sm">{JSON.stringify(testData, null, 2)}</pre>
            </div>
          )}
        </div>

        {/* All Services Test */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">All Services Test</h2>
          {allTestsLoading ? (
            <LoadingSpinner />
          ) : allTestsError ? (
            <div className="text-red-600">
              <p>Error: {(allTestsError as Error).message}</p>
            </div>
          ) : (
            <div className="bg-purple-100 dark:bg-purple-900/20 p-4 rounded-lg">
              <pre className="text-sm">{JSON.stringify(allTestsData, null, 2)}</pre>
            </div>
          )}
        </div>

        {/* Manual TMDB Test */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">Manual TMDB Test</h2>
          <button
            onClick={runManualTest}
            className="btn-primary mb-4"
            disabled={testResults?.loading}
          >
            {testResults?.loading ? 'Testing...' : 'Test TMDB API'}
          </button>
          
          {testResults && !testResults.loading && (
            <div className={`p-4 rounded-lg ${
              testResults.success 
                ? 'bg-green-100 dark:bg-green-900/20' 
                : 'bg-red-100 dark:bg-red-900/20'
            }`}>
              <pre className="text-sm">
                {JSON.stringify(testResults, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Browser Info */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">Browser Information</h2>
          <div className="bg-gray-100 dark:bg-dark-700 p-4 rounded-lg">
            <pre className="text-sm">
              {JSON.stringify({
                userAgent: navigator.userAgent,
                language: navigator.language,
                platform: navigator.platform,
                cookieEnabled: navigator.cookieEnabled,
                onLine: navigator.onLine,
                url: window.location.href,
              }, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugPage;
