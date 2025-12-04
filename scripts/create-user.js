const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');
const { inMemoryUsers } = require('../config/db');

dotenv.config();

const createUser = async () => {
  try {
    // Connection options
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/Inventroy';
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      retryWrites: true,
      w: 'majority',
      ssl: true,
      tlsInsecure: true,
      maxPoolSize: 10
    };

    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(uri, options);
    console.log('✅ MongoDB Connected');

    const userData = {
      username: 'alavamark10',
      email: 'alavamark10@gmail.com',
      password: 'alava789',
      firstName: 'Alava',
      lastName: 'Mark',
      role: 'user'
    };

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email: userData.email }, { username: userData.username }] 
    });

    if (existingUser) {
      console.log('❌ User already exists with email or username');
      await mongoose.connection.close();
      return;
    }

    // Create and save user
    const user = new User(userData);
    await user.save();

    console.log('✅ User created successfully in MongoDB');
    console.log('📋 User Details:');
    console.log(`  Email: ${userData.email}`);
    console.log(`  Username: ${userData.username}`);
    console.log(`  Name: ${userData.firstName} ${userData.lastName}`);
    console.log(`  Role: ${userData.role}`);

    await mongoose.connection.close();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('❌ Error creating user:', error.message);
    
    // Fallback to in-memory storage
    console.log('📝 Saving to in-memory storage as fallback...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('alava789', salt);
    
    inMemoryUsers['alavamark10@gmail.com'] = {
      _id: `user_alavamark10@gmail.com`,
      username: 'alavamark10',
      email: 'alavamark10@gmail.com',
      password: hashedPassword,
      firstName: 'Alava',
      lastName: 'Mark',
      role: 'user'
    };

    console.log('✅ User created in in-memory storage');
    console.log('📋 User Details:');
    console.log(`  Email: alavamark10@gmail.com`);
    console.log(`  Username: alavamark10`);
    console.log(`  Name: Alava Mark`);
    console.log(`  Role: user`);

    process.exit(0);
  }
};

createUser();
