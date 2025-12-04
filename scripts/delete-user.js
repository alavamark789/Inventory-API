const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/../.env' });
const User = require('../models/User');

async function run() {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!uri) throw new Error('MONGODB_URI not set');
    await mongoose.connect(uri);

    const arg = process.argv[2];
    if (!arg) {
      console.error('Usage: node delete-user.js <username|email>');
      process.exit(1);
    }

    const query = arg.includes('@') ? { email: arg } : { username: arg };
    const result = await User.deleteOne(query);
    
    if (result.deletedCount === 0) {
      console.error('User not found for', arg);
      await mongoose.disconnect();
      process.exit(2);
    }

    console.log(`Deleted user: ${arg}`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error deleting user:', err.message || err);
    process.exit(1);
  }
}

run();
