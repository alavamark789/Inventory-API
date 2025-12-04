const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/../.env' });
const Product = require('../models/Product');

(async () => {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!uri) throw new Error('MONGODB_URI not set');
    await mongoose.connect(uri);
    const products = await Product.find().lean();
    console.log('Products count:', products.length);
    products.forEach(p => console.log({ _id: p._id, name: p.name, sku: p.sku, quantity: p.quantity }));
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error dumping products:', err.message || err);
    process.exit(1);
  }
})();
