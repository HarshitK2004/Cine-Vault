# CineVault - Getting Started Guide

This guide will help you set up and run the CineVault movie discovery application.

## 🚀 Quick Start

### 1. Prerequisites Check

Before starting, ensure you have:
- **Node.js v18+** - [Download here](https://nodejs.org/)
- **MongoDB** - [Install locally](https://docs.mongodb.com/manual/installation/) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **TMDB API Key** - [Get one here](https://www.themoviedb.org/settings/api)

### 2. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd cinevault

# Install all dependencies (both client and server)
npm run install:all
```

### 3. Environment Setup

```bash
# Copy environment templates
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 4. Configure Environment Variables

**Edit `server/.env`:**
```env
# Required
MONGODB_URI=mongodb://localhost:27017/cinevault
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_REFRESH_SECRET=your_super_secret_refresh_key_here_also_long_and_random
TMDB_API_KEY=your_tmdb_api_key_from_step_1
COOKIE_SECRET=another_random_secret_for_cookies

# Optional but recommended
OMDB_API_KEY=your_omdb_api_key_for_additional_ratings
```

**Edit `client/.env`:**
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=CineVault
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/
VITE_ENABLE_DARK_MODE=true
```

### 5. Start the Application

```bash
# Start both frontend and backend
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

## 🔑 Getting API Keys

### TMDB API Key (Required)
1. Go to [TMDB](https://www.themoviedb.org/)
2. Create a free account
3. Go to Settings → API
4. Request an API key (choose "Developer" option)
5. Copy the API key to your `server/.env` file

### OMDB API Key (Optional)
1. Go to [OMDB API](http://www.omdbapi.com/apikey.aspx)
2. Choose the free tier (1,000 requests/day)
3. Enter your email and get the key
4. Copy the API key to your `server/.env` file

## 🗄️ Database Setup

### Local MongoDB
```bash
# Install MongoDB Community Edition
# macOS with Homebrew:
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Or start manually:
mongod --config /usr/local/etc/mongod.conf
```

### MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Update `MONGODB_URI` in `server/.env`

## 🧪 Testing the Setup

### 1. Check Backend Health
```bash
curl http://localhost:5000/health
```

Should return:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "development"
}
```

### 2. Test API Endpoints
```bash
# Get movie genres
curl http://localhost:5000/api/movies/genres

# Get trending movies
curl http://localhost:5000/api/movies/trending
```

### 3. Test Frontend
- Visit http://localhost:3000
- You should see the CineVault homepage
- Try searching for movies
- Test user registration/login

## 📁 Project Structure

```
cinevault/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── contexts/      # React contexts
│   │   └── utils/         # Utility functions
│   └── public/            # Static assets
├── server/                # Express backend
│   ├── src/
│   │   ├── controllers/   # Route controllers
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   └── middleware/    # Custom middleware
│   └── tests/             # Test files
└── shared/                # Shared types
```

## 🛠️ Development Commands

```bash
# Root level commands
npm run dev              # Start both frontend and backend
npm run build           # Build both for production
npm run test            # Run all tests
npm run lint            # Lint all code

# Frontend only (from client/ directory)
npm run dev             # Start development server
npm run build           # Build for production
npm run test            # Run tests

# Backend only (from server/ directory)
npm run dev             # Start with hot reload
npm run build           # Build TypeScript
npm run start           # Start production server
npm run test            # Run tests
```

## 🐛 Troubleshooting

### Common Issues

**1. MongoDB Connection Error**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
- Make sure MongoDB is running
- Check your `MONGODB_URI` in `server/.env`

**2. TMDB API Error**
```
Error: Failed to fetch data from TMDB
```
- Verify your `TMDB_API_KEY` is correct
- Check if you've exceeded rate limits

**3. Port Already in Use**
```
Error: listen EADDRINUSE :::5000
```
- Change the `PORT` in `server/.env`
- Or kill the process using the port

**4. Frontend Build Errors**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Check for TypeScript errors

### Getting Help

1. Check the console for error messages
2. Verify all environment variables are set
3. Ensure all dependencies are installed
4. Check the GitHub issues for similar problems

## 🎯 Next Steps

Once you have the application running:

1. **Explore the API** - Check out the available endpoints
2. **Customize the UI** - Modify components and styling
3. **Add Features** - Implement additional functionality
4. **Write Tests** - Add unit and integration tests
5. **Deploy** - Set up production deployment

## 📚 Additional Resources

- [TMDB API Documentation](https://developers.themoviedb.org/3)
- [React Documentation](https://reactjs.org/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [MongoDB Manual](https://docs.mongodb.com/manual/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

Happy coding! 🎬✨
