const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5002,
  path: '/api/movies/popular',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
};

console.log(`Testing connection to http://${options.hostname}:${options.port}${options.path}...`);

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  console.log(`HEADERS: ${JSON.stringify(res.headers)}`);

  let data = '';
  res.setEncoding('utf8');
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log('BODY (snippet):', JSON.stringify(json).substring(0, 200) + '...');
      if (res.statusCode === 200) {
        console.log('✅ API Test Passed!');
      } else {
        console.log('❌ API Test Failed with status', res.statusCode);
      }
    } catch (e) {
      console.log('BODY:', data);
      console.log('❌ Failed to parse JSON');
    }
  });
});

req.on('error', (e) => {
  console.error(`❌ Problem with request: ${e.message}`);
});

req.end();
