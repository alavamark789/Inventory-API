const mongoose = require('mongoose');
require('dotenv').config();

let isDBConnected = false;

const connectDB = () => {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    console.error('❌ MongoDB URI not defined');
    return;
  }

  // Fire and forget - don't await
  mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 5000,
  })
    .then((conn) => {
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      isDBConnected = true;
    })
    .catch((error) => {
      console.error(`❌ MongoDB Error: ${error.message}`);
      console.warn('⚠️ Running in offline mode — database unavailable');
      isDBConnected = false;
    });
};

const getDBStatus = () => isDBConnected;

module.exports = connectDB;
module.exports.getDBStatus = getDBStatus;