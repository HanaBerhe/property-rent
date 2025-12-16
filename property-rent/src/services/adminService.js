// Admin Service - Handles administrative functions like user management

import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = 'users';

// Get all users
export const getAllUsers = async () => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users = usersJson ? JSON.parse(usersJson) : {};
    
    // Convert object to array
    return Object.values(users);
  } catch (error) {
    console.error('Error getting all users:', error);
    throw error;
  }
};

// Update user role
export const updateUserRole = async (userId, newRole) => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users = usersJson ? JSON.parse(usersJson) : {};
    
    // Find user by ID and update role
    const userEntries = Object.entries(users);
    const userIndex = userEntries.findIndex(([key, user]) => user.id === userId);
    
    if (userIndex !== -1) {
      const [userKey, user] = userEntries[userIndex];
      users[userKey] = {
        ...user,
        role: newRole
      };
      
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      return users[userKey];
    } else {
      throw new Error('User not found');
    }
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

// Delete user
export const deleteUser = async (userId) => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users = usersJson ? JSON.parse(usersJson) : {};
    
    // Find user by ID and remove
    const userEntries = Object.entries(users);
    const userIndex = userEntries.findIndex(([key, user]) => user.id === userId);
    
    if (userIndex !== -1) {
      const [userKey] = userEntries[userIndex];
      delete users[userKey];
      
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      return true;
    } else {
      throw new Error('User not found');
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

// Get system statistics
export const getSystemStats = async () => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users = usersJson ? JSON.parse(usersJson) : {};
    
    const userList = Object.values(users);
    
    const stats = {
      totalUsers: userList.length,
      lessees: userList.filter(user => user.role === 'Lessee').length,
      lessors: userList.filter(user => user.role === 'Lessor').length,
      admins: userList.filter(user => user.role === 'Admin').length,
    };
    
    return stats;
  } catch (error) {
    console.error('Error getting system stats:', error);
    throw error;
  }
};