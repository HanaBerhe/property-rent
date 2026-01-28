import { supabase } from './client';

/**
 * Dispute Management Service
 * Handles dispute creation, resolution, and tracking
 */

// ============================================
// DISPUTE CRUD
// ============================================

/**
 * Create a dispute
 */
export const createDispute = async (disputeData) => {
  try {
    const {
      bookingId,
      raisedBy,
      againstUser,
      title,
      description,
      category = 'other',
      evidenceUrls = [],
    } = disputeData;

    const { data, error } = await supabase
      .from('disputes')
      .insert([
        {
          booking_id: bookingId,
          raised_by: raisedBy,
          against_user: againstUser,
          title,
          description,
          category,
          evidence_urls: evidenceUrls,
          status: 'open',
        },
      ])
      .select(`
        *,
        booking:bookings(id, equipment_id, start_date, end_date),
        raised_by_user:profiles!disputes_raised_by_fkey(full_name, phone),
        against_user_profile:profiles!disputes_against_user_fkey(full_name, business_name, phone)
      `)
      .single();

    if (error) throw error;

    // Notify the other party
    await createNotification({
      userId: againstUser,
      title: 'Dispute Raised',
      message: `A dispute has been raised regarding your booking: ${title}`,
      type: 'dispute',
      relatedDisputeId: data.id,
    });

    // Notify admins
    await notifyAdmins({
      title: 'New Dispute',
      message: `A new dispute has been created: ${title}`,
      type: 'dispute',
      relatedDisputeId: data.id,
    });

    return {
      success: true,
      dispute: data,
      message: 'Dispute created successfully. An admin will review it shortly.',
    };
  } catch (error) {
    console.error('Create dispute error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get dispute by ID
 */
export const getDisputeById = async (disputeId) => {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .select(`
        *,
        booking:bookings(*),
        raised_by_user:profiles!disputes_raised_by_fkey(id, full_name, phone, avatar_url),
        against_user_profile:profiles!disputes_against_user_fkey(id, full_name, business_name, phone, avatar_url),
        resolved_by_user:profiles!disputes_resolved_by_fkey(full_name)
      `)
      .eq('id', disputeId)
      .single();

    if (error) throw error;

    return {
      success: true,
      dispute: data,
    };
  } catch (error) {
    console.error('Get dispute error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get user's disputes
 */
export const getUserDisputes = async (userId, filters = {}) => {
  try {
    let query = supabase
      .from('disputes')
      .select(`
        *,
        booking:bookings(id, equipment_id),
        raised_by_user:profiles!disputes_raised_by_fkey(full_name),
        against_user_profile:profiles!disputes_against_user_fkey(full_name, business_name)
      `)
      .or(`raised_by.eq.${userId},against_user.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.category) {
      query = query.eq('category', filters.category);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      disputes: data,
    };
  } catch (error) {
    console.error('Get user disputes error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get all disputes (Admin only)
 */
export const getAllDisputes = async (filters = {}) => {
  try {
    let query = supabase
      .from('disputes')
      .select(`
        *,
        booking:bookings(id, equipment_id),
        raised_by_user:profiles!disputes_raised_by_fkey(full_name, phone),
        against_user_profile:profiles!disputes_against_user_fkey(full_name, business_name, phone)
      `)
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.category) {
      query = query.eq('category', filters.category);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      disputes: data,
    };
  } catch (error) {
    console.error('Get all disputes error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// DISPUTE STATUS MANAGEMENT
// ============================================

/**
 * Update dispute status
 */
export const updateDisputeStatus = async (disputeId, status) => {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .update({ status })
      .eq('id', disputeId)
      .select(`
        *,
        raised_by_user:profiles!disputes_raised_by_fkey(id),
        against_user_profile:profiles!disputes_against_user_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Notify both parties
    const statusMessage = getStatusMessage(status);
    
    await createNotification({
      userId: data.raised_by_user.id,
      title: 'Dispute Status Updated',
      message: statusMessage,
      type: 'dispute',
      relatedDisputeId: disputeId,
    });

    await createNotification({
      userId: data.against_user_profile.id,
      title: 'Dispute Status Updated',
      message: statusMessage,
      type: 'dispute',
      relatedDisputeId: disputeId,
    });

    return {
      success: true,
      dispute: data,
      message: 'Dispute status updated',
    };
  } catch (error) {
    console.error('Update dispute status error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Resolve dispute (Admin)
 */
export const resolveDispute = async (disputeId, resolvedBy, resolutionNotes) => {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .update({
        status: 'resolved',
        resolution_notes: resolutionNotes,
        resolved_by: resolvedBy,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', disputeId)
      .select(`
        *,
        raised_by_user:profiles!disputes_raised_by_fkey(id),
        against_user_profile:profiles!disputes_against_user_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Notify both parties
    await createNotification({
      userId: data.raised_by_user.id,
      title: 'Dispute Resolved',
      message: 'Your dispute has been resolved by an admin',
      type: 'dispute',
      relatedDisputeId: disputeId,
    });

    await createNotification({
      userId: data.against_user_profile.id,
      title: 'Dispute Resolved',
      message: 'The dispute against you has been resolved',
      type: 'dispute',
      relatedDisputeId: disputeId,
    });

    return {
      success: true,
      dispute: data,
      message: 'Dispute resolved successfully',
    };
  } catch (error) {
    console.error('Resolve dispute error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Close dispute
 */
export const closeDispute = async (disputeId) => {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .update({ status: 'closed' })
      .eq('id', disputeId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      dispute: data,
      message: 'Dispute closed',
    };
  } catch (error) {
    console.error('Close dispute error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// EVIDENCE MANAGEMENT
// ============================================

/**
 * Upload dispute evidence
 */
export const uploadDisputeEvidence = async (disputeId, userId, fileUri, fileName) => {
  try {
    // Convert file URI to blob
    const response = await fetch(fileUri);
    const blob = await response.blob();

    const filePath = `${userId}/${disputeId}/${fileName}`;

    const { data, error } = await supabase.storage
      .from('documents')
      .upload(filePath, blob, {
        contentType: blob.type,
        upsert: true,
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(filePath);

    // Update dispute with new evidence URL
    const { data: dispute } = await supabase
      .from('disputes')
      .select('evidence_urls')
      .eq('id', disputeId)
      .single();

    const updatedUrls = [...(dispute.evidence_urls || []), urlData.publicUrl];

    await supabase
      .from('disputes')
      .update({ evidence_urls: updatedUrls })
      .eq('id', disputeId);

    return {
      success: true,
      url: urlData.publicUrl,
      path: filePath,
    };
  } catch (error) {
    console.error('Upload dispute evidence error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// DISPUTE STATISTICS
// ============================================

/**
 * Get dispute statistics
 */
export const getDisputeStatistics = async (userId = null) => {
  try {
    let query = supabase
      .from('disputes')
      .select('status, category, created_at');

    if (userId) {
      query = query.or(`raised_by.eq.${userId},against_user.eq.${userId}`);
    }

    const { data, error } = await query;

    if (error) throw error;

    const stats = {
      total: data.length,
      open: data.filter(d => d.status === 'open').length,
      inProgress: data.filter(d => d.status === 'in_progress').length,
      resolved: data.filter(d => d.status === 'resolved').length,
      closed: data.filter(d => d.status === 'closed').length,
      byCategory: data.reduce((acc, d) => {
        acc[d.category] = (acc[d.category] || 0) + 1;
        return acc;
      }, {}),
    };

    return {
      success: true,
      statistics: stats,
    };
  } catch (error) {
    console.error('Get dispute statistics error:', error);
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
 * Get status message for notifications
 */
const getStatusMessage = (status) => {
  const messages = {
    open: 'Your dispute is open and awaiting review',
    in_progress: 'Your dispute is being reviewed by an admin',
    resolved: 'Your dispute has been resolved',
    closed: 'Your dispute has been closed',
  };
  return messages[status] || 'Dispute status updated';
};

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

/**
 * Notify all admins
 */
const notifyAdmins = async (notificationData) => {
  try {
    const { data: admins } = await supabase
      .from('profiles')
      .select('id')
      .in('role', ['admin', 'support']);

    if (admins && admins.length > 0) {
      const notifications = admins.map(admin => ({
        user_id: admin.id,
        ...notificationData,
      }));

      await supabase.from('notifications').insert(notifications);
    }
  } catch (error) {
    console.error('Notify admins error:', error);
  }
};

/**
 * Dispute categories
 */
export const DisputeCategories = {
  PAYMENT: 'payment',
  DAMAGE: 'damage',
  SERVICE: 'service',
  CANCELLATION: 'cancellation',
  OTHER: 'other',
};

export default {
  createDispute,
  getDisputeById,
  getUserDisputes,
  getAllDisputes,
  updateDisputeStatus,
  resolveDispute,
  closeDispute,
  uploadDisputeEvidence,
  getDisputeStatistics,
  DisputeCategories,
};
