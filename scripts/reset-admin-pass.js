const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/../.env' });
const User = require('../models/User');

(async () => {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!uri) throw new Error('MONGODB_URI not set');
    await mongoose.connect(uri);
    const user = await User.findOne({ email: 'admin@example.com' });
    if (!user) {
      console.error('Admin user not found');
      process.exit(1);
    }
    user.password = 'password123';
    await user.save();
    console.log('Admin password reset to password123');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error resetting password:', err.message || err);
    process.exit(1);
  }
})();
