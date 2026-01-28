/**
 * User Roles Constants
 */

export const USER_ROLES = {
  GUEST: 'guest',
  CUSTOMER: 'customer',
  VENDOR: 'vendor',
  CORPORATE: 'corporate',
  ADMIN: 'admin',
  SUPPORT: 'support',
};

export const ROLE_LABELS = {
  [USER_ROLES.GUEST]: 'Guest',
  [USER_ROLES.CUSTOMER]: 'Customer',
  [USER_ROLES.VENDOR]: 'Vendor',
  [USER_ROLES.CORPORATE]: 'Corporate',
  [USER_ROLES.ADMIN]: 'Admin',
  [USER_ROLES.SUPPORT]: 'Support',
};

export const ROLE_PERMISSIONS = {
  [USER_ROLES.GUEST]: ['browse'],
  [USER_ROLES.CUSTOMER]: ['browse', 'book', 'review'],
  [USER_ROLES.VENDOR]: ['browse', 'list_equipment', 'manage_bookings'],
  [USER_ROLES.CORPORATE]: ['browse', 'book', 'bulk_booking', 'special_pricing'],
  [USER_ROLES.ADMIN]: ['all'],
  [USER_ROLES.SUPPORT]: ['view_all', 'resolve_disputes'],
};
