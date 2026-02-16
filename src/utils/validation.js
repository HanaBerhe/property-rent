/**
 * Input Validation Utilities
 * Centralized validation functions for forms
 */

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  if (!email) {
    return { valid: false, message: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Invalid email format' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate Ethiopian phone number
 * Formats: +251912345678, 0912345678, 912345678
 */
export const validateEthiopianPhone = (phone) => {
  if (!phone) {
    return { valid: false, message: 'Phone number is required' };
  }

  // Remove spaces and dashes
  const cleanPhone = phone.replace(/[\s-]/g, '');

  // Ethiopian phone patterns
  const patterns = [
    /^\+251[79]\d{8}$/, // +251912345678
    /^0[79]\d{8}$/, // 0912345678
    /^[79]\d{8}$/, // 912345678
  ];

  const isValid = patterns.some(pattern => pattern.test(cleanPhone));

  if (!isValid) {
    return { valid: false, message: 'Invalid Ethiopian phone number' };
  }

  return { valid: true, message: '', formatted: formatEthiopianPhone(cleanPhone) };
};

/**
 * Format Ethiopian phone to international format
 */
export const formatEthiopianPhone = (phone) => {
  const cleanPhone = phone.replace(/[\s-]/g, '');

  // Already in international format
  if (cleanPhone.startsWith('+251')) {
    return cleanPhone;
  }

  // Remove leading 0
  if (cleanPhone.startsWith('0')) {
    return '+251' + cleanPhone.substring(1);
  }

  // Add country code
  return '+251' + cleanPhone;
};

/**
 * Validate Ethiopian TIN (Tax Identification Number)
 * Format: 10 digits
 */
export const validateTIN = (tin) => {
  if (!tin) {
    return { valid: false, message: 'TIN is required' };
  }

  const cleanTIN = tin.replace(/[\s-]/g, '');

  if (!/^\d{10}$/.test(cleanTIN)) {
    return { valid: false, message: 'TIN must be 10 digits' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate full name
 */
export const validateFullName = (name) => {
  if (!name) {
    return { valid: false, message: 'Full name is required' };
  }

  if (name.trim().length < 2) {
    return { valid: false, message: 'Name must be at least 2 characters' };
  }

  if (!/^[a-zA-Z\s]+$/.test(name)) {
    return { valid: false, message: 'Name can only contain letters and spaces' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate business name
 */
export const validateBusinessName = (name) => {
  if (!name) {
    return { valid: false, message: 'Business name is required' };
  }

  if (name.trim().length < 2) {
    return { valid: false, message: 'Business name must be at least 2 characters' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate required field
 */
export const validateRequired = (value, fieldName = 'This field') => {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return { valid: false, message: `${fieldName} is required` };
  }

  return { valid: true, message: '' };
};

/**
 * Validate number range
 */
export const validateNumberRange = (value, min, max, fieldName = 'Value') => {
  const num = parseFloat(value);

  if (isNaN(num)) {
    return { valid: false, message: `${fieldName} must be a number` };
  }

  if (min !== undefined && num < min) {
    return { valid: false, message: `${fieldName} must be at least ${min}` };
  }

  if (max !== undefined && num > max) {
    return { valid: false, message: `${fieldName} must be at most ${max}` };
  }

  return { valid: true, message: '' };
};

/**
 * Validate date range
 */
export const validateDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) {
    return { valid: false, message: 'Both dates are required' };
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (start > end) {
    return { valid: false, message: 'End date must be after start date' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate URL
 */
export const validateURL = (url) => {
  if (!url) {
    return { valid: false, message: 'URL is required' };
  }

  try {
    new URL(url);
    return { valid: true, message: '' };
  } catch {
    return { valid: false, message: 'Invalid URL format' };
  }
};

/**
 * Sanitize input (remove potentially harmful characters)
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;

  return input
    .replace(/[<>]/g, '') // Remove < and >
    .trim();
};

export default {
  validateEmail,
  validateEthiopianPhone,
  formatEthiopianPhone,
  validateTIN,
  validateFullName,
  validateBusinessName,
  validateRequired,
  validateNumberRange,
  validateDateRange,
  validateURL,
  sanitizeInput,
};
