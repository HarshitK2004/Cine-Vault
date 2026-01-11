const https = require('https');

https.get('https://jsonplaceholder.typicode.com/todos/1', res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('✅ Public API response:');
    console.log(data);
  });
}).on('error', err => {
  console.error('❌ Public API error:', err.message);
});
