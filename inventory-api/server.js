const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');
const { getDBStatus, inMemoryUsers, inMemoryProducts, inMemorySuppliers } = require('./config/db');

console.log('[DEBUG] Loading server configuration...');

// Initialize Express app
const app = express();

// Middleware setup
console.log('[DEBUG] Setting up CORS...');
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

console.log('[DEBUG] Setting up routes...');
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/suppliers', require('./routes/suppliers'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/pos', require('./routes/pos'));

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    dbConnected: getDBStatus(),
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// Seed demo account for offline mode
const seedDemoAccount = () => {
  if (!getDBStatus() && inMemoryUsers.size === 0) {
    const demoUser1 = {
      _id: 'user_demo_1',
      username: 'admin',
      email: 'admin@test.com',
      firstName: 'Admin',
      lastName: 'User',
      password: 'password123', // Demo password
      role: 'admin'
    };
    const demoUser2 = {
      _id: 'user_demo_2',
      username: 'wyneuser',
      email: 'wynebq214@gmail.com',
      firstName: 'Wyne',
      lastName: 'User',
      password: 'password123', // Demo password
      role: 'user'
    };
    inMemoryUsers.set(demoUser1._id, demoUser1);
    inMemoryUsers.set(demoUser2._id, demoUser2);
    console.log('✨ Demo accounts created:');
    console.log('   Email: admin@test.com (Admin) | Password: password123');
    console.log('   Email: wynebq214@gmail.com (User) | Password: password123');
  }

  // Seed demo products
  if (!getDBStatus() && inMemoryProducts.size === 0) {
    const demoProducts = [
      {
        _id: 'prod_laptop_001',
        name: 'Laptop Pro',
        description: 'High-performance laptop for professionals',
        sku: 'LAPTOP-PRO-001',
        price: 1299.99,
        quantity: 15,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'prod_mouse_002',
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse with long battery life',
        sku: 'MOUSE-WIRELESS-002',
        price: 29.99,
        quantity: 50,
        category: 'Accessories',
        image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'prod_keyboard_003',
        name: 'Mechanical Keyboard',
        description: 'RGB mechanical keyboard for gaming',
        sku: 'KEYBOARD-MECH-003',
        price: 79.99,
        quantity: 30,
        category: 'Accessories',
        image: 'https://images.unsplash.com/photo-1587829191301-80651ee06f2d?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'prod_monitor_004',
        name: '27-inch 4K Monitor',
        description: 'Ultra HD 4K display with HDR support',
        sku: 'MONITOR-4K-004',
        price: 349.99,
        quantity: 22,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'prod_headset_005',
        name: 'Noise Cancelling Headset',
        description: 'Premium noise-cancelling headset with microphone',
        sku: 'AUDIO-HEADSET-005',
        price: 99.50,
        quantity: 45,
        category: 'Accessories',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'prod_ssd_006',
        name: '2TB Portable SSD',
        description: 'Fast 2TB portable SSD with USB-C connection',
        sku: 'STORAGE-SSD-006',
        price: 179.00,
        quantity: 40,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'prod_gpu_007',
        name: 'Gaming Graphics Card RTX',
        description: 'High-performance graphics card for gaming',
        sku: 'GPU-GAMING-007',
        price: 599.99,
        quantity: 10,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1591290621437-d65d25cb0256?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'prod_webcam_008',
        name: 'Webcam 1080p',
        description: 'Full HD 1080p webcam with auto focus',
        sku: 'CAMERA-WEB-008',
        price: 45.50,
        quantity: 65,
        category: 'Accessories',
        image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'prod_chair_009',
        name: 'Ergonomic Office Chair',
        description: 'Comfortable ergonomic office chair with lumbar support',
        sku: 'FURN-CHAIR-009',
        price: 220.00,
        quantity: 18,
        category: 'Furniture',
        image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'prod_hub_010',
        name: 'USB-C Multiport Hub',
        description: 'Multi-port USB-C hub with HDMI and USB 3.0',
        sku: 'ADAPTER-USBC-010',
        price: 35.00,
        quantity: 75,
        category: 'Accessories',
        image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&h=400&fit=crop',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    demoProducts.forEach(product => {
      inMemoryProducts.set(product._id, product);
    });
    console.log(`📦 Demo products created: ${demoProducts.length} products`);
  }

  // Seed demo suppliers
  if (!getDBStatus() && inMemorySuppliers.size === 0) {
    const demoSuppliers = [
      {
        _id: 'supplier_tech_001',
        name: 'TechSupply Co.',
        email: 'contact@techsupply.com',
        phone: '+1-800-TECH-001',
        address: '123 Tech Street, Silicon Valley, CA 94025',
        city: 'San Jose',
        country: 'USA',
        zipCode: '94025',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'supplier_electronics_001',
        name: 'Global Electronics Distributor',
        email: 'sales@globalelec.com',
        phone: '+1-800-ELEC-001',
        address: '456 Electronics Ave, Los Angeles, CA 90001',
        city: 'Los Angeles',
        country: 'USA',
        zipCode: '90001',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'supplier_peripherals_001',
        name: 'Premium Peripherals Inc.',
        email: 'orders@premiumperipherals.com',
        phone: '+1-800-PERI-001',
        address: '789 Hardware Lane, Austin, TX 78701',
        city: 'Austin',
        country: 'USA',
        zipCode: '78701',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    demoSuppliers.forEach(supplier => {
      inMemorySuppliers.set(supplier._id, supplier);
    });
    console.log(`🏢 Demo suppliers created: ${demoSuppliers.length} suppliers`);
  }
};

const startServer = async () => {
  console.log('[DEBUG] Connecting to database...');
  await connectDB();
  
  // Seed demo account if in offline mode
  seedDemoAccount();
  
  const server = app.listen(PORT, HOST, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔗 Listening on ${HOST}:${PORT}`);
  });

  server.on('error', (err) => {
    console.error('Server error:', err);
  });
};

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});