// Simple authentication demo without React Native dependencies
const fs = require('fs').promises;
const path = require('path');

// Simple in-memory storage for demo purposes
let users = {};
let currentUser = null;

// Initialize with some sample users
const initializeUsers = async () => {
  try {
    // In a real app, this would load from a file or database
    if (Object.keys(users).length === 0) {
      users = {
        'demo@example.com': {
          id: 1,
          email: 'demo@example.com',
          password: 'demo123',
          fullName: 'Demo User',
          avatar: 'DU',
          memberSince: 'May 2023',
          role: 'Property Owner & Customer'
        }
      };
    }
  } catch (error) {
    console.error('Error initializing users:', error);
  }
};

// Register a new user
const registerUser = async (userData) => {
  try {
    await initializeUsers();
    
    const { email, password, fullName } = userData;
    
    // Check if user already exists
    if (users[email]) {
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
      role: 'Property Owner & Customer'
    };
    
    users[email] = newUser;
    
    return { success: true, user: newUser };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Login user
const loginUser = async (email, password) => {
  try {
    await initializeUsers();
    
    const user = users[email];
    
    if (!user) {
      throw new Error('User not found. Please check your email.');
    }
    
    if (user.password !== password) {
      throw new Error('Incorrect password. Please try again.');
    }
    
    // Save current user
    currentUser = user;
    
    return { success: true, user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get current user
const getCurrentUser = async () => {
  try {
    return currentUser;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

// Logout user
const logoutUser = async () => {
  try {
    currentUser = null;
    return { success: true };
  } catch (error) {
    console.error('Error logging out:', error);
    return { success: false, error: error.message };
  }
};

// Test the authentication system
async function testAuth() {
  console.log('Testing Authentication System');
  console.log('==========================');
  
  // Test registration
  console.log('\n1. Testing User Registration:');
  const registerResult = await registerUser({
    email: 'test@example.com',
    password: 'password123',
    fullName: 'Test User'
  });
  
  console.log('   Registration Result:', registerResult.success ? 'SUCCESS' : 'FAILED');
  if (registerResult.success) {
    console.log('   Registered User:', registerResult.user.fullName);
  } else {
    console.log('   Error:', registerResult.error);
  }
  
  // Test login
  console.log('\n2. Testing User Login:');
  const loginResult = await loginUser('test@example.com', 'password123');
  console.log('   Login Result:', loginResult.success ? 'SUCCESS' : 'FAILED');
  if (loginResult.success) {
    console.log('   Logged in as:', loginResult.user.fullName);
  } else {
    console.log('   Error:', loginResult.error);
  }
  
  // Test invalid login
  console.log('\n3. Testing Invalid Login (wrong password):');
  const invalidLoginResult = await loginUser('test@example.com', 'wrongpassword');
  console.log('   Invalid Login Result:', invalidLoginResult.success ? 'SUCCESS' : 'FAILED');
  if (!invalidLoginResult.success) {
    console.log('   Error:', invalidLoginResult.error);
  }
  
  // Test duplicate registration
  console.log('\n4. Testing Duplicate Registration:');
  const duplicateRegisterResult = await registerUser({
    email: 'test@example.com',
    password: 'anotherpassword',
    fullName: 'Another User'
  });
  console.log('   Duplicate Registration Result:', duplicateRegisterResult.success ? 'SUCCESS' : 'FAILED');
  if (!duplicateRegisterResult.success) {
    console.log('   Error:', duplicateRegisterResult.error);
  }
  
  // Test login with demo user
  console.log('\n5. Testing Login with Demo User:');
  const demoLoginResult = await loginUser('demo@example.com', 'demo123');
  console.log('   Demo Login Result:', demoLoginResult.success ? 'SUCCESS' : 'FAILED');
  if (demoLoginResult.success) {
    console.log('   Logged in as:', demoLoginResult.user.fullName);
    console.log('   Member since:', demoLoginResult.user.memberSince);
    console.log('   Role:', demoLoginResult.user.role);
  }
  
  console.log('\n==========================');
  console.log('Authentication System Test Complete');
}

// Run the test
testAuth().catch(console.error);