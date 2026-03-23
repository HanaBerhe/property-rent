import { supabase } from '../api/supabase/client';
import { showInfo } from '../utils/errorHandler';

/**
 * Real-time Service
 * Handles Supabase real-time subscriptions
 */

let subscriptions = {};

/**
 * Subscribe to booking updates
 */
export const subscribeToBookings = (userId, callback) => {
  const channel = supabase
    .channel('bookings-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'bookings',
        filter: `customer_id=eq.${userId}`,
      },
      (payload) => {
        console.log('Booking update:', payload);
        
        if (payload.eventType === 'UPDATE') {
          showInfo('Booking status updated');
        } else if (payload.eventType === 'INSERT') {
          showInfo('New booking created');
        }
        
        callback(payload);
      }
    )
    .subscribe();

  subscriptions['bookings'] = channel;
  return channel;
};

/**
 * Subscribe to notifications
 */
export const subscribeToNotifications = (userId, callback) => {
  const channel = supabase
    .channel('notifications-changes')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        console.log('New notification:', payload);
        showInfo(payload.new.message || 'New notification');
        callback(payload.new);
      }
    )
    .subscribe();

  subscriptions['notifications'] = channel;
  return channel;
};

/**
 * Subscribe to equipment availability
 */
export const subscribeToEquipmentAvailability = (equipmentId, callback) => {
  const channel = supabase
    .channel(`equipment-${equipmentId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'equipment',
        filter: `id=eq.${equipmentId}`,
      },
      (payload) => {
        console.log('Equipment updated:', payload);
        callback(payload.new);
      }
    )
    .subscribe();

  subscriptions[`equipment-${equipmentId}`] = channel;
  return channel;
};

/**
 * Subscribe to payment updates
 */
export const subscribeToPayments = (userId, callback) => {
  const channel = supabase
    .channel('payments-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'payments',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        console.log('Payment update:', payload);
        
        if (payload.new?.status === 'completed') {
          showInfo('Payment completed successfully');
        } else if (payload.new?.status === 'failed') {
          showInfo('Payment failed');
        }
        
        callback(payload);
      }
    )
    .subscribe();

  subscriptions['payments'] = channel;
  return channel;
};

/**
 * Unsubscribe from a channel
 */
export const unsubscribe = async (channelName) => {
  if (subscriptions[channelName]) {
    await supabase.removeChannel(subscriptions[channelName]);
    delete subscriptions[channelName];
  }
};

/**
 * Unsubscribe from all channels
 */
export const unsubscribeAll = async () => {
  for (const channelName in subscriptions) {
    await supabase.removeChannel(subscriptions[channelName]);
  }
  subscriptions = {};
};

/**
 * Get active subscriptions
 */
export const getActiveSubscriptions = () => {
  return Object.keys(subscriptions);
};

export default {
  subscribeToBookings,
  subscribeToNotifications,
  subscribeToEquipmentAvailability,
  subscribeToPayments,
  unsubscribe,
  unsubscribeAll,
  getActiveSubscriptions,
};
