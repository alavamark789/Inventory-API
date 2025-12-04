const mongoose = require('mongoose');
require('dotenv').config();

const Category = require('../models/Category');
const Supplier = require('../models/Supplier');
const Product = require('../models/Product');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const bcrypt = require('bcryptjs');

async function connect() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGODB_URI (or MONGO_URI) not set in environment');
  }
  await mongoose.connect(uri);
}

async function seed() {
  try {
    await connect();
    console.log('Connected to MongoDB');

    // Clear collections
    await Category.deleteMany({});
    await Supplier.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});
    await Transaction.deleteMany({});

    // Insert categories
    const categories = await Category.insertMany([
      { name: 'Electronics', description: 'Electronic items' },
      { name: 'Office Supplies', description: 'Office related' },
    ]);

    // Insert suppliers
    const suppliers = await Supplier.insertMany([
      { name: 'Acme Corp', email: 'acme@example.com', phone: '555-0100', address: { city: 'New York', country: 'USA' } },
      { name: 'Supply Co', email: 'supply@example.com', phone: '555-0200', address: { city: 'Los Angeles', country: 'USA' } },
    ]);

    // Insert products (referencing first category and supplier)
    const products = await Product.insertMany([
      {
        name: 'USB Cable',
        sku: 'USB-001',
        price: 5.99,
        quantity: 100,
        category: categories[0]._id,
        supplier: suppliers[0]._id,
      },
      {
        name: 'Ballpoint Pen',
        sku: 'PEN-001',
        price: 0.99,
        quantity: 500,
        category: categories[1]._id,
        supplier: suppliers[1]._id,
      },
    ]);

    // Insert a user
    const hashed = await bcrypt.hash('password123', 10);
    const user = await User.create({
      username: 'admin',
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashed,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin'
    });

    // Insert a sample transaction referencing a product and user
    await Transaction.create([
      {
          productId: products[0]._id,
        quantity: 2,
          type: 'out',
          userId: user._id,
        date: new Date(),
      },
    ]);

    console.log('Seeding complete');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err.message || err);
    process.exit(1);
  }
}

seed();
