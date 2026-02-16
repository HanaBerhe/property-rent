/**
 * Role Utility Functions
 * Helper functions to check user roles and permissions
 */

import { USER_ROLES } from '../constants/roles';

/**
 * Check if user is an admin
 */
export const isAdmin = (userInfo) => {
  return userInfo && userInfo.role === USER_ROLES.ADMIN;
};

/**
 * Check if user is a support staff
 */
export const isSupport = (userInfo) => {
  return userInfo && userInfo.role === USER_ROLES.SUPPORT;
};

/**
 * Check if user is a vendor (equipment owner)
 */
export const isVendor = (userInfo) => {
  return userInfo && userInfo.role === USER_ROLES.VENDOR;
};

/**
 * Check if user is a customer (renter)
 */
export const isCustomer = (userInfo) => {
  return userInfo && userInfo.role === USER_ROLES.CUSTOMER;
};

/**
 * Check if user is a corporate client
 */
export const isCorporate = (userInfo) => {
  return userInfo && userInfo.role === USER_ROLES.CORPORATE;
};

/**
 * Check if user is a guest (not logged in or guest role)
 */
export const isGuest = (userInfo) => {
  return !userInfo || userInfo.role === USER_ROLES.GUEST;
};

/**
 * Check if user is a lessee (customer or corporate - rents equipment)
 */
export const isLessee = (userInfo) => {
  return isCustomer(userInfo) || isCorporate(userInfo);
};

/**
 * Check if user is a lessor (vendor - owns equipment)
 */
export const isLessor = (userInfo) => {
  return isVendor(userInfo);
};

/**
 * Check if user has admin or support privileges
 */
export const hasAdminPrivileges = (userInfo) => {
  return isAdmin(userInfo) || isSupport(userInfo);
};

/**
 * Get user role display name
 */
export const getRoleDisplayName = (userInfo) => {
  if (!userInfo || !userInfo.role) return 'Guest';
  
  const roleMap = {
    [USER_ROLES.GUEST]: 'Guest',
    [USER_ROLES.CUSTOMER]: 'Customer',
    [USER_ROLES.VENDOR]: 'Vendor',
    [USER_ROLES.CORPORATE]: 'Corporate Client',
    [USER_ROLES.ADMIN]: 'Administrator',
    [USER_ROLES.SUPPORT]: 'Support Staff',
  };
  
  return roleMap[userInfo.role] || 'User';
};

/**
 * Check if user can perform an action
 */
export const canPerformAction = (userInfo, action) => {
  if (!userInfo) return false;
  
  // Admin can do everything
  if (isAdmin(userInfo)) return true;
  
  const permissions = {
    // Browsing
    browse: [USER_ROLES.GUEST, USER_ROLES.CUSTOMER, USER_ROLES.VENDOR, USER_ROLES.CORPORATE, USER_ROLES.SUPPORT],
    
    // Booking
    book: [USER_ROLES.CUSTOMER, USER_ROLES.CORPORATE],
    bulk_booking: [USER_ROLES.CORPORATE],
    
    // Listing
    list_equipment: [USER_ROLES.VENDOR],
    manage_listings: [USER_ROLES.VENDOR],
    
    // Reviews
    review: [USER_ROLES.CUSTOMER, USER_ROLES.CORPORATE],
    
    // Admin actions
    manage_users: [USER_ROLES.ADMIN],
    view_audit_logs: [USER_ROLES.ADMIN],
    
    // Support actions
    resolve_disputes: [USER_ROLES.ADMIN, USER_ROLES.SUPPORT],
    view_all_bookings: [USER_ROLES.ADMIN, USER_ROLES.SUPPORT],
  };
  
  const allowedRoles = permissions[action] || [];
  return allowedRoles.includes(userInfo.role);
};

export default {
  isAdmin,
  isSupport,
  isVendor,
  isCustomer,
  isCorporate,
  isGuest,
  isLessee,
  isLessor,
  hasAdminPrivileges,
  getRoleDisplayName,
  canPerformAction,
};
