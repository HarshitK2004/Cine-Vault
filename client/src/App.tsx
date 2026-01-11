import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

// Layout components
import Layout from '@/components/Layout/Layout';
import LoadingSpinner from '@/components/UI/LoadingSpinner';

// Lazy load pages for better performance
const HomePage = React.lazy(() => import('@/pages/HomePage'));
const MoviesPage = React.lazy(() => import('@/pages/MoviesPage'));
const TVSeriesPage = React.lazy(() => import('@/pages/TVSeriesPage'));
const MovieDetailPage = React.lazy(() => import('@/pages/MovieDetailPage'));
const TVDetailPage = React.lazy(() => import('@/pages/TVDetailPage'));
const SearchPage = React.lazy(() => import('@/pages/SearchPage'));
const WatchlistPage = React.lazy(() => import('@/pages/WatchlistPage'));
const ProfilePage = React.lazy(() => import('@/pages/ProfilePage'));
const LoginPage = React.lazy(() => import('@/pages/LoginPage'));
const RegisterPage = React.lazy(() => import('@/pages/RegisterPage'));
const DebugPage = React.lazy(() => import('@/pages/DebugPage'));
const NotFoundPage = React.lazy(() => import('@/pages/NotFoundPage'));

// Protected Route component
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public Route component (redirect to home if authenticated)
interface PublicRouteProps {
  children: React.ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// Loading fallback component
const PageLoadingFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center">
    <LoadingSpinner size="lg" />
  </div>
);

const App: React.FC = () => {
  const { isLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <PageLoadingFallback />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          {/* Public routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />

          {/* Routes with layout */}
          <Route path="/" element={<Layout />}>
            {/* Public pages */}
            <Route index element={<HomePage />} />
            <Route path="movies" element={<MoviesPage />} />
            <Route path="movies/:id" element={<MovieDetailPage />} />
            <Route path="tv" element={<TVSeriesPage />} />
            <Route path="tv/:id" element={<TVDetailPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="debug" element={<DebugPage />} />

            {/* Protected pages */}
            <Route
              path="watchlist"
              element={
                <ProtectedRoute>
                  <WatchlistPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* 404 page */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </div>
  );
};

export default App;
