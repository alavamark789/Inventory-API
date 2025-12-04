const http = require('http');

const data = JSON.stringify({
  username: `ui_test_${Date.now()}`,
  email: `ui_test_${Date.now()}@example.com`,
  password: 'testpass123',
  firstName: 'Ui',
  lastName: 'Test'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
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

req.write(data);
req.end();
