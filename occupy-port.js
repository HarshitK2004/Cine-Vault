const http = require('http');

const server = http.createServer((req, res) => {
    res.writeHead(200);
    res.end('Occupying port 5000');
});

server.listen(5000, () => {
    console.log('Test server occupying port 5000');
});
