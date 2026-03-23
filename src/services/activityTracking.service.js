import { supabase } from '../api/supabase/client';

/**
 * Activity Tracking Service
 * Tracks user activity and updates last_active_at timestamp
 */

let activityInterval = null;
let lastUpdateTime = null;
const UPDATE_INTERVAL = 5 * 60 * 1000; // Update every 5 minutes

/**
 * Update user's last active timestamp
 */
export const updateLastActive = async (userId) => {
  if (!userId) return;

  try {
    const { error } = await supabase
      .from('profiles')
      .update({ last_active_at: new Date().toISOString() })
      .eq('id', userId);

    if (error) {
      console.error('Failed to update last active:', error);
    } else {
      lastUpdateTime = Date.now();
    }
  } catch (error) {
    console.error('Activity tracking error:', error);
  }
};

/**
 * Start tracking user activity
 * Updates last_active_at periodically while app is in use
 */
export const startActivityTracking = (userId) => {
  if (!userId) return;

  // Update immediately
  updateLastActive(userId);

  // Clear any existing interval
  if (activityInterval) {
    clearInterval(activityInterval);
  }

  // Set up periodic updates
  activityInterval = setInterval(() => {
    updateLastActive(userId);
  }, UPDATE_INTERVAL);
};

/**
 * Stop tracking user activity
 * Call this on logout or app background
 */
export const stopActivityTracking = async (userId) => {
  if (activityInterval) {
    clearInterval(activityInterval);
    activityInterval = null;
  }

  // Final update before stopping
  if (userId) {
    await updateLastActive(userId);
  }
};

/**
 * Track specific user action
 * Logs important user actions for audit purposes
 */
export const trackUserAction = async (userId, action, details = {}) => {
  if (!userId) return;

  try {
    const { error } = await supabase
      .from('audit_logs')
      .insert([
        {
          user_id: userId,
          action,
          details,
          timestamp: new Date().toISOString(),
        },
      ]);

    if (error) {
      console.error('Failed to track action:', error);
    }
  } catch (error) {
    console.error('Action tracking error:', error);
  }
};

/**
 * Get user's activity status
 * Returns whether user is currently active (within last 10 minutes)
 */
export const getUserActivityStatus = async (userId) => {
  if (!userId) return { isActive: false };

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('last_active_at')
      .eq('id', userId)
      .single();

    if (error || !data) {
      return { isActive: false };
    }

    const lastActive = new Date(data.last_active_at);
    const now = new Date();
    const diffMinutes = (now - lastActive) / (1000 * 60);

    return {
      isActive: diffMinutes < 10,
      lastActiveAt: data.last_active_at,
      minutesAgo: Math.floor(diffMinutes),
    };
  } catch (error) {
    console.error('Get activity status error:', error);
    return { isActive: false };
  }
};

export default {
  updateLastActive,
  startActivityTracking,
  stopActivityTracking,
  trackUserAction,
  getUserActivityStatus,
};
