import AsyncStorage from '@react-native-async-storage/async-storage';

// Simple in-memory storage for demo purposes
// In a real app, this would connect to a backend API

// User roles
const USER_ROLES = {
  LESSEE: 'Lessee',
  LESSOR: 'Lessor',
  ADMIN: 'Admin'
};

const USERS_KEY = 'users';
const CURRENT_USER_KEY = 'currentUser';

// Initialize with some sample users (without auto-login)
const initializeUsers = async () => {
  try {
    // Check if users already exist
    const existingUsers = await AsyncStorage.getItem(USERS_KEY);
    if (existingUsers) {
      return; // Don't reinitialize if users already exist
    }
    
    // Initialize with sample users only if no users exist
    const initialUsers = {
      'demo@example.com': {
        id: 1,
        email: 'demo@example.com',
        password: 'demo123', // Sample password (was previously 6 digits)
        fullName: 'Demo User',
        avatar: 'DU',
        memberSince: 'May 2023',
        role: 'Lessee'
      },
      'admin@example.com': {
        id: 2,
        email: 'admin@example.com',
        password: 'admin123', // Sample password (was previously 6 digits)
        fullName: 'Admin User',
        avatar: 'AU',
        memberSince: 'January 2023',
        role: 'Admin'
      }
    };
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(initialUsers));
  } catch (error) {
    console.error('Error initializing users:', error);
  }
};

// Register a new user
export const registerUser = async (userData) => {
  try {
    console.log('Registering user with data:', userData);
    
    // Check if users already exist
    const existingUsers = await AsyncStorage.getItem(USERS_KEY);
    console.log('Existing users:', existingUsers);
    
    // We don't need to call initializeUsers here since we're registering a new user
    
    const { email, password, fullName, role } = userData;
    
    // Parse existing users or create empty object
    const users = existingUsers ? JSON.parse(existingUsers) : {};
    console.log('Current users list:', users);
    
    // Check if user already exists
    if (users[email]) {
      console.log('User already exists with email:', email);
      throw new Error('User with this email already exists');
    }
    
    // Create new user
    const newUser = {
      id: Date.now(), // Simple ID generation
      email,
      password, // In a real app, this would be hashed
      fullName,
      avatar: fullName ? fullName.charAt(0).toUpperCase() : email.charAt(0).toUpperCase(),
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      role: role || 'Lessee' // Use provided role or default to Lessee
    };
    
    console.log('Creating new user:', newUser);
    users[email] = newUser;
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    console.log('User saved successfully');
    
    // Don't automatically save as current user - let user login manually
    // This ensures the app starts in logged-out state
    
    return { success: true, user: newUser };
  } catch (error) {
    console.error('Registration error:', error);
    return { success: false, error: error.message };
  }
};

// Login user
export const loginUser = async (email, password) => {
  try {
    // Only initialize users if no users exist
    const existingUsers = await AsyncStorage.getItem(USERS_KEY);
    if (!existingUsers) {
      await initializeUsers();
    }
    
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users = usersJson ? JSON.parse(usersJson) : {};
    
    const user = users[email];
    
    if (!user) {
      // More helpful error message when user doesn't exist
      throw new Error('Account does not exist. Please sign up to create an account.');
    }
    
    if (user.password !== password) {
      throw new Error('Incorrect email or password. Please try again.');
    }
    
    // Save current user
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    
    return { success: true, user };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: error.message };
  }
};

// Get current user
export const getCurrentUser = async () => {
  try {
    const userJson = await AsyncStorage.getItem(CURRENT_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

// Logout user
export const logoutUser = async () => {
  try {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
    return { success: true };
  } catch (error) {
    console.error('Error logging out:', error);
    return { success: false, error: error.message };
  }
};

// Check if user is authenticated
export const isAuthenticated = async () => {
  try {
    const user = await getCurrentUser();
    return !!user;
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
};

// Check user roles
export const isLessee = (user) => {
  return user && user.role === USER_ROLES.LESSEE;
};

export const isLessor = (user) => {
  return user && user.role === USER_ROLES.LESSOR;
};

export const isAdmin = (user) => {
  return user && user.role === USER_ROLES.ADMIN;
};

export const getUserRole = (user) => {
  return user ? user.role : null;
};