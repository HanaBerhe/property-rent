/**
 * Password Validation Utility
 * Provides password strength validation and feedback
 */

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} - { strength: number (0-4), feedback: string, color: string }
 */
export const validatePasswordStrength = (password) => {
  if (!password) {
    return {
      strength: 0,
      feedback: 'Enter a password',
      color: '#d1d5db',
      percentage: 0,
    };
  }

  let strength = 0;
  const feedback = [];

  // Length check
  if (password.length >= 8) {
    strength += 1;
  } else {
    feedback.push('at least 8 characters');
  }

  // Uppercase check
  if (/[A-Z]/.test(password)) {
    strength += 1;
  } else {
    feedback.push('an uppercase letter');
  }

  // Lowercase check
  if (/[a-z]/.test(password)) {
    strength += 1;
  } else {
    feedback.push('a lowercase letter');
  }

  // Number check
  if (/[0-9]/.test(password)) {
    strength += 1;
  } else {
    feedback.push('a number');
  }

  // Special character check
  if (/[^A-Za-z0-9]/.test(password)) {
    strength += 1;
  } else {
    feedback.push('a special character');
  }

  // Determine strength level and color
  let strengthText = '';
  let color = '';
  let percentage = 0;

  if (strength <= 1) {
    strengthText = 'Very Weak';
    color = '#ef4444'; // red
    percentage = 20;
  } else if (strength === 2) {
    strengthText = 'Weak';
    color = '#f97316'; // orange
    percentage = 40;
  } else if (strength === 3) {
    strengthText = 'Fair';
    color = '#eab308'; // yellow
    percentage = 60;
  } else if (strength === 4) {
    strengthText = 'Good';
    color = '#22c55e'; // green
    percentage = 80;
  } else {
    strengthText = 'Strong';
    color = '#16a34a'; // dark green
    percentage = 100;
  }

  const feedbackText = feedback.length > 0 
    ? `Add ${feedback.join(', ')}`
    : 'Strong password!';

  return {
    strength,
    strengthText,
    feedback: feedbackText,
    color,
    percentage,
    isValid: strength >= 3, // At least "Fair" strength
  };
};

/**
 * Get password requirements list
 * @returns {Array} - List of password requirements
 */
export const getPasswordRequirements = () => {
  return [
    'At least 8 characters long',
    'Contains uppercase letter (A-Z)',
    'Contains lowercase letter (a-z)',
    'Contains number (0-9)',
    'Contains special character (!@#$%^&*)',
  ];
};

/**
 * Check if password meets minimum requirements
 * @param {string} password - Password to check
 * @returns {boolean} - True if meets minimum requirements
 */
export const meetsMinimumRequirements = (password) => {
  return password && password.length >= 6;
};

/**
 * Get color for strength level
 * @param {number} strength - Strength level (0-5)
 * @returns {string} - Color hex code
 */
export const getPasswordStrengthColor = (strength) => {
  const colors = {
    0: '#d1d5db', // gray
    1: '#ef4444', // red
    2: '#f97316', // orange
    3: '#eab308', // yellow
    4: '#22c55e', // green
    5: '#16a34a', // dark green
  };
  return colors[strength] || colors[0];
};

export default {
  validatePasswordStrength,
  getPasswordRequirements,
  meetsMinimumRequirements,
  getPasswordStrengthColor,
};
