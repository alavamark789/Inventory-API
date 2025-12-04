import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      const storedUser = authService.getStoredUser();
      const token = authService.isAuthenticated();
      
      if (storedUser && token) {
        try {
          // Verify token is still valid by calling /me endpoint
          const response = await authService.getCurrentUser();
          if (response.success && response.data) {
            setUser(response.data);
            setIsAuthenticated(true);
          } else {
            // Token is invalid or response failed - logout
            authService.logout();
            setIsAuthenticated(false);
            setUser(null);
          }
        } catch (error) {
          // If we have stored user data, assume they're still logged in
          // Only clear if it's a genuine auth error
          if (error.response?.status === 401) {
            authService.logout();
            setIsAuthenticated(false);
            setUser(null);
          } else {
            // For other errors (network, etc), trust the stored user
            setUser(storedUser);
            setIsAuthenticated(true);
          }
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      // Trim and validate inputs
      const trimmedCreds = {
        email: credentials.email?.trim().toLowerCase() || '',
        password: credentials.password || ''
      };

      if (!trimmedCreds.email || !trimmedCreds.password) {
        return {
          success: false,
          message: 'Email and password are required'
        };
      }

      const response = await authService.login(trimmedCreds);
      if (response.success) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: response.message || 'Login failed' };
    } catch (error) {
      let message = 'Login failed';
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      return { success: false, message };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      // Validate all fields
      if (!userData.username?.trim()) {
        return { success: false, message: 'Username is required' };
      }
      if (!userData.email?.trim()) {
        return { success: false, message: 'Email is required' };
      }
      if (!userData.firstName?.trim()) {
        return { success: false, message: 'First name is required' };
      }
      if (!userData.lastName?.trim()) {
        return { success: false, message: 'Last name is required' };
      }
      if (!userData.password) {
        return { success: false, message: 'Password is required' };
      }
      if (userData.password.length < 6) {
        return { success: false, message: 'Password must be at least 6 characters' };
      }

      // Trim and normalize input
      const cleanedData = {
        username: userData.username.trim(),
        email: userData.email.trim().toLowerCase(),
        firstName: userData.firstName.trim(),
        lastName: userData.lastName.trim(),
        password: userData.password
      };

      const response = await authService.register(cleanedData);
      if (response.success) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: response.message || 'Registration failed' };
    } catch (error) {
      let message = 'Registration failed';
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      return { success: false, message };
    }
  };

  // Logout function
  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};