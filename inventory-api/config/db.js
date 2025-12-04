const mongoose = require('mongoose');
require('dotenv').config();

let isDBConnected = false;
// In-memory user storage for offline mode
const inMemoryUsers = new Map();
// In-memory products storage for offline mode
const inMemoryProducts = new Map();
// In-memory suppliers storage for offline mode
const inMemorySuppliers = new Map();

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  
  if (!uri) {
    console.error('❌ MongoDB URI not defined in .env file');
    console.warn('⚠️ Running in offline mode - using in-memory storage');
    isDBConnected = false;
    return;
  }

  try {
    console.log('🔄 Connecting to MongoDB Atlas...');
    await mongoose.connect(uri, {
      useNewUrlParser: false,
      useUnifiedTopology: false,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 60000,
      connectTimeoutMS: 30000,
      family: 4, // Use IPv4, skip IPv6
      retryWrites: true,
      w: 'majority',
      ssl: true,
      tlsInsecure: true,
      maxPoolSize: 10,
      minPoolSize: 2
    });

    console.log('✅ Successfully connected to MongoDB Atlas');
    isDBConnected = true;
  } catch (error) {
    console.error(`❌ MongoDB Connection Failed: ${error.message}`);
    console.warn('⚠️ Running in offline mode - using in-memory storage for now');
    console.log('💡 To fix this:');
    console.log('   1. Check your internet connection');
    console.log('   2. Verify MONGODB_URI in .env file is correct');
    console.log('   3. Check MongoDB Atlas IP whitelist (allow all IPs: 0.0.0.0/0)');
    console.log('   4. Ensure password has no special characters or is properly URL-encoded');
    isDBConnected = false;
  }
};

const getDBStatus = () => isDBConnected;

module.exports = connectDB;
module.exports.getDBStatus = getDBStatus;
module.exports.inMemoryUsers = inMemoryUsers;
module.exports.inMemoryProducts = inMemoryProducts;
module.exports.inMemorySuppliers = inMemorySuppliers;