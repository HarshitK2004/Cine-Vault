#!/usr/bin/env node




const https = require('https');
const fs = require('fs');
const path = require('path');

console.log('🔍 Checking TMDB API Key...\n');

// Load environment variables
const envPath = path.join(__dirname, 'server', '.env');
if (!fs.existsSync(envPath)) {
  console.error('❌ server/.env file not found!');
  console.log('Please create it from server/.env.example');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf8');
const tmdbApiKeyMatch = envContent.match(/TMDB_API_KEY=(.+)/);

if (!tmdbApiKeyMatch || tmdbApiKeyMatch[1] === 'your_tmdb_api_key_from_themoviedb_org') {
  console.error('❌ TMDB API Key not configured!');
  console.log('\n📋 To get a TMDB API key:');
  console.log('   1. Go to https://www.themoviedb.org/');
  console.log('   2. Create a free account');
  console.log('   3. Go to Settings → API');
  console.log('   4. Request an API key (choose "Developer")');
  console.log('   5. Copy the API key to server/.env');
  console.log('\nSee QUICK_SETUP.md for detailed instructions.');
  process.exit(1);
}

const apiKey = tmdbApiKeyMatch[1].trim();
console.log('✅ TMDB API Key found in .env file');
console.log('🧪 Testing API key...');

// Test the API key
const testUrl = `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&page=1`;

https.get(testUrl, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      
      if (res.statusCode === 200 && response.results) {
        console.log('✅ TMDB API Key is working!');
        console.log(`📊 Found ${response.results.length} popular movies`);
        console.log(`🎬 Sample movie: "${response.results[0].title}"`);
        console.log('\n🚀 You can now start the application:');
        console.log('   npm run dev');
      } else if (res.statusCode === 401) {
        console.error('❌ TMDB API Key is invalid!');
        console.log('Please check your API key and try again.');
      } else {
        console.error('❌ TMDB API Error:', response.status_message || 'Unknown error');
      }
    } catch (error) {
      console.error('❌ Failed to parse TMDB response:', error.message);
    }
  });
}).on('error', (error) => {
  console.error('❌ Network error:', error.message);
  console.log('Please check your internet connection.');
});
