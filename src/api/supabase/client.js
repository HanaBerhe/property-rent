import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Supabase Configuration
// Replace these with your actual Supabase project credentials
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

// DEBUG LOGGING
console.log('--- SUPABASE CONFIGURATION DEBUG ---');
console.log('Processed Env URL:', process.env.EXPO_PUBLIC_SUPABASE_URL);
console.log('Active SUPABASE_URL:', SUPABASE_URL);
console.log('Active Key Length:', SUPABASE_ANON_KEY ? SUPABASE_ANON_KEY.length : 0);
console.log('------------------------------------');

// Check if credentials are configured
const isConfigured =
  SUPABASE_URL !== 'https://placeholder.supabase.co' &&
  SUPABASE_ANON_KEY !== 'placeholder-key' &&
  !SUPABASE_URL.includes('YOUR_SUPABASE_URL') &&
  !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');

if (!isConfigured) {
  console.warn('⚠️ Supabase credentials not configured. Please update your .env file.');
  console.warn('Get credentials from: https://app.supabase.com/project/_/settings/api');
}

// Create Supabase client with AsyncStorage for session persistence
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: false, // DEBUG: Disabled persistence to rule out cache issues
    detectSessionInUrl: false,
  },
});

// Export configuration status
export const isSupabaseConfigured = isConfigured;

// Helper function to get current session
export const getCurrentSession = async () => {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) {
    console.error('Error getting session:', error);
    return null;
  }
  return session;
};

// Helper function to get current user
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) {
    console.error('Error getting user:', error);
    return null;
  }
  return user;
};

export default supabase;
