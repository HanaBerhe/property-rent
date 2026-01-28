import { supabase } from './client';

/**
 * Admin Service
 * Handles administrative functions and platform management
 */

// ============================================
// USER MANAGEMENT
// ============================================

/**
 * Get all users with filters
 */
export const getAllUsers = async (filters = {}) => {
  try {
    let query = supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters.role) {
      query = query.eq('role', filters.role);
    }

    if (filters.verificationStatus) {
      query = query.eq('verification_status', filters.verificationStatus);
    }

    if (filters.isActive !== undefined) {
      query = query.eq('is_active', filters.isActive);
    }

    if (filters.city) {
      query = query.eq('city', filters.city);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      users: data,
    };
  } catch (error) {
    console.error('Get all users error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Verify user account
 */
export const verifyUser = async (userId, verifiedBy, notes = '') => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        verification_status: 'verified',
        verified_at: new Date().toISOString(),
        verified_by: verifiedBy,
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    // Notify user
    await createNotification({
      userId,
      title: 'Account Verified',
      message: 'Your account has been verified. You can now access all features.',
      type: 'system',
    });

    return {
      success: true,
      user: data,
      message: 'User verified successfully',
    };
  } catch (error) {
    console.error('Verify user error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Reject user verification
 */
export const rejectUserVerification = async (userId, reason) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        verification_status: 'rejected',
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    // Notify user
    await createNotification({
      userId,
      title: 'Verification Rejected',
      message: `Your account verification was rejected. Reason: ${reason}`,
      type: 'system',
    });

    return {
      success: true,
      user: data,
      message: 'User verification rejected',
    };
  } catch (error) {
    console.error('Reject user verification error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Block/Unblock user
 */
export const toggleUserBlock = async (userId, isBlocked, reason = '') => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        is_blocked: isBlocked,
        blocked_reason: isBlocked ? reason : null,
        blocked_at: isBlocked ? new Date().toISOString() : null,
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    // Notify user
    if (isBlocked) {
      await createNotification({
        userId,
        title: 'Account Blocked',
        message: `Your account has been blocked. Reason: ${reason}`,
        type: 'system',
      });
    }

    return {
      success: true,
      user: data,
      message: `User ${isBlocked ? 'blocked' : 'unblocked'} successfully`,
    };
  } catch (error) {
    console.error('Toggle user block error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update user role
 */
export const updateUserRole = async (userId, newRole) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      user: data,
      message: 'User role updated successfully',
    };
  } catch (error) {
    console.error('Update user role error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// EQUIPMENT VERIFICATION
// ============================================

/**
 * Get pending equipment for verification
 */
export const getPendingEquipment = async () => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select(`
        *,
        vendor:profiles!equipment_vendor_id_fkey(
          full_name,
          business_name,
          phone,
          email
        )
      `)
      .eq('verification_status', 'pending')
      .order('created_at', { ascending: true });

    if (error) throw error;

    return {
      success: true,
      equipment: data,
    };
  } catch (error) {
    console.error('Get pending equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Verify equipment
 */
export const verifyEquipment = async (equipmentId, verifiedBy, notes = '') => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .update({
        verification_status: 'verified',
        verified_at: new Date().toISOString(),
        verified_by: verifiedBy,
        verification_notes: notes,
      })
      .eq('id', equipmentId)
      .select(`
        *,
        vendor:profiles!equipment_vendor_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Notify vendor
    await createNotification({
      userId: data.vendor.id,
      title: 'Equipment Verified',
      message: `Your equipment "${data.title}" has been verified and is now live`,
      type: 'system',
    });

    return {
      success: true,
      equipment: data,
      message: 'Equipment verified successfully',
    };
  } catch (error) {
    console.error('Verify equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Reject equipment
 */
export const rejectEquipment = async (equipmentId, reason) => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .update({
        verification_status: 'rejected',
        verification_notes: reason,
      })
      .eq('id', equipmentId)
      .select(`
        *,
        vendor:profiles!equipment_vendor_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Notify vendor
    await createNotification({
      userId: data.vendor.id,
      title: 'Equipment Verification Failed',
      message: `Your equipment "${data.title}" was not approved. Reason: ${reason}`,
      type: 'system',
    });

    return {
      success: true,
      equipment: data,
      message: 'Equipment rejected',
    };
  } catch (error) {
    console.error('Reject equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// PLATFORM STATISTICS
// ============================================

/**
 * Get platform dashboard statistics
 */
export const getDashboardStatistics = async () => {
  try {
    // Get user statistics
    const { data: users } = await supabase
      .from('profiles')
      .select('role, verification_status, created_at');

    // Get equipment statistics
    const { data: equipment } = await supabase
      .from('equipment')
      .select('verification_status, is_available, created_at');

    // Get booking statistics
    const { data: bookings } = await supabase
      .from('bookings')
      .select('status, total_amount, created_at');

    // Get payment statistics
    const { data: payments } = await supabase
      .from('payments')
      .select('status, amount, created_at');

    // Get dispute statistics
    const { data: disputes } = await supabase
      .from('disputes')
      .select('status, created_at');

    const stats = {
      users: {
        total: users?.length || 0,
        customers: users?.filter(u => u.role === 'customer').length || 0,
        vendors: users?.filter(u => u.role === 'vendor').length || 0,
        corporate: users?.filter(u => u.role === 'corporate').length || 0,
        verified: users?.filter(u => u.verification_status === 'verified').length || 0,
        pending: users?.filter(u => u.verification_status === 'pending').length || 0,
      },
      equipment: {
        total: equipment?.length || 0,
        verified: equipment?.filter(e => e.verification_status === 'verified').length || 0,
        pending: equipment?.filter(e => e.verification_status === 'pending').length || 0,
        available: equipment?.filter(e => e.is_available).length || 0,
      },
      bookings: {
        total: bookings?.length || 0,
        pending: bookings?.filter(b => b.status === 'pending').length || 0,
        active: bookings?.filter(b => b.status === 'active').length || 0,
        completed: bookings?.filter(b => b.status === 'completed').length || 0,
        totalRevenue: bookings
          ?.filter(b => b.status === 'completed')
          .reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0) || 0,
      },
      payments: {
        total: payments?.length || 0,
        completed: payments?.filter(p => p.status === 'completed').length || 0,
        pending: payments?.filter(p => p.status === 'pending').length || 0,
        totalAmount: payments
          ?.filter(p => p.status === 'completed')
          .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0) || 0,
      },
      disputes: {
        total: disputes?.length || 0,
        open: disputes?.filter(d => d.status === 'open').length || 0,
        resolved: disputes?.filter(d => d.status === 'resolved').length || 0,
      },
    };

    return {
      success: true,
      statistics: stats,
    };
  } catch (error) {
    console.error('Get dashboard statistics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get revenue statistics
 */
export const getRevenueStatistics = async (startDate, endDate) => {
  try {
    let query = supabase
      .from('bookings')
      .select('total_amount, created_at, status')
      .eq('status', 'completed');

    if (startDate) {
      query = query.gte('created_at', startDate);
    }

    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    const totalRevenue = data.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);
    const averageBookingValue = data.length > 0 ? totalRevenue / data.length : 0;

    return {
      success: true,
      statistics: {
        totalRevenue,
        totalBookings: data.length,
        averageBookingValue,
        bookings: data,
      },
    };
  } catch (error) {
    console.error('Get revenue statistics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// AUDIT LOGS
// ============================================

/**
 * Create audit log
 */
export const createAuditLog = async (logData) => {
  try {
    const {
      userId,
      action,
      tableName,
      recordId,
      oldValues = null,
      newValues = null,
      ipAddress = null,
      userAgent = null,
    } = logData;

    const { data, error } = await supabase
      .from('audit_logs')
      .insert([
        {
          user_id: userId,
          action,
          table_name: tableName,
          record_id: recordId,
          old_values: oldValues,
          new_values: newValues,
          ip_address: ipAddress,
          user_agent: userAgent,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      log: data,
    };
  } catch (error) {
    console.error('Create audit log error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get audit logs
 */
export const getAuditLogs = async (filters = {}) => {
  try {
    let query = supabase
      .from('audit_logs')
      .select(`
        *,
        user:profiles(full_name, email)
      `)
      .order('created_at', { ascending: false });

    if (filters.userId) {
      query = query.eq('user_id', filters.userId);
    }

    if (filters.tableName) {
      query = query.eq('table_name', filters.tableName);
    }

    if (filters.action) {
      query = query.eq('action', filters.action);
    }

    if (filters.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      logs: data,
    };
  } catch (error) {
    console.error('Get audit logs error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// SYSTEM MANAGEMENT
// ============================================

/**
 * Send system-wide announcement
 */
export const sendSystemAnnouncement = async (title, message, targetRole = null) => {
  try {
    let query = supabase
      .from('profiles')
      .select('id')
      .eq('is_active', true);

    if (targetRole) {
      query = query.eq('role', targetRole);
    }

    const { data: users, error } = await query;

    if (error) throw error;

    const notifications = users.map(user => ({
      user_id: user.id,
      title,
      message,
      type: 'system',
    }));

    await supabase.from('notifications').insert(notifications);

    return {
      success: true,
      message: `Announcement sent to ${users.length} users`,
      count: users.length,
    };
  } catch (error) {
    console.error('Send system announcement error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Create notification (internal helper)
 */
const createNotification = async (notificationData) => {
  try {
    await supabase.from('notifications').insert([notificationData]);
  } catch (error) {
    console.error('Create notification error:', error);
  }
};

export default {
  getAllUsers,
  verifyUser,
  rejectUserVerification,
  toggleUserBlock,
  updateUserRole,
  getPendingEquipment,
  verifyEquipment,
  rejectEquipment,
  getDashboardStatistics,
  getRevenueStatistics,
  createAuditLog,
  getAuditLogs,
  sendSystemAnnouncement,
};
