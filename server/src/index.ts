import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { config, isDevelopment } from './config/environment';
import { connectDatabase } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import movieRoutes from './routes/movies';
import tvRoutes from './routes/tv';
import watchlistRoutes from './routes/watchlist';
import recommendationRoutes from './routes/recommendations';
import searchRoutes from './routes/search';
import testRoutes from './routes/test';

const app = express();

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet(isDevelopment ? {
  contentSecurityPolicy: false,
} : {}));

// CORS configuration
app.use(cors({
  origin: config.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(config.COOKIE_SECRET));

// Compression middleware
app.use(compression());

// Logging middleware
if (isDevelopment) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV,
    version: process.env.npm_package_version || '1.0.0',
    tmdbApiKey: config.TMDB_API_KEY ? 'configured' : 'missing',
    mongoUri: config.MONGODB_URI ? 'configured' : 'missing',
  });
});

// Test endpoint for debugging
app.get('/api/test', (req, res) => {
  res.json({
    message: 'API is working',
    timestamp: new Date().toISOString(),
    config: {
      tmdbApiKey: config.TMDB_API_KEY ? 'present' : 'missing',
      omdbApiKey: config.OMDB_API_KEY ? 'present' : 'missing',
      mongoUri: config.MONGODB_URI ? 'present' : 'missing',
    }
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/tv', tvRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/test', testRoutes);

// Serve static files in production
if (!isDevelopment) {
  app.use(express.static('public'));

  // Catch all handler for SPA
  app.get('*', (req, res) => {
    res.sendFile('index.html', { root: 'public' });
  });
}

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();

    let currentPort = Number(config.PORT);
    const maxRetries = 10;
    let retries = 0;

    const tryListen = (port: number) => {
      const server = app.listen(port, () => {
        console.log(`🚀 Server running on port ${port} in ${config.NODE_ENV} mode`);
        console.log(`📱 API available at http://localhost:${port}/api`);
        console.log(`🏥 Health check at http://localhost:${port}/health`);
      });

      server.on('error', (err: any) => {
        if (err.code === 'EADDRINUSE') {
          console.log(`⚠️ Port ${port} is busy, trying ${port + 1}...`);
          if (retries < maxRetries) {
            retries++;
            tryListen(port + 1);
          } else {
            console.error(`❌ Could not find an available port after ${maxRetries} attempts.`);
            process.exit(1);
          }
        } else {
          console.error('❌ Server error:', err);
          process.exit(1);
        }
      });

      // Graceful shutdown
      const gracefulShutdown = (signal: string) => {
        console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);

        server.close(() => {
          console.log('✅ HTTP server closed');
          process.exit(0);
        });
      };

      process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
      process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    };

    tryListen(currentPort);

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;
