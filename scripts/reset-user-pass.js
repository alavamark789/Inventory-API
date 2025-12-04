const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/../.env' });
const User = require('../models/User');

async function run() {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!uri) throw new Error('MONGODB_URI not set');
    await mongoose.connect(uri);

    const arg = process.argv[2];
    const newPass = process.argv[3] || 'password123';
    if (!arg) {
      console.error('Usage: node reset-user-pass.js <username|email> [newPassword]');
      process.exit(1);
    }

    const query = arg.includes('@') ? { email: arg } : { username: arg };
    const user = await User.findOne(query);
    if (!user) {
      console.error('User not found for', arg);
      await mongoose.disconnect();
      process.exit(2);
    }

    user.password = newPass;
    await user.save();
    console.log(`Password for ${user.username} (${user.email}) set to: ${newPass}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error resetting password:', err.message || err);
    process.exit(1);
  }
}

run();
