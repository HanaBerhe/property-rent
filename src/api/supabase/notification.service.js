import { supabase } from './client';

/**
 * Notification Service
 * Handles user notifications and real-time updates
 */

// ============================================
// NOTIFICATION CRUD
// ============================================

/**
 * Create a notification
 */
export const createNotification = async (notificationData) => {
  try {
    const {
      userId,
      title,
      message,
      type,
      relatedBookingId = null,
      relatedPaymentId = null,
      relatedDisputeId = null,
    } = notificationData;

    const { data, error } = await supabase
      .from('notifications')
      .insert([
        {
          user_id: userId,
          title,
          message,
          type,
          related_booking_id: relatedBookingId,
          related_payment_id: relatedPaymentId,
          related_dispute_id: relatedDisputeId,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      notification: data,
    };
  } catch (error) {
    console.error('Create notification error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get user notifications
 */
export const getUserNotifications = async (userId, filters = {}) => {
  try {
    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (filters.isRead !== undefined) {
      query = query.eq('is_read', filters.isRead);
    }

    if (filters.type) {
      query = query.eq('type', filters.type);
    }

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error} = await query;

    if (error) throw error;

    return {
      success: true,
      notifications: data,
    };
  } catch (error) {
    console.error('Get notifications error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get unread notification count
 */
export const getUnreadCount = async (userId) => {
  try {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;

    return {
      success: true,
      count: count || 0,
    };
  } catch (error) {
    console.error('Get unread count error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Mark notification as read
 */
export const markAsRead = async (notificationId) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .eq('id', notificationId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      notification: data,
    };
  } catch (error) {
    console.error('Mark as read error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async (userId) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;

    return {
      success: true,
      message: 'All notifications marked as read',
    };
  } catch (error) {
    console.error('Mark all as read error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Delete notification
 */
export const deleteNotification = async (notificationId) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;

    return {
      success: true,
      message: 'Notification deleted',
    };
  } catch (error) {
    console.error('Delete notification error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Delete all notifications for a user
 */
export const deleteAllNotifications = async (userId) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('user_id', userId);

    if (error) throw error;

    return {
      success: true,
      message: 'All notifications deleted',
    };
  } catch (error) {
    console.error('Delete all notifications error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// REAL-TIME SUBSCRIPTIONS
// ============================================

/**
 * Subscribe to user notifications
 * @param {string} userId - User ID to subscribe to
 * @param {Function} callback - Callback function to handle new notifications
 * @returns {Object} Subscription object
 */
export const subscribeToNotifications = (userId, callback) => {
  const subscription = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();

  return subscription;
};

/**
 * Unsubscribe from notifications
 */
export const unsubscribeFromNotifications = (subscription) => {
  if (subscription) {
    supabase.removeChannel(subscription);
  }
};

// ============================================
// BULK NOTIFICATIONS
// ============================================

/**
 * Send notification to multiple users
 */
export const sendBulkNotifications = async (userIds, notificationData) => {
  try {
    const { title, message, type } = notificationData;

    const notifications = userIds.map(userId => ({
      user_id: userId,
      title,
      message,
      type,
    }));

    const { data, error } = await supabase
      .from('notifications')
      .insert(notifications)
      .select();

    if (error) throw error;

    return {
      success: true,
      notifications: data,
      count: data.length,
    };
  } catch (error) {
    console.error('Send bulk notifications error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Send notification to all users with a specific role
 */
export const sendNotificationByRole = async (role, notificationData) => {
  try {
    // Get all users with the specified role
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('id')
      .eq('role', role)
      .eq('is_active', true);

    if (usersError) throw usersError;

    const userIds = users.map(u => u.id);
    
    return await sendBulkNotifications(userIds, notificationData);
  } catch (error) {
    console.error('Send notification by role error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// NOTIFICATION TEMPLATES
// ============================================

/**
 * Notification templates for common scenarios
 */
export const NotificationTemplates = {
  bookingCreated: (equipmentTitle) => ({
    title: 'New Rental Request',
    message: `You have a new rental request for ${equipmentTitle}`,
    type: 'booking',
  }),

  bookingApproved: (equipmentTitle) => ({
    title: 'Booking Approved',
    message: `Your rental request for ${equipmentTitle} has been approved`,
    type: 'booking',
  }),

  bookingRejected: (equipmentTitle) => ({
    title: 'Booking Rejected',
    message: `Your rental request for ${equipmentTitle} was not approved`,
    type: 'booking',
  }),

  bookingCancelled: (equipmentTitle, reason) => ({
    title: 'Booking Cancelled',
    message: `Booking for ${equipmentTitle} has been cancelled. ${reason}`,
    type: 'booking',
  }),

  bookingCompleted: (equipmentTitle) => ({
    title: 'Booking Completed',
    message: `Your rental of ${equipmentTitle} is complete. Please leave a review!`,
    type: 'booking',
  }),

  paymentReceived: (amount) => ({
    title: 'Payment Received',
    message: `Payment of ${amount} ETB received`,
    type: 'payment',
  }),

  paymentConfirmed: (amount) => ({
    title: 'Payment Confirmed',
    message: `Your payment of ${amount} ETB has been confirmed`,
    type: 'payment',
  }),

  reviewReceived: (rating) => ({
    title: 'New Review',
    message: `You received a ${rating}-star review`,
    type: 'review',
  }),

  reviewResponse: () => ({
    title: 'Review Response',
    message: 'The vendor responded to your review',
    type: 'review',
  }),

  disputeCreated: () => ({
    title: 'Dispute Raised',
    message: 'A dispute has been raised regarding your booking',
    type: 'dispute',
  }),

  disputeResolved: () => ({
    title: 'Dispute Resolved',
    message: 'Your dispute has been resolved',
    type: 'dispute',
  }),

  equipmentVerified: (equipmentTitle) => ({
    title: 'Equipment Verified',
    message: `Your equipment "${equipmentTitle}" has been verified and is now live`,
    type: 'system',
  }),

  equipmentRejected: (equipmentTitle, reason) => ({
    title: 'Equipment Verification Failed',
    message: `Your equipment "${equipmentTitle}" was not approved. Reason: ${reason}`,
    type: 'system',
  }),

  accountVerified: () => ({
    title: 'Account Verified',
    message: 'Your account has been verified. You can now list equipment',
    type: 'system',
  }),

  promotionalOffer: (title, message) => ({
    title,
    message,
    type: 'promotion',
  }),
};

export default {
  createNotification,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
  subscribeToNotifications,
  unsubscribeFromNotifications,
  sendBulkNotifications,
  sendNotificationByRole,
  NotificationTemplates,
};
