// Utility functions for role checking

export const USER_ROLES = {
  LESSEE: 'Lessee',
  LESSOR: 'Lessor',
  ADMIN: 'Admin'
};

export const isLessee = (user) => {
  return user && user.role === USER_ROLES.LESSEE;
};

export const isLessor = (user) => {
  return user && user.role === USER_ROLES.LESSOR;
};

export const isAdmin = (user) => {
  return user && user.role === USER_ROLES.ADMIN;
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