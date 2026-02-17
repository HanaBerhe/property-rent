import { supabase } from './client';

/**
 * Supabase Authentication Service for Ethioz Rental Platform
 * Handles user registration, login, logout, and profile management
 */

// ============================================
// AUTHENTICATION
// ============================================

/**
 * Register a new user with email or phone number
 * @param {Object} userData - User registration data
 * @param {string} userData.email - Email address (optional if phone provided)
 * @param {string} userData.phone - Phone number (optional if email provided)
 * @param {string} userData.password - User password
 * @param {string} userData.fullName - User's full name
 * @param {string} userData.role - User role (customer, vendor, corporate)
 * @param {Object} userData.additionalData - Additional profile data
 */
export const registerUser = async (userData) => {
  try {
    const { email, phone, password, fullName, role = 'customer', additionalData = {} } = userData;

    // Use email if provided, otherwise use phone
    const authEmail = email || phone;

    if (!authEmail) {
      throw new Error('Either email or phone number is required');
    }

    console.log('Auth service: Attempting registration...');

    // 1. Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: authEmail,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
        },
      },
    });

    if (authError) {
      console.error('Auth service: Registration error:', authError);

      // Provide user-friendly error messages
      let userMessage = authError.message;

      if (authError.message.includes('already registered')) {
        userMessage = 'This email is already registered';
      } else if (authError.message.includes('password')) {
        userMessage = 'Password must be at least 6 characters';
      } else if (authError.message.includes('network') || authError.message.includes('fetch')) {
        userMessage = 'Network error. Please check your connection';
      }

      throw new Error(userMessage);
    }

    console.log('Auth service: User created, checking/creating profile...');

    // 2. Check if profile already exists (might be created by trigger)
    let profile;
    const { data: existingProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (existingProfile) {
      console.log('Auth service: Profile already exists (created by trigger)');
      profile = existingProfile;

      // Update profile with additional data if provided
      if (phone || additionalData.businessName || additionalData.city) {
        const { data: updatedProfile, error: updateError } = await supabase
          .from('profiles')
          .update({
            phone: phone || null,
            business_name: additionalData.businessName || null,
            business_license: additionalData.businessLicense || null,
            tin_number: additionalData.tinNumber || null,
            city: additionalData.city || null,
            region: additionalData.region || null,
            address: additionalData.address || null,
            is_corporate: role === 'corporate',
            company_name: additionalData.companyName || null,
          })
          .eq('id', authData.user.id)
          .select()
          .single();

        if (!updateError && updatedProfile) {
          profile = updatedProfile;
        }
      }
    } else {
      // Profile doesn't exist, try to create it
      console.log('Auth service: Creating profile...');
      const { data: newProfile, error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: authData.user.id,
            role,
            full_name: fullName,
            phone: phone || null,
            email: email || null,
            business_name: additionalData.businessName || null,
            business_license: additionalData.businessLicense || null,
            tin_number: additionalData.tinNumber || null,
            city: additionalData.city || null,
            region: additionalData.region || null,
            address: additionalData.address || null,
            is_corporate: role === 'corporate',
            company_name: additionalData.companyName || null,
          },
        ])
        .select()
        .single();

      if (profileError) {
        console.error('Auth service: Profile creation error:', profileError);

        // If email confirmation is required, profile creation will fail
        // But the account is still created, so we return partial success
        if (profileError.code === '42501') {
          console.warn('Auth service: Profile creation blocked by RLS (email confirmation required)');
          return {
            success: true,
            user: authData.user,
            profile: null,
            message: 'Account created. Please check your email to confirm your account.',
            requiresEmailConfirmation: true,
          };
        }

        throw new Error('Account created but profile setup failed');
      }

      profile = newProfile;
    }

    console.log('Auth service: Registration successful');

    return {
      success: true,
      user: authData.user,
      profile,
      message: 'Registration successful',
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      error: error.message || 'Registration failed',
    };
  }
};

/**
 * Login user with email/phone and password
 * @param {string} emailOrPhone - Email address or phone number
 * @param {string} password - User password
 */
export const loginUser = async (emailOrPhone, password) => {
  try {
    console.log('Auth service: Attempting login...');

    // DEBUG: Log credentials details
    console.log('DEBUG: Login Input Details:', {
      emailOrPhone: emailOrPhone,
      emailType: typeof emailOrPhone,
      emailLength: emailOrPhone ? emailOrPhone.length : 0,
      passwordLength: password ? password.length : 0,
      hasWhitespace: /\s/.test(emailOrPhone),
      encodedEmail: encodeURIComponent(emailOrPhone)
    });

    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailOrPhone.trim(), // Ensure trim is applied
      password,
    });

    if (error) {
      console.error('Auth service: Login error:', error);

      // Provide user-friendly error messages
      let userMessage = error.message;

      if (error.message.includes('Invalid login credentials')) {
        userMessage = 'Invalid email or password';
      } else if (error.message.includes('Email not confirmed')) {
        userMessage = 'Please confirm your email address';
      } else if (error.message.includes('network') || error.message.includes('fetch')) {
        userMessage = 'Network error. Please check your connection';
      }

      throw new Error(userMessage);
    }

    console.log('Auth service: Login successful, fetching profile...');

    // Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      console.error('Auth service: Profile fetch error:', profileError);
      throw new Error('Could not load user profile');
    }

    console.log('Auth service: Profile loaded successfully');

    return {
      success: true,
      user: data.user,
      profile,
      session: data.session,
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: error.message || 'Login failed',
    };
  }
};

