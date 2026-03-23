import Toast from 'react-native-toast-message';

/**
 * Centralized error handler
 */
export const handleError = (error, customMessage = null) => {
  console.error('Error:', error);

  let message = customMessage || 'Something went wrong';
  
  // Handle different error types
  if (error?.message) {
    message = error.message;
  } else if (typeof error === 'string') {
    message = error;
  }

  // Handle Supabase specific errors
  if (error?.code) {
    switch (error.code) {
      case '23505':
        message = 'This record already exists';
        break;
      case '23503':
        message = 'Cannot delete: related records exist';
        break;
      case 'PGRST116':
        message = 'No data found';
        break;
      case '42501':
        message = 'Permission denied';
        break;
      default:
        message = error.message || 'Database error occurred';
    }
  }

  // Handle network errors
  if (error?.message?.includes('network') || error?.message?.includes('fetch')) {
    message = 'Network error. Please check your connection';
  }

  // Show toast
  Toast.show({
    type: 'error',
    text1: 'Error',
    text2: message,
    position: 'top',
    visibilityTime: 4000,
  });

  return message;
};

/**
 * Success toast
 */
export const showSuccess = (message, title = 'Success') => {
  Toast.show({
    type: 'success',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3000,
  });
};

/**
 * Info toast
 */
export const showInfo = (message, title = 'Info') => {
  Toast.show({
    type: 'info',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3000,
  });
};

/**
 * Warning toast
 */
export const showWarning = (message, title = 'Warning') => {
  Toast.show({
    type: 'warning',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3000,
  });
};

/**
 * Async error wrapper
 */
export const withErrorHandling = async (fn, errorMessage = null) => {
  try {
    return await fn();
  } catch (error) {
    handleError(error, errorMessage);
    throw error;
  }
};
