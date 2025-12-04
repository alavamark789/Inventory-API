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
  await mongoose.connect(uri, {
    useNewUrlParser: false,
    useUnifiedTopology: false,
    retryWrites: true,
    w: 'majority',
    ssl: true,
    tlsInsecure: true,
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 60000,
    connectTimeoutMS: 30000,
    family: 4,
    maxPoolSize: 10,
    minPoolSize: 2
  });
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
      { name: 'Furniture', description: 'Office furniture' },
      { name: 'Accessories', description: 'Computer accessories' },
    ]);

    // Insert suppliers
    const suppliers = await Supplier.insertMany([
      { name: 'TechSupply Co.', email: 'contact@techsupply.com', phone: '+1-800-TECH-001', address: { city: 'San Jose', country: 'USA' } },
      { name: 'Global Electronics Distributor', email: 'sales@globalelec.com', phone: '+1-800-ELEC-001', address: { city: 'Los Angeles', country: 'USA' } },
      { name: 'Premium Peripherals Inc.', email: 'orders@premiumperipherals.com', phone: '+1-800-PERI-001', address: { city: 'Austin', country: 'USA' } },
    ]);

    // Insert 10 products with images (laptop images)
    const products = await Product.insertMany([
      {
        name: 'Laptop Pro',
        sku: 'LAPTOP-PRO-001',
        price: 1299.99,
        quantity: 15,
        category: categories[0]._id,
        supplier: suppliers[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
        description: 'High-performance laptop for professionals'
      },
      {
        name: 'Wireless Mouse',
        sku: 'MOUSE-WIRELESS-002',
        price: 29.99,
        quantity: 50,
        category: categories[3]._id,
        supplier: suppliers[1]._id,
        imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=400&fit=crop',
        description: 'Ergonomic wireless mouse with long battery life'
      },
      {
        name: 'Mechanical Keyboard',
        sku: 'KEYBOARD-MECH-003',
        price: 79.99,
        quantity: 30,
        category: categories[3]._id,
        supplier: suppliers[1]._id,
        imageUrl: 'https://images.unsplash.com/photo-1587829191301-80651ee06f2d?w=400&h=400&fit=crop',
        description: 'RGB mechanical keyboard for gaming'
      },
      {
        name: '27-inch 4K Monitor',
        sku: 'MONITOR-4K-004',
        price: 349.99,
        quantity: 22,
        category: categories[0]._id,
        supplier: suppliers[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop',
        description: 'Ultra HD 4K display with HDR support'
      },
      {
        name: 'Noise Cancelling Headset',
        sku: 'AUDIO-HEADSET-005',
        price: 99.50,
        quantity: 45,
        category: categories[3]._id,
        supplier: suppliers[2]._id,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
        description: 'Premium noise-cancelling headset with microphone'
      },
      {
        name: '2TB Portable SSD',
        sku: 'STORAGE-SSD-006',
        price: 179.00,
        quantity: 40,
        category: categories[0]._id,
        supplier: suppliers[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=400&fit=crop',
        description: 'Fast 2TB portable SSD with USB-C connection'
      },
      {
        name: 'Gaming Graphics Card RTX',
        sku: 'GPU-GAMING-007',
        price: 599.99,
        quantity: 10,
        category: categories[0]._id,
        supplier: suppliers[1]._id,
        imageUrl: 'https://images.unsplash.com/photo-1591290621437-d65d25cb0256?w=400&h=400&fit=crop',
        description: 'High-performance graphics card for gaming'
      },
      {
        name: 'Webcam 1080p',
        sku: 'CAMERA-WEB-008',
        price: 45.50,
        quantity: 65,
        category: categories[3]._id,
        supplier: suppliers[2]._id,
        imageUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=400&fit=crop',
        description: 'Full HD 1080p webcam with auto focus'
      },
      {
        name: 'Ergonomic Office Chair',
        sku: 'FURN-CHAIR-009',
        price: 220.00,
        quantity: 18,
        category: categories[2]._id,
        supplier: suppliers[2]._id,
        imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop',
        description: 'Comfortable ergonomic office chair with lumbar support'
      },
      {
        name: 'USB-C Multiport Hub',
        sku: 'ADAPTER-USBC-010',
        price: 35.00,
        quantity: 75,
        category: categories[3]._id,
        supplier: suppliers[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&h=400&fit=crop',
        description: 'Multi-port USB-C hub with HDMI and USB 3.0'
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
