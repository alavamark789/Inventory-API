const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/health',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    try {
      console.log('Body:', JSON.stringify(JSON.parse(body), null, 2));
    } catch (e) {
      console.log('Body (raw):', body);
    }
  });
});

req.on('error', (e) => {
  console.error('Request error:', e.message);
});

req.end();
