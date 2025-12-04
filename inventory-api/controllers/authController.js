const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { getDBStatus, inMemoryUsers } = require('../config/db');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// Helper to check if DB is connected
const isDatabaseConnected = () => {
  return getDBStatus();
};

// Helper to create user object
const createUserObject = (userData) => {
  return {
    _id: userData._id || `user_${userData.username}`,
    username: userData.username,
    email: userData.email,
    firstName: userData.firstName,
    lastName: userData.lastName,
    role: userData.role || 'user'
  };
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;

    // Validation
    if (!username || !email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: username, email, password, firstName, lastName'
      });
    }

    // Email format validation
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    // Password length validation
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    const emailLower = email.toLowerCase().trim();
    const usernameLower = username.toLowerCase().trim();

    // Check if database is connected
    if (isDatabaseConnected()) {
      try {
        // Use database
        let existingUser;
        try {
          existingUser = await User.findOne({
            $or: [{ email: emailLower }, { username: usernameLower }]
          });
        } catch (dbError) {
          console.error('Database query error, falling back to in-memory:', dbError.message);
          // Fall back to in-memory if database query fails
          throw dbError;
        }

        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: existingUser.email === emailLower 
              ? 'Email already registered' 
              : 'Username already taken'
          });
        }

        // Create user in database
        const user = await User.create({
          username: username.trim(),
          email: emailLower,
          password,
          firstName: firstName.trim(),
          lastName: lastName.trim()
        });

        const token = generateToken(user._id);

        res.status(201).json({
          success: true,
          message: 'User registered successfully',
          data: {
            user: createUserObject(user),
            token
          }
        });
      } catch (dbQueryError) {
        // Database query failed, fall back to in-memory
        console.log('Database unavailable, using in-memory storage for registration');
        // Check for existing user in memory
        const existingUser = Array.from(inMemoryUsers.values()).find(u => 
          u.email === emailLower || u.username === usernameLower
        );

        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: existingUser.email === emailLower 
              ? 'Email already registered' 
              : 'Username already taken'
          });
        }

        // Create user in memory
        const userId = `user_${username.toLowerCase()}_${Date.now()}`;
        const newUser = {
          _id: userId,
          username: username.trim(),
          email: emailLower,
          password, // Store plain password in demo mode
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          role: 'user'
        };

        inMemoryUsers.set(userId, newUser);

        const token = generateToken(userId);

        res.status(201).json({
          success: true,
          message: 'User registered successfully (Demo Mode)',
          data: {
            user: createUserObject(newUser),
            token
          }
        });
      }
    } else {
      // Use in-memory storage
      // Check for existing user in memory
      const existingUser = Array.from(inMemoryUsers.values()).find(u => 
        u.email === emailLower || u.username === usernameLower
      );

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: existingUser.email === emailLower 
            ? 'Email already registered' 
            : 'Username already taken'
        });
      }

      // Create user in memory
      const userId = `user_${username.toLowerCase()}_${Date.now()}`;
      const newUser = {
        _id: userId,
        username: username.trim(),
        email: emailLower,
        password, // Store plain password in demo mode
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        role: 'user'
      };

      inMemoryUsers.set(userId, newUser);

      const token = generateToken(userId);

      res.status(201).json({
        success: true,
        message: 'User registered successfully (Demo Mode)',
        data: {
          user: createUserObject(newUser),
          token
        }
      });
    }
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error registering user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password'
      });
    }

    const emailLower = email.toLowerCase();

    // Try database first
    if (isDatabaseConnected()) {
      try {
        // Use database
        let user;
        try {
          user = await User.findOne({ email: emailLower }).select('+password');
        } catch (dbError) {
          console.error('Database query error, falling back to in-memory:', dbError.message);
          // Fall back to in-memory if database query fails
          throw dbError;
        }

        if (!user) {
          return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
          });
        }

        // Check if user is active
        if (!user.isActive) {
          return res.status(401).json({
            success: false,
            message: 'Your account has been deactivated. Please contact support.'
          });
        }

        // Check password
        let isMatch;
        try {
          isMatch = await user.comparePassword(password);
        } catch (err) {
          return res.status(500).json({
            success: false,
            message: 'Error validating credentials'
          });
        }

        if (!isMatch) {
          return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
          });
        }

        // Update last login
        try {
          user.lastLogin = new Date();
          await user.save();
        } catch (err) {
          console.error('Error updating lastLogin:', err);
        }

        const token = generateToken(user._id);

        res.status(200).json({
          success: true,
          message: 'Login successful',
          data: {
            user: createUserObject(user),
            token
          }
        });
      } catch (dbQueryError) {
        // Database query failed, fall back to in-memory
        console.log('Database unavailable, using in-memory storage');
        const user = Array.from(inMemoryUsers.values()).find(u => u.email === emailLower);

        if (!user) {
          return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
          });
        }

        if (user.password !== password) {
          return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
          });
        }

        const token = generateToken(user._id);

        res.status(200).json({
          success: true,
          message: 'Login successful (Demo Mode)',
          data: {
            user: createUserObject(user),
            token
          }
        });
      }
    } else {
      // Use in-memory storage (demo mode)
      const user = Array.from(inMemoryUsers.values()).find(u => u.email === emailLower);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Simple password check for demo
      if (user.password !== password) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      const token = generateToken(user._id);

      res.status(200).json({
        success: true,
        message: 'Login successful (Demo Mode)',
        data: {
          user: createUserObject(user),
          token
        }
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error logging in',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    let user;

    if (isDatabaseConnected()) {
      user = await User.findById(req.user._id);
    } else {
      user = inMemoryUsers.get(req.user._id);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: createUserObject(user)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};