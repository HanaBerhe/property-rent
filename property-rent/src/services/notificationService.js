// Notification Service - Generates automatic notifications based on business rules

import { addNotification } from '../store/slices/notificationsSlice';

// Notification types
const NOTIFICATION_TYPES = {
  PAYMENT_DUE: 'payment_due',
  CONTRACT_EXPIRY: 'contract_expiry',
  MAINTENANCE_DUE: 'maintenance_due',
  INSURANCE_EXPIRY: 'insurance_expiry',
  REPLACEMENT_DUE: 'replacement_due'
};

// Generate payment due notifications
export const generatePaymentNotifications = (dispatch, payments) => {
  const today = new Date();
  
  payments.forEach(payment => {
    // Skip if payment is already paid
    if (payment.status === 'paid') return;
    
    // Calculate days until payment is due
    const dueDate = new Date(payment.dueDate || payment.createdAt);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysUntilDue = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    // Generate notifications for upcoming payments
    if (daysUntilDue <= 7 && daysUntilDue > 3) {
      dispatch(addNotification({
        id: Date.now() + Math.random(),
        type: NOTIFICATION_TYPES.PAYMENT_DUE,
        title: 'Payment Due Soon',
        message: `Payment for ${payment.period} is due in ${daysUntilDue} days`,
        relatedId: payment.id,
        read: false,
        timestamp: new Date().toISOString()
      }));
    } else if (daysUntilDue <= 3 && daysUntilDue > 0) {
      dispatch(addNotification({
        id: Date.now() + Math.random(),
        type: NOTIFICATION_TYPES.PAYMENT_DUE,
        title: 'Payment Due Very Soon',
        message: `Payment for ${payment.period} is due in ${daysUntilDue} days`,
        relatedId: payment.id,
        read: false,
        timestamp: new Date().toISOString()
      }));
    } else if (daysUntilDue <= 0) {
      dispatch(addNotification({
        id: Date.now() + Math.random(),
        type: NOTIFICATION_TYPES.PAYMENT_DUE,
        title: 'Payment Overdue',
        message: `Payment for ${payment.period} is overdue`,
        relatedId: payment.id,
        read: false,
        timestamp: new Date().toISOString()
      }));
    }
  });
};

// Generate contract expiry notifications
export const generateContractNotifications = (dispatch, contracts) => {
  const today = new Date();
  
  contracts.forEach(contract => {
    // Skip if contract is not active
    if (contract.status !== 'active') return;
    
    // Calculate days until contract expires
    const expiryDate = new Date(contract.endDate);
    const timeDiff = expiryDate.getTime() - today.getTime();
    const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    // Generate notifications for expiring contracts
    if (daysUntilExpiry <= 30 && daysUntilExpiry > 7) {
      dispatch(addNotification({
        id: Date.now() + Math.random(),
        type: NOTIFICATION_TYPES.CONTRACT_EXPIRY,
        title: 'Contract Expiring',
        message: `Contract for ${contract.machineryType} expires in ${daysUntilExpiry} days`,
        relatedId: contract.id,
        read: false,
        timestamp: new Date().toISOString()
      }));
    } else if (daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
      dispatch(addNotification({
        id: Date.now() + Math.random(),
        type: NOTIFICATION_TYPES.CONTRACT_EXPIRY,
        title: 'Contract Expiring Soon',
        message: `Contract for ${contract.machineryType} expires in ${daysUntilExpiry} days`,
        relatedId: contract.id,
        read: false,
        timestamp: new Date().toISOString()
      }));
    } else if (daysUntilExpiry <= 0) {
      dispatch(addNotification({
        id: Date.now() + Math.random(),
        type: NOTIFICATION_TYPES.CONTRACT_EXPIRY,
        title: 'Contract Expired',
        message: `Contract for ${contract.machineryType} has expired`,
        relatedId: contract.id,
        read: false,
        timestamp: new Date().toISOString()
      }));
    }
  });
};

