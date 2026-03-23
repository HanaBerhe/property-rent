import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentAuthUser, loginUser, logoutUser } from '../api/supabase/auth.service';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial load
    const loadUser = async () => {
      try {
        const authUser = await getCurrentAuthUser();
        if (authUser && authUser.profile) {
          // Normalize structure to match what screens expect: userInfo
          // Assuming authUser contains Supabase user props, and authUser.profile contains DB props
          const userInfo = {
             id: authUser.id,
             email: authUser.email,
             ...authUser.profile
          };
          setUser(userInfo);
        } else {
             setUser(null);
        }
      } catch (error) {
        console.error("Auth initialization failed:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    
    loadUser();
  }, []);

  const signIn = async (email, password) => {
    setLoading(true);
    try {
      const result = await loginUser(email, password);
      if (result.success && result.profile) {
         const userInfo = {
             id: result.user.id,
             email: result.user.email,
             ...result.profile
         };
        setUser(userInfo);
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await logoutUser();
      setUser(null);
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateUserProfile = (newData) => {
      setUser(prev => ({...prev, ...newData}));
  };

  // Alias for legacy compatibility
  const userInfo = user;

  return (
    <AuthContext.Provider value={{ 
        user, 
        userInfo, 
        loading, 
        signIn, 
        signOut,
        updateUserProfile 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
