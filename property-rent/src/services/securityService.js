// Security Service - Handles data encryption, authentication, and audit logging

import AsyncStorage from '@react-native-async-storage/async-storage';

// Audit log constants
const AUDIT_ACTIONS = {
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  CREATE_CONTRACT: 'CREATE_CONTRACT',
  SIGN_CONTRACT: 'SIGN_CONTRACT',
  ACTIVATE_CONTRACT: 'ACTIVATE_CONTRACT',
  CREATE_PAYMENT: 'CREATE_PAYMENT',
  APPROVE_PAYMENT: 'APPROVE_PAYMENT',
  PROCESS_PAYMENT: 'PROCESS_PAYMENT',
  ADD_PERFORMANCE: 'ADD_PERFORMANCE',
  ADD_MAINTENANCE: 'ADD_MAINTENANCE',
  UPDATE_MAINTENANCE: 'UPDATE_MAINTENANCE',
  ADD_INSURANCE_CLAIM: 'ADD_INSURANCE_CLAIM',
  UPDATE_INSURANCE_CLAIM: 'UPDATE_INSURANCE_CLAIM',
  CREATE_DISPUTE: 'CREATE_DISPUTE',
  ADD_COMMENT: 'ADD_COMMENT',
  ESCALATE_DISPUTE: 'ESCALATE_DISPUTE',
  RESOLVE_DISPUTE: 'RESOLVE_DISPUTE',
  MARK_NOTIFICATION_READ: 'MARK_NOTIFICATION_READ',
  DELETE_NOTIFICATION: 'DELETE_NOTIFICATION'
};

// Simple encryption/decryption functions (in a real app, use proper encryption libraries)
const encryptData = (data) => {
  // This is a placeholder - in a real app, use proper encryption
  try {
    const jsonString = JSON.stringify(data);
    // Simple base64 encoding as an example (NOT secure encryption)
    return btoa(jsonString);
  } catch (error) {
    console.error('Encryption error:', error);
    return null;
  }
};

const decryptData = (encryptedData) => {
  // This is a placeholder - in a real app, use proper decryption
  try {
    // Simple base64 decoding as an example (NOT secure decryption)
    const jsonString = atob(encryptedData);
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
};

// Secure storage functions
export const secureStore = async (key, data) => {
  try {
    const encryptedData = encryptData(data);
    if (encryptedData) {
      await AsyncStorage.setItem(key, encryptedData);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Secure store error:', error);
    return false;
  }
};

export const secureRetrieve = async (key) => {
  try {
    const encryptedData = await AsyncStorage.getItem(key);
    if (encryptedData) {
      return decryptData(encryptedData);
    }
    return null;
  } catch (error) {
    console.error('Secure retrieve error:', error);
    return null;
  }
};

// Audit logging functions
const AUDIT_LOG_KEY = 'audit_logs';

export const logAuditAction = async (action, userId, details = {}) => {
  try {
    const timestamp = new Date().toISOString();
    const auditEntry = {
      id: Date.now() + Math.random(),
      action,
      userId,
      timestamp,
      details
    };

    // Retrieve existing logs
    let logs = [];
    const existingLogs = await AsyncStorage.getItem(AUDIT_LOG_KEY);
    if (existingLogs) {
      logs = JSON.parse(existingLogs);
    }

    // Add new log entry
    logs.push(auditEntry);

    // Keep only the last 1000 logs to prevent storage bloat
    if (logs.length > 1000) {
      logs = logs.slice(-1000);
    }

    // Store updated logs
    await AsyncStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(logs));
    
    return auditEntry;
  } catch (error) {
    console.error('Audit log error:', error);
    return null;
  }
};

export const getAuditLogs = async (userId = null, limit = 100) => {
  try {
    const logsString = await AsyncStorage.getItem(AUDIT_LOG_KEY);
    if (logsString) {
      let logs = JSON.parse(logsString);
      
      // Filter by user if specified
      if (userId) {
        logs = logs.filter(log => log.userId === userId);
      }
      
      // Return the most recent logs up to the limit
      return logs.slice(-limit).reverse();
    }
    return [];
  } catch (error) {
    console.error('Get audit logs error:', error);
    return [];
  }
};

export const clearAuditLogs = async () => {
  try {
    await AsyncStorage.removeItem(AUDIT_LOG_KEY);
    return true;
  } catch (error) {
    console.error('Clear audit logs error:', error);
    return false;
  }
};

// Role-based access control
export const checkPermission = (user, requiredRole, action) => {
  if (!user || !user.role) {
    return false;
  }

  // Admins can do everything
  if (user.role === 'Admin') {
    return true;
  }

  // Define role permissions
  const permissions = {
    'Lessee': [
      'VIEW_OWN_CONTRACTS',
      'SIGN_CONTRACT',
      'REPORT_PERFORMANCE',
      'CREATE_DISPUTE',
      'ADD_COMMENT',
      'VIEW_NOTIFICATIONS'
    ],
    'Lessor': [
      'CREATE_CONTRACT',
      'ACTIVATE_CONTRACT',
      'APPROVE_PAYMENT',
      'PROCESS_PAYMENT',
      'MANAGE_MAINTENANCE',
      'MANAGE_INSURANCE',
      'VIEW_ALL_CONTRACTS',
      'VIEW_NOTIFICATIONS'
    ]
  };

  return permissions[user.role] && permissions[user.role].includes(action);
};

// Data validation functions
export const validateContractData = (contractData) => {
  const errors = [];
  
  if (!contractData.lesseeCompanyName) {
    errors.push('Lessee company name is required');
  }
  
  if (!contractData.lessorCompanyName) {
    errors.push('Lessor company name is required');
  }
  
  if (!contractData.machineryType) {
    errors.push('Machinery type is required');
  }
  
  if (!contractData.plateNumber) {
    errors.push('Plate number is required');
  }
  
  if (!contractData.engineNumber) {
    errors.push('Engine number is required');
  }
  
  if (!contractData.totalContractAmount || contractData.totalContractAmount <= 0) {
    errors.push('Valid contract amount is required');
  }
  
  if (!contractData.startDate) {
    errors.push('Start date is required');
  }
  
  if (!contractData.endDate) {
    errors.push('End date is required');
  }
  
  // Validate date order
  if (contractData.startDate && contractData.endDate) {
    const startDate = new Date(contractData.startDate);
    const endDate = new Date(contractData.endDate);
    
    if (startDate >= endDate) {
      errors.push('End date must be after start date');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validatePaymentData = (paymentData) => {
  const errors = [];
  
  if (!paymentData.contractId) {
    errors.push('Contract ID is required');
  }
  
  if (!paymentData.period) {
    errors.push('Payment period is required');
  }
  
  if (!paymentData.totalAmount || paymentData.totalAmount <= 0) {
    errors.push('Valid payment amount is required');
  }
  
  if (paymentData.withholdingTaxPercent < 0 || paymentData.withholdingTaxPercent > 100) {
    errors.push('Withholding tax percentage must be between 0 and 100');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Export constants
export { AUDIT_ACTIONS };