/**
 * Login with phone OTP (Production method)
 * Step 1: Send OTP
 */
export const sendPhoneOTP = async (phone) => {
  try {
    const { data, error } = await supabase.auth.signInWithOtp({
      phone,
    });

    if (error) throw error;

    return {
      success: true,
      message: 'OTP sent successfully',
    };
  } catch (error) {
    console.error('OTP send error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Login with phone OTP (Production method)
 * Step 2: Verify OTP
 */
export const verifyPhoneOTP = async (phone, token) => {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });

    if (error) throw error;

    // Fetch or create profile
    let profile = await getProfile(data.user.id);

    if (!profile) {
      // Create profile if doesn't exist (first-time login)
      const { data: newProfile, error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: data.user.id,
            phone,
            full_name: '', // User will complete profile later
            role: 'customer',
          },
        ])
        .select()
        .single();

      if (profileError) throw profileError;
      profile = newProfile;
    }

    return {
      success: true,
      user: data.user,
      profile,
      session: data.session,
    };
  } catch (error) {
    console.error('OTP verification error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Logout current user
 */
export const logoutUser = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    return {
      success: true,
      message: 'Logged out successfully',
    };
  } catch (error) {
    console.error('Logout error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get current authenticated user
 */
export const getCurrentAuthUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;

    if (!user) return null;

    // Fetch profile
    const profile = await getProfile(user.id);

    return {
      success: true,
      user,
      profile,
    };
  } catch (error) {
    console.error('Get current user error:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return !!session;
  } catch (error) {
    console.error('Auth check error:', error);
    return false;
  }
};

// ============================================
// PROFILE MANAGEMENT
// ============================================

/**
 * Get user profile by ID
 */
export const getProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Get profile error:', error);
    return null;
  }
};

/**
 * Update user profile
 */
export const updateProfile = async (userId, updates) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      profile: data,
    };
  } catch (error) {
    console.error('Update profile error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update user password
 */
export const updatePassword = async (newPassword) => {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;

    return {
      success: true,
      message: 'Password updated successfully',
    };
  } catch (error) {
    console.error('Update password error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Request password reset email
 * @param {string} email - User's email address
 */
export const resetPasswordRequest = async (email) => {
  try {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;

    return {
      success: true,
      message: 'Password reset email sent. Please check your inbox.',
    };
  } catch (error) {
    console.error('Password reset request error:', error);

    // Don't reveal if email exists or not for security
    return {
      success: true,
      message: 'If an account exists with this email, you will receive a password reset link.',
    };
  }
};

/**
 * Reset password (called after user clicks reset link)
 * @param {string} newPassword - New password
 */
export const resetPassword = async (newPassword) => {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;

    return {
      success: true,
      message: 'Password has been reset successfully',
    };
  } catch (error) {
    console.error('Password reset error:', error);
    return {
      success: false,
      error: error.message || 'Failed to reset password',
    };
  }
};

/**
 * Resend verification email
 * @param {string} email - User's email address
 */
export const resendVerificationEmail = async (email) => {
  try {
    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
    });

    if (error) throw error;

    return {
      success: true,
      message: 'Verification email sent. Please check your inbox.',
    };
  } catch (error) {
    console.error('Resend verification error:', error);
    return {
      success: false,
      error: error.message || 'Failed to resend verification email',
    };
  }
};

// ============================================
// ROLE CHECKS
// ============================================

export const isAdmin = (profile) => {
  return profile && profile.role === 'admin';
};

export const isVendor = (profile) => {
  return profile && profile.role === 'vendor';
};

export const isCustomer = (profile) => {
  return profile && profile.role === 'customer';
};

export const isCorporate = (profile) => {
  return profile && profile.role === 'corporate';
};

export const isSupport = (profile) => {
  return profile && profile.role === 'support';
};

export const getUserRole = (profile) => {
  return profile ? profile.role : null;
};

// ============================================
// AUTH STATE LISTENER
// ============================================

/**
 * Listen to auth state changes
 * @param {Function} callback - Callback function to handle auth state changes
 */
export const onAuthStateChange = (callback) => {
  return supabase.auth.onAuthStateChange(async (event, session) => {
    if (session?.user) {
      const profile = await getProfile(session.user.id);
      callback(event, { ...session.user, profile }, session);
    } else {
      callback(event, null, null);
    }
  });
};

export default {
  registerUser,
  loginUser,
  sendPhoneOTP,
  verifyPhoneOTP,
  logoutUser,
  getCurrentAuthUser,
  isAuthenticated,
  getProfile,
  updateProfile,
  updatePassword,
  resetPasswordRequest,
  resetPassword,
  resendVerificationEmail,
  isAdmin,
  isVendor,
  isCustomer,
  isCorporate,
  isSupport,
  getUserRole,
  onAuthStateChange,
};
