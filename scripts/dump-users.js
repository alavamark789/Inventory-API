const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/../.env' });
const User = require('../models/User');

(async () => {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!uri) throw new Error('MONGODB_URI not set');
    await mongoose.connect(uri);
    const users = await User.find().lean();
    console.log('Users count:', users.length);
    users.forEach(u => console.log({ _id: u._id, email: u.email, username: u.username, role: u.role }));
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error dumping users:', err.message || err);
    process.exit(1);
  }
})();
