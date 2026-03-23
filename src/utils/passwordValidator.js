/**
 * Password Validation Utility
 * Validates password strength and provides feedback
 */

export const validatePasswordStrength = (password) => {
  if (!password) {
    return {
      isValid: false,
      strengthText: 'No Password',
      percentage: 0,
      color: '#9E9E9E',
      feedback: 'Enter a password',
    };
  }

  let strength = 0;
  const feedback = [];

  // Length check
  if (password.length >= 8) {
    strength += 25;
  } else if (password.length >= 6) {
    strength += 15;
    feedback.push('Use 8+ characters');
  } else {
    feedback.push('Too short (min 6)');
  }

  // Uppercase check
  if (/[A-Z]/.test(password)) {
    strength += 20;
  } else {
    feedback.push('Add uppercase letter');
  }

  // Lowercase check
  if (/[a-z]/.test(password)) {
    strength += 20;
  } else {
    feedback.push('Add lowercase letter');
  }

  // Number check
  if (/\d/.test(password)) {
    strength += 20;
  } else {
    feedback.push('Add a number');
  }

  // Special character check
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    strength += 15;
  } else {
    feedback.push('Add special character');
  }

  // Determine strength level
  let strengthText = '';
  let color = '';
  let isValid = false;

  if (strength < 40) {
    strengthText = 'Weak';
    color = '#F44336';
    isValid = false;
  } else if (strength < 60) {
    strengthText = 'Fair';
    color = '#FF9800';
    isValid = password.length >= 6;
  } else if (strength < 80) {
    strengthText = 'Good';
    color = '#FFC107';
    isValid = true;
  } else {
    strengthText = 'Strong';
    color = '#4CAF50';
    isValid = true;
  }

  return {
    isValid,
    strengthText,
    percentage: strength,
    color,
    feedback: feedback.length > 0 ? feedback.join(', ') : 'Great password!',
  };
};

/**
 * Validate password meets minimum requirements
 */
export const isPasswordValid = (password) => {
  if (!password || password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' };
  }

  return { valid: true, message: '' };
};

/**
 * Check if passwords match
 */
export const doPasswordsMatch = (password, confirmPassword) => {
  if (!confirmPassword) {
    return { match: false, message: 'Please confirm your password' };
  }

  if (password !== confirmPassword) {
    return { match: false, message: 'Passwords do not match' };
  }

  return { match: true, message: '' };
};

export default {
  validatePasswordStrength,
  isPasswordValid,
  doPasswordsMatch,
};
