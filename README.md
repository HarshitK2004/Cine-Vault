# CineVault 🎬

A comprehensive movie and TV series discovery platform with personalized recommendations, watchlists, and detailed information from multiple sources.

## Features

- 🎭 **Browse Movies & TV Series** - Discover content across multiple genres
- 🔥 **Trending Content** - Stay updated with what's popular
- ⭐ **Multi-Platform Ratings** - See ratings from IMDB, TMDB, and more
- 📺 **Streaming Availability** - Find where to watch your favorite content
- 📝 **Personal Watchlist** - Save movies and shows for later
- 🤖 **Smart Recommendations** - Get personalized suggestions based on your activity
- 🔍 **Advanced Search** - Filter by genre, year, rating, and more
- 👤 **User Profiles** - Manage your preferences and viewing history

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **React Query** for data fetching and caching
- **React Router** for navigation
- **Framer Motion** for animations

### Backend
- **Node.js** with Express and TypeScript
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Rate limiting** and security middleware

### External APIs
- **TMDB API** for movie/TV data
- **OMDB API** for additional ratings
- **Streaming availability APIs**

## Project Structure

```
cinevault/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── services/      # API services
│   │   ├── utils/         # Utility functions
│   │   ├── types/         # TypeScript type definitions
│   │   ├── contexts/      # React contexts
│   │   └── assets/        # Static assets
│   └── public/            # Public assets
├── server/                # Express backend
│   ├── src/
│   │   ├── controllers/   # Route controllers
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Custom middleware
│   │   ├── services/      # Business logic
│   │   ├── utils/         # Utility functions
│   │   ├── types/         # TypeScript type definitions
│   │   └── config/        # Configuration files
│   └── tests/             # Test files
├── shared/                # Shared types and utilities
└── docs/                  # Documentation
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- TMDB API key
- OMDB API key (optional)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cinevault
   ```

2. **Run the setup assistant**
   ```bash
   npm run start:setup
   ```

   This will:
   - Check your Node.js version
   - Install dependencies
   - Create environment files
   - Guide you through configuration
   - Start the application

### Manual Installation

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   # Copy environment files
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

4. **Configure your environment variables**

   **Server (.env):**
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/cinevault
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_REFRESH_SECRET=your_super_secret_refresh_key_here
   TMDB_API_KEY=your_tmdb_api_key_here
   OMDB_API_KEY=your_omdb_api_key_here
   CORS_ORIGIN=http://localhost:3000
   COOKIE_SECRET=your_cookie_secret_here
   ```

   **Client (.env):**
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_APP_NAME=CineVault
   VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/
   VITE_ENABLE_DARK_MODE=true
   ```

5. **Start MongoDB**
   Make sure MongoDB is running on your system

6. **Start the development servers**
   ```bash
   npm run dev
   ```

   This will start:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

### API Keys Setup

1. **TMDB API Key** (Required)
   - Visit https://www.themoviedb.org/settings/api
   - Create an account and request an API key
   - Add `TMDB_API_KEY=your_key_here` to your `server/.env` file

2. **OMDB API Key** (Optional - for additional ratings)
   - Visit http://www.omdbapi.com/apikey.aspx
   - Get a free API key
   - Add `OMDB_API_KEY=your_key_here` to your `server/.env` file

## 🐛 Troubleshooting

### Common Issues

**1. "TMDB API key is not configured" Error**
- Make sure you have a valid TMDB API key
- Check that `TMDB_API_KEY` is set in `server/.env`
- Restart the server after adding the API key

**2. "Network error" or API not responding**
- Ensure the backend server is running on port 5000
- Check if MongoDB is running
- Visit http://localhost:3000/debug for detailed diagnostics

**3. No data showing on pages**
- Check the browser console for errors
- Verify API endpoints at http://localhost:5000/api/test/all
- Ensure TMDB API key is valid and has sufficient quota

**4. MongoDB connection issues**
- Make sure MongoDB is installed and running
- Check the `MONGODB_URI` in `server/.env`
- For local MongoDB: `mongodb://localhost:27017/cinevault`

**5. Port already in use**
- Change ports in environment files if needed
- Kill processes using ports 3000 or 5000

### Debug Tools

- **Debug Page**: http://localhost:3000/debug
- **API Health**: http://localhost:5000/health
- **Test Endpoints**: http://localhost:5000/api/test/all

## Available Scripts

### Root Level
- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build both frontend and backend for production
- `npm run start` - Start the production server
- `npm run test` - Run all tests
- `npm run lint` - Lint all code

### Frontend (client/)
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run tests
- `npm run lint` - Lint code

### Backend (server/)
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Start production server
- `npm run test` - Run tests
- `npm run lint` - Lint code

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Run the test suite
6. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue on GitHub or contact the development team.
