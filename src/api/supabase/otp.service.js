import { supabase } from './client';

/**
 * OTP Verification Service
 * Handles OTP generation, verification, and registration flow
 */

// ============================================
// OTP OPERATIONS
// ============================================

/**
 * Send OTP to phone or email
 * @param {string} contact - Phone number or email
 * @param {string} purpose - 'registration', 'login', 'password_reset'
 */
export const sendOTP = async (contact, purpose = 'registration') => {
  try {
    console.log('OTP Service: Sending OTP to', contact);

    // Call the resend_otp function
    const { data, error } = await supabase.rpc('resend_otp', {
      p_contact: contact,
      p_purpose: purpose,
    });

    if (error) {
      console.error('OTP Service: Error sending OTP:', error);
      throw error;
    }

    if (!data || data.length === 0) {
      throw new Error('Failed to generate OTP');
    }

    const result = data[0];

    if (!result.success) {
      throw new Error(result.message || 'Failed to send OTP');
    }

    console.log('OTP Service: OTP sent successfully');

    // In development, return the OTP code for testing
    // In production, this should be sent via SMS/Email service
    return {
      success: true,
      message: result.message,
      // Only include OTP in development
      ...(process.env.NODE_ENV === 'development' && { otpCode: result.otp_code }),
    };
  } catch (error) {
    console.error('Send OTP error:', error);
    return {
      success: false,
      error: error.message || 'Failed to send OTP',
    };
  }
};

/**
 * Verify OTP code
 * @param {string} contact - Phone number or email
 * @param {string} otpCode - OTP code to verify
 * @param {string} purpose - 'registration', 'login', 'password_reset'
 */
export const verifyOTP = async (contact, otpCode, purpose = 'registration') => {
  try {
    console.log('OTP Service: Verifying OTP for', contact);

    const { data, error } = await supabase.rpc('verify_otp', {
      p_contact: contact,
      p_otp_code: otpCode,
      p_purpose: purpose,
    });

    if (error) {
      console.error('OTP Service: Error verifying OTP:', error);
      throw error;
    }

    if (!data || data.length === 0) {
      throw new Error('Verification failed');
    }

    const result = data[0];

    if (!result.success) {
      throw new Error(result.message || 'Invalid OTP');
    }

    console.log('OTP Service: OTP verified successfully');

    return {
      success: true,
      message: result.message,
      sessionId: result.session_id,
    };
  } catch (error) {
    console.error('Verify OTP error:', error);
    return {
      success: false,
      error: error.message || 'OTP verification failed',
    };
  }
};

/**
 * Create registration session
 * @param {Object} sessionData - Registration session data
 */
export const createRegistrationSession = async (sessionData) => {
  try {
    const { contact, fullName, role, additionalData, otpVerificationId } = sessionData;

    console.log('OTP Service: Creating registration session');

    const isEmail = contact.includes('@');

    const { data, error } = await supabase
      .from('registration_sessions')
      .insert([
        {
          phone: isEmail ? null : contact,
          email: isEmail ? contact : null,
          full_name: fullName,
          role: role || 'customer',
          additional_data: additionalData || {},
          otp_verification_id: otpVerificationId,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('OTP Service: Error creating session:', error);
      throw error;
    }

    console.log('OTP Service: Session created successfully');

    return {
      success: true,
      session: data,
    };
  } catch (error) {
    console.error('Create registration session error:', error);
    return {
      success: false,
      error: error.message || 'Failed to create registration session',
    };
  }
};

/**
 * Get registration session
 * @param {string} sessionId - Session ID
 */
export const getRegistrationSession = async (sessionId) => {
  try {
    const { data, error } = await supabase
      .from('registration_sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('is_completed', false)
      .single();

    if (error) {
      console.error('OTP Service: Error fetching session:', error);
      throw error;
    }

    if (!data) {
      throw new Error('Session not found or expired');
    }

    // Check if session is expired
    if (new Date(data.expires_at) < new Date()) {
      throw new Error('Session expired');
    }

    return {
      success: true,
      session: data,
    };
  } catch (error) {
    console.error('Get registration session error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch session',
    };
  }
};

/**
 * Complete registration with verified OTP
 * @param {string} sessionId - Registration session ID
 * @param {string} password - User password
 */
export const completeRegistration = async (sessionId, password) => {
  try {
    console.log('OTP Service: Completing registration');

    // Get session data
    const sessionResult = await getRegistrationSession(sessionId);
    if (!sessionResult.success) {
      throw new Error(sessionResult.error);
    }

    const session = sessionResult.session;
    const contact = session.email || session.phone;

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: session.email || `${session.phone}@temp.ethiozrent.com`,
      password,
      phone: session.phone,
      options: {
        data: {
          full_name: session.full_name,
          role: session.role,
        },
        emailRedirectTo: undefined, // Skip email confirmation since OTP is verified
      },
    });

    if (authError) {
      console.error('OTP Service: Auth error:', authError);
      throw authError;
    }

    // Create/update profile
    const profileData = {
      id: authData.user.id,
      role: session.role,
      full_name: session.full_name,
      phone: session.phone,
      email: session.email,
      verification_status: 'verified', // Mark as verified since OTP confirmed
      verified_at: new Date().toISOString(),
      ...session.additional_data,
    };

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .upsert([profileData])
      .select()
      .single();

    if (profileError) {
      console.error('OTP Service: Profile error:', profileError);
      throw profileError;
    }

    // Mark session as completed
    await supabase
      .from('registration_sessions')
      .update({ is_completed: true, completed_at: new Date().toISOString() })
      .eq('id', sessionId);

    console.log('OTP Service: Registration completed successfully');

    return {
      success: true,
      user: authData.user,
      profile,
      message: 'Registration completed successfully',
    };
  } catch (error) {
    console.error('Complete registration error:', error);
    return {
      success: false,
      error: error.message || 'Failed to complete registration',
    };
  }
};

/**
 * Check if contact (phone/email) is already registered
 * @param {string} contact - Phone number or email
 */
export const checkContactAvailability = async (contact) => {
  try {
    const isEmail = contact.includes('@');

    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .eq(isEmail ? 'email' : 'phone', contact)
      .limit(1);

    if (error) {
      console.error('Check availability error:', error);
      return { available: true }; // Assume available on error
    }

    return {
      available: !data || data.length === 0,
      message: data && data.length > 0 ? 'This contact is already registered' : 'Contact is available',
    };
  } catch (error) {
    console.error('Check contact availability error:', error);
    return { available: true };
  }
};

export default {
  sendOTP,
  verifyOTP,
  createRegistrationSession,
  getRegistrationSession,
  completeRegistration,
  checkContactAvailability,
};
