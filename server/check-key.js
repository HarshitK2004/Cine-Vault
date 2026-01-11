require('dotenv').config();
const https = require('https');
const url = `https://api.themoviedb.org/3/movie/popular?api_key=${process.env.TMDB_API_KEY}`;
https.get(url, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const parsedData = JSON.parse(data);
      if (parsedData.success === false) {
        console.error('Error: TMDB API key is invalid or has been revoked.');
        console.error('TMDB Response:', parsedData.status_message);
      } else {
        console.log('✅ TMDB API key is valid.');
        console.log('Sample Data:', JSON.stringify(parsedData.results.slice(0, 2), null, 2));
      }
    } catch (e) {
      console.error('Error parsing TMDB response:', e);
      console.log('Raw Response:', data);
    }
  });
}).on('error', err => {
  if (err.code === 'ECONNRESET') {
    console.error('Error: The connection was reset by the server. This often indicates an invalid API key or a network issue.');
  } else {
    console.error('An unexpected error occurred:', err);
  }
});
