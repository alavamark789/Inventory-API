const mongoose = require('mongoose');
require('dotenv').config();

const Category = require('../models/Category');
const Supplier = require('../models/Supplier');
const Product = require('../models/Product');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    const uri = process.env.MONGODB_URI;
    console.log('🔄 Connecting to MongoDB Atlas...');
    
    await mongoose.connect(uri, {
      retryWrites: true,
      w: 'majority',
      ssl: true,
      tlsInsecure: true,
      family: 4
    });

    console.log('✅ Connected to MongoDB');

    // Clear collections
    console.log('🧹 Clearing existing data...');
    await Product.deleteMany({});
    await Category.deleteMany({});
    await Supplier.deleteMany({});

    // Insert categories
    const categories = await Category.insertMany([
      { name: 'Electronics', description: 'Electronic items' },
      { name: 'Office Supplies', description: 'Office related' },
      { name: 'Furniture', description: 'Office furniture' },
      { name: 'Accessories', description: 'Computer accessories' },
    ]);
    console.log('✅ Categories created');

    // Insert suppliers
    const suppliers = await Supplier.insertMany([
      { name: 'TechSupply Co.', email: 'contact@techsupply.com', phone: '+1-800-TECH-001', address: { city: 'San Jose', country: 'USA' } },
      { name: 'Global Electronics Distributor', email: 'sales@globalelec.com', phone: '+1-800-ELEC-001', address: { city: 'Los Angeles', country: 'USA' } },
      { name: 'Premium Peripherals Inc.', email: 'orders@premiumperipherals.com', phone: '+1-800-PERI-001', address: { city: 'Austin', country: 'USA' } },
    ]);
    console.log('✅ Suppliers created');

    // Insert 10 products with images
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
        name: 'USB-C Hub',
        sku: 'HUB-USB-C-005',
        price: 49.99,
        quantity: 40,
        category: categories[3]._id,
        supplier: suppliers[2]._id,
        imageUrl: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&h=400&fit=crop',
        description: 'Multi-port USB-C hub for productivity'
      },
      {
        name: 'Wireless Headphones',
        sku: 'HEADPHONES-WIRELESS-006',
        price: 149.99,
        quantity: 25,
        category: categories[3]._id,
        supplier: suppliers[1]._id,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
        description: 'Premium noise-canceling wireless headphones'
      },
      {
        name: 'SSD 1TB NVMe',
        sku: 'SSD-NVME-1TB-007',
        price: 89.99,
        quantity: 35,
        category: categories[0]._id,
        supplier: suppliers[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=400&fit=crop',
        description: 'Ultra-fast NVMe SSD storage solution'
      },
      {
        name: 'Graphics Card RTX 3060',
        sku: 'GPU-RTX3060-008',
        price: 299.99,
        quantity: 12,
        category: categories[0]._id,
        supplier: suppliers[2]._id,
        imageUrl: 'https://images.unsplash.com/photo-1591290621108-405a72e8d464?w=400&h=400&fit=crop',
        description: 'High-performance graphics card for gaming'
      },
      {
        name: 'Webcam 4K Pro',
        sku: 'WEBCAM-4K-009',
        price: 99.99,
        quantity: 18,
        category: categories[3]._id,
        supplier: suppliers[1]._id,
        imageUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=400&fit=crop',
        description: '4K webcam with auto-focus for streaming'
      },
      {
        name: 'Ergonomic Gaming Chair',
        sku: 'CHAIR-GAMING-010',
        price: 299.99,
        quantity: 8,
        category: categories[2]._id,
        supplier: suppliers[2]._id,
        imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400&h=400&fit=crop',
        description: 'Comfortable ergonomic chair for gaming'
      }
    ]);
    console.log(`✅ ${products.length} products created`);

    console.log('\n✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    process.exit(1);
  }
}

seed();
