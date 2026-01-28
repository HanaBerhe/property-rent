// Legacy authService - now uses Supabase backend
// This file exists for backward compatibility with existing code

import { 
  registerUser as supabaseRegister,
  loginUser as supabaseLogin,
  logoutUser as supabaseLogout,
  getCurrentAuthUser as supabaseGetCurrentUser
} from '../api/supabase/auth.service';

// Re-export Supabase functions with legacy names
export const registerUser = supabaseRegister;
export const loginUser = supabaseLogin;
export const logoutUser = supabaseLogout;

export const getCurrentUser = async () => {
  const result = await supabaseGetCurrentUser();
  return result ? result.profile : null;
};

export const isAuthenticated = async () => {
  const user = await getCurrentUser();
  return !!user;
};

// Role checking functions
export const isLessee = (user) => {
  return user && user.role === 'customer';
};

export const isLessor = (user) => {
  return user && user.role === 'vendor';
};

export const isAdmin = (user) => {
  return user && user.role === 'admin';
};

export const getUserRole = (user) => {
  return user ? user.role : null;
};
