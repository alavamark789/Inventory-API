const express = require('express');
const app = express();
const PORT = 5000;

console.log('1. Express created');

app.get('/test', (req, res) => {
  res.json({ ok: true });
});

console.log('2. Routes defined');

const server = app.listen(PORT, () => {
  console.log(`3. Server listening on port ${PORT}`);
});

console.log('4. Listen called');

setTimeout(() => {
  console.log('5. 5 seconds later - still alive');
}, 5000);
