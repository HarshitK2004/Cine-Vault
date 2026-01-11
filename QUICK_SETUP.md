# 🚀 Quick Setup Guide

## ✅ Environment File Created!

I've created the `server/.env` file with your MongoDB connection and default values. You just need to add your TMDB API key.

## 🔑 Get TMDB API Key (Required)

### Step 1: Create TMDB Account
1. Go to **https://www.themoviedb.org/**
2. Click "Join TMDB" (top right)
3. Create a free account

### Step 2: Request API Key
1. After logging in, go to your **Account Settings**
2. Click on **"API"** in the left sidebar
3. Click **"Create"** or **"Request an API Key"**
4. Choose **"Developer"** option
5. Fill out the form:
   - **Application Name**: CineVault (or any name)
   - **Application URL**: http://localhost:3000
   - **Application Summary**: Personal movie discovery app
6. Accept the terms and submit

### Step 3: Copy API Key
1. Once approved (usually instant), copy your **API Key (v3 auth)**
2. Open `server/.env` file
3. Replace `your_tmdb_api_key_from_themoviedb_org` with your actual API key:
   ```env
   TMDB_API_KEY=your_actual_api_key_here
   ```

## 🚀 Start the Application

Once you've added the TMDB API key:

```bash
# From the cinevault directory
npm run dev
```

## 🎯 What's Already Configured

✅ **MongoDB**: Connected to your Atlas cluster  
✅ **JWT Secrets**: Generated for development  
✅ **Cookie Secret**: Generated for development  
✅ **CORS**: Configured for localhost:3000  
✅ **All other settings**: Ready to go  

## 🔍 Verify Setup

After starting, check:
- **Backend Health**: http://localhost:5000/health
- **Frontend**: http://localhost:3000
- **Debug Page**: http://localhost:3000/debug

## 🐛 If You Get Errors

1. **"Missing TMDB_API_KEY"**: Follow the steps above to get and add your API key
2. **MongoDB connection issues**: Your Atlas connection string looks correct
3. **Port conflicts**: Make sure ports 3000 and 5000 are available

## 📝 Your Current Configuration

```env
✅ MongoDB: Atlas cluster configured
✅ JWT Secret: Generated
✅ Cookie Secret: Generated
❌ TMDB API Key: NEEDS TO BE ADDED
✅ All other settings: Ready
```

**Just add your TMDB API key and you're ready to go!** 🎬
