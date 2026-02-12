// Utility functions for role checking

export const USER_ROLES = {
  CUSTOMER: 'customer',
  VENDOR: 'vendor',
  CORPORATE: 'corporate',
  ADMIN: 'admin',
  SUPPORT: 'support',
  // Legacy support for old role names
  LESSEE: 'customer',
  LESSOR: 'vendor'
};

export const isCustomer = (user) => {
  return user && (user.role === USER_ROLES.CUSTOMER || user.role === 'customer');
};

export const isVendor = (user) => {
  return user && (user.role === USER_ROLES.VENDOR || user.role === 'vendor');
};

export const isLessee = (user) => {
  return isCustomer(user);
};

export const isLessor = (user) => {
  return isVendor(user);
};

export const isAdmin = (user) => {
  return user && (user.role === USER_ROLES.ADMIN || user.role === 'admin');
};

export const isCorporate = (user) => {
  return user && (user.role === USER_ROLES.CORPORATE || user.role === 'corporate');
};

export const getUserRole = (user) => {
  return user ? user.role : null;
};

export const canCreateContracts = (user) => {
  return isLessor(user) || isAdmin(user);
};

export const canSignContracts = (user) => {
  return isLessee(user) || isAdmin(user);
};

export const canApprovePayments = (user) => {
  return isLessor(user) || isAdmin(user);
};

export const canReportMaintenance = (user) => {
  return isLessee(user) || isAdmin(user);
};

export const canHandleMaintenance = (user) => {
  return isLessor(user) || isAdmin(user);
};

export const canManageInsurance = (user) => {
  return isLessor(user) || isAdmin(user);
};

export const canResolveDisputes = (user) => {
  return isAdmin(user);
};

export const canGenerateReports = (user) => {
  return isLessor(user) || isAdmin(user);
};

export const canViewAllContracts = (user) => {
  return isLessor(user) || isAdmin(user);
};

export const canManageUsers = (user) => {
  return isAdmin(user);
};