// Generate maintenance notifications
export const generateMaintenanceNotifications = (dispatch, machinery) => {
  const today = new Date();
  
  machinery.forEach(machine => {
    // Check for upcoming maintenance
    if (machine.maintenanceRecords) {
      machine.maintenanceRecords.forEach(record => {
        if (record.status === 'pending' || record.status === 'scheduled') {
          const dueDate = new Date(record.dueDate || record.date);
          const timeDiff = dueDate.getTime() - today.getTime();
          const daysUntilDue = Math.ceil(timeDiff / (1000 * 3600 * 24));
          
          if (daysUntilDue <= 3 && daysUntilDue > 0) {
            dispatch(addNotification({
              id: Date.now() + Math.random(),
              type: NOTIFICATION_TYPES.MAINTENANCE_DUE,
              title: 'Maintenance Due Soon',
              message: `Maintenance for ${machine.type} is due in ${daysUntilDue} days`,
              relatedId: machine.id,
              read: false,
              timestamp: new Date().toISOString()
            }));
          } else if (daysUntilDue <= 0) {
            dispatch(addNotification({
              id: Date.now() + Math.random(),
              type: NOTIFICATION_TYPES.MAINTENANCE_DUE,
              title: 'Maintenance Overdue',
              message: `Maintenance for ${machine.type} is overdue`,
              relatedId: machine.id,
              read: false,
              timestamp: new Date().toISOString()
            }));
          }
        }
      });
    }
  });
};

// Generate insurance expiry notifications
export const generateInsuranceNotifications = (dispatch, machinery) => {
  const today = new Date();
  
  machinery.forEach(machine => {
    if (machine.insurance) {
      const expiryDate = new Date(machine.insurance.expiryDate);
      const timeDiff = expiryDate.getTime() - today.getTime();
      const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      if (daysUntilExpiry <= 30 && daysUntilExpiry > 7) {
        dispatch(addNotification({
          id: Date.now() + Math.random(),
          type: NOTIFICATION_TYPES.INSURANCE_EXPIRY,
          title: 'Insurance Expiring',
          message: `Insurance for ${machine.type} expires in ${daysUntilExpiry} days`,
          relatedId: machine.id,
          read: false,
          timestamp: new Date().toISOString()
        }));
      } else if (daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
        dispatch(addNotification({
          id: Date.now() + Math.random(),
          type: NOTIFICATION_TYPES.INSURANCE_EXPIRY,
          title: 'Insurance Expiring Soon',
          message: `Insurance for ${machine.type} expires in ${daysUntilExpiry} days`,
          relatedId: machine.id,
          read: false,
          timestamp: new Date().toISOString()
        }));
      } else if (daysUntilExpiry <= 0) {
        dispatch(addNotification({
          id: Date.now() + Math.random(),
          type: NOTIFICATION_TYPES.INSURANCE_EXPIRY,
          title: 'Insurance Expired',
          message: `Insurance for ${machine.type} has expired`,
          relatedId: machine.id,
          read: false,
          timestamp: new Date().toISOString()
        }));
      }
    }
  });
};

// Generate replacement machinery notifications
export const generateReplacementNotifications = (dispatch, machinery) => {
  const today = new Date();
  
  machinery.forEach(machine => {
    if (machine.replacementMachinery && machine.replacementMachinery.assigned) {
      const deliveryTime = new Date(machine.replacementMachinery.deliveryTime);
      const timeDiff = deliveryTime.getTime() - today.getTime();
      const hoursUntilDelivery = Math.ceil(timeDiff / (1000 * 3600));
      
      if (hoursUntilDelivery <= 24 && hoursUntilDelivery > 0) {
        dispatch(addNotification({
          id: Date.now() + Math.random(),
          type: NOTIFICATION_TYPES.REPLACEMENT_DUE,
          title: 'Replacement Machinery Arriving',
          message: `Replacement ${machine.replacementMachinery.type} arriving in ${hoursUntilDelivery} hours`,
          relatedId: machine.id,
          read: false,
          timestamp: new Date().toISOString()
        }));
      }
    }
  });
};

// Main function to generate all notifications
export const generateAllNotifications = (dispatch, state) => {
  generatePaymentNotifications(dispatch, state.payments.payments);
  generateContractNotifications(dispatch, state.contracts.contracts);
  generateMaintenanceNotifications(dispatch, state.machinery.machinery);
  generateInsuranceNotifications(dispatch, state.machinery.machinery);
  generateReplacementNotifications(dispatch, state.machinery.machinery);
};