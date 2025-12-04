const http = require('http');
const https = require('https');
const { URL } = require('url');

async function postJson(path, data, token) {
  return new Promise((resolve, reject) => {
    const url = new URL(path);
    const lib = url.protocol === 'https:' ? https : http;
    const body = JSON.stringify(data);
    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + (url.search || ''),
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    };
    if (token) options.headers.Authorization = `Bearer ${token}`;

    const req = lib.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function getJson(path, token) {
  return new Promise((resolve, reject) => {
    const url = new URL(path);
    const lib = url.protocol === 'https:' ? https : http;
    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + (url.search || ''),
      method: 'GET',
      headers: {}
    };
    if (token) options.headers.Authorization = `Bearer ${token}`;

    const req = lib.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.end();
  });
}

async function login() {
  const res = await postJson('http://localhost:5000/api/auth/login', { email: 'admin@example.com', password: 'password123' });
  if (res.status !== 200) throw new Error('Login failed: ' + res.body);
  const parsed = JSON.parse(res.body);
  return parsed.data.token;
}

async function run() {
  try {
    const token = await login();
    console.log('Logged in, token length:', token.length);

    // find a product to sell (use products endpoint, authenticated)
    const prodRes = await getJson('http://localhost:5000/api/products', token);
    const products = JSON.parse(prodRes.body).data || [];
    if (!products.length) throw new Error('No products available to sell');

    const item = products[0];
    const sale = { items: [{ productId: item._id, quantity: 1 }], paymentType: 'cash' };

    const saleRes = await postJson('http://localhost:5000/api/pos/sales', sale, token);
    console.log('Sale status:', saleRes.status);
    console.log('Sale body:', saleRes.body);
  } catch (err) {
    console.error('Error during POS test:', err.message || err);
  }
}

run();
