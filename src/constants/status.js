/**
 * Status Constants
 */

// Booking Status
export const BOOKING_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  DISPUTED: 'disputed',
};

export const BOOKING_STATUS_LABELS = {
  [BOOKING_STATUS.PENDING]: 'Pending',
  [BOOKING_STATUS.APPROVED]: 'Approved',
  [BOOKING_STATUS.REJECTED]: 'Rejected',
  [BOOKING_STATUS.ACTIVE]: 'Active',
  [BOOKING_STATUS.COMPLETED]: 'Completed',
  [BOOKING_STATUS.CANCELLED]: 'Cancelled',
  [BOOKING_STATUS.DISPUTED]: 'Disputed',
};

export const BOOKING_STATUS_COLORS = {
  [BOOKING_STATUS.PENDING]: '#FFA500',
  [BOOKING_STATUS.APPROVED]: '#4CAF50',
  [BOOKING_STATUS.REJECTED]: '#F44336',
  [BOOKING_STATUS.ACTIVE]: '#2196F3',
  [BOOKING_STATUS.COMPLETED]: '#9E9E9E',
  [BOOKING_STATUS.CANCELLED]: '#757575',
  [BOOKING_STATUS.DISPUTED]: '#FF5722',
};

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

// Verification Status
export const VERIFICATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

// Dispute Status
export const DISPUTE_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
};
