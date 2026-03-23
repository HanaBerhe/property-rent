import { supabase } from './client.js';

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
// CONTRACT MANAGEMENT
// ============================================

/**
 * Get all contracts with filters
 */
export const getAllContracts = async (filters = {}) => {
  try {
    let query = supabase
      .from('contracts')
      .select(`
        *,
        lessee:profiles!contracts_lessee_id_fkey(
          id,
          full_name,
          business_name,
          email,
          phone
        ),
        lessor:profiles!contracts_lessor_id_fkey(
          id,
          full_name,
          business_name,
          email,
          phone
        ),
        equipment(
          id,
          title,
          category,
          model
        )
      `)
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.lesseeId) {
      query = query.eq('lessee_id', filters.lesseeId);
    }

    if (filters.lessorId) {
      query = query.eq('lessor_id', filters.lessorId);
    }

    if (filters.startDate) {
      query = query.gte('start_date', filters.startDate);
    }

    if (filters.endDate) {
      query = query.lte('end_date', filters.endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      contracts: data,
    };
  } catch (error) {
    console.error('Get all contracts error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update contract status
 */
export const updateContractStatus = async (contractId, status, adminId, notes = '') => {
  try {
    const { data, error } = await supabase
      .from('contracts')
      .update({
        status,
        admin_notes: notes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', contractId)
      .select(`
        *,
        lessee:profiles!contracts_lessee_id_fkey(id),
        lessor:profiles!contracts_lessor_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Create audit log
    await createAuditLog({
      userId: adminId,
      action: 'UPDATE',
      tableName: 'contracts',
      recordId: contractId,
      newValues: { status, admin_notes: notes },
    });

    // Notify both parties
    await createNotification({
      userId: data.lessee.id,
      title: 'Contract Status Updated',
      message: `Contract status has been updated to: ${status}`,
      type: 'system',
    });

    await createNotification({
      userId: data.lessor.id,
      title: 'Contract Status Updated',
      message: `Contract status has been updated to: ${status}`,
      type: 'system',
    });

    return {
      success: true,
      contract: data,
      message: 'Contract status updated successfully',
    };
  } catch (error) {
    console.error('Update contract status error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// INSURANCE MANAGEMENT
// ============================================

/**
 * Get all insurance policies with filters
 */
export const getAllInsurancePolicies = async (filters = {}) => {
  try {
    let query = supabase
      .from('insurance_policies')
      .select(`
        *,
        vendor:profiles!insurance_policies_vendor_id_fkey(
          id,
          full_name,
          business_name,
          email,
          phone
        ),
        equipment(
          id,
          title,
          category,
          model
        )
      `)
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.vendorId) {
      query = query.eq('vendor_id', filters.vendorId);
    }

    if (filters.equipmentId) {
      query = query.eq('equipment_id', filters.equipmentId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      policies: data,
    };
  } catch (error) {
    console.error('Get all insurance policies error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get all insurance claims with filters
 */
export const getAllInsuranceClaims = async (filters = {}) => {
  try {
    let query = supabase
      .from('insurance_claims')
      .select(`
        *,
        policy:insurance_policies(
          id,
          policy_number,
          provider,
          equipment(
            id,
            title
          )
        ),
        claimant:profiles!insurance_claims_claimant_id_fkey(
          id,
          full_name,
          business_name,
          email,
          phone
        )
      `)
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.policyId) {
      query = query.eq('policy_id', filters.policyId);
    }

    if (filters.claimantId) {
      query = query.eq('claimant_id', filters.claimantId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      claims: data,
    };
  } catch (error) {
    console.error('Get all insurance claims error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update claim status
 */
export const updateClaimStatus = async (claimId, status, adminId, notes = '') => {
  try {
    const { data, error } = await supabase
      .from('insurance_claims')
      .update({
        status,
        admin_notes: notes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', claimId)
      .select(`
        *,
        claimant:profiles!insurance_claims_claimant_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Create audit log
    await createAuditLog({
      userId: adminId,
      action: 'UPDATE',
      tableName: 'insurance_claims',
      recordId: claimId,
      newValues: { status, admin_notes: notes },
    });

    // Notify claimant
    await createNotification({
      userId: data.claimant.id,
      title: 'Insurance Claim Status Updated',
      message: `Your insurance claim status has been updated to: ${status}`,
      type: 'system',
    });

    return {
      success: true,
      claim: data,
      message: 'Claim status updated successfully',
    };
  } catch (error) {
    console.error('Update claim status error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// MACHINERY TRACKING
// ============================================

/**
 * Get all machinery records (maintenance and performance)
 */
export const getAllMachineryRecords = async (filters = {}) => {
  try {
    // Get maintenance records
    let maintenanceQuery = supabase
      .from('maintenance_records')
      .select(`
        *,
        equipment(
          id,
          title,
          category,
          model,
          vendor:profiles!equipment_vendor_id_fkey(
            id,
            full_name,
            business_name
          )
        )
      `)
      .order('maintenance_date', { ascending: false });

    if (filters.equipmentId) {
      maintenanceQuery = maintenanceQuery.eq('equipment_id', filters.equipmentId);
    }

    // Get performance records
    let performanceQuery = supabase
      .from('performance_records')
      .select(`
        *,
        equipment(
          id,
          title,
          category,
          model,
          vendor:profiles!equipment_vendor_id_fkey(
            id,
            full_name,
            business_name
          )
        )
      `)
      .order('record_date', { ascending: false });

    if (filters.equipmentId) {
      performanceQuery = performanceQuery.eq('equipment_id', filters.equipmentId);
    }

    const [maintenanceResult, performanceResult] = await Promise.all([
      maintenanceQuery,
      performanceQuery,
    ]);

    if (maintenanceResult.error) throw maintenanceResult.error;
    if (performanceResult.error) throw performanceResult.error;

    return {
      success: true,
      records: {
        maintenance: maintenanceResult.data || [],
        performance: performanceResult.data || [],
      },
    };
  } catch (error) {
    console.error('Get all machinery records error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// PAYMENT OVERSIGHT
// ============================================

/**
 * Get all payments with filters
 */
export const getAllPayments = async (filters = {}) => {
  try {
    let query = supabase
      .from('payments')
      .select(`
        *,
        payer:profiles!payments_payer_id_fkey(
          id,
          full_name,
          business_name,
          email,
          phone
        ),
        receiver:profiles!payments_receiver_id_fkey(
          id,
          full_name,
          business_name,
          email,
          phone
        ),
        booking:bookings(
          id,
          start_date,
          end_date,
          equipment(
            id,
            title
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.payerId) {
      query = query.eq('payer_id', filters.payerId);
    }

    if (filters.receiverId) {
      query = query.eq('receiver_id', filters.receiverId);
    }

    if (filters.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      payments: data,
    };
  } catch (error) {
    console.error('Get all payments error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update payment status
 */
export const updatePaymentStatus = async (paymentId, status, adminId, notes = '') => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status,
        admin_notes: notes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', paymentId)
      .select(`
        *,
        payer:profiles!payments_payer_id_fkey(id),
        receiver:profiles!payments_receiver_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Create audit log
    await createAuditLog({
      userId: adminId,
      action: 'UPDATE',
      tableName: 'payments',
      recordId: paymentId,
      newValues: { status, admin_notes: notes },
    });

    // Notify both parties
    await createNotification({
      userId: data.payer.id,
      title: 'Payment Status Updated',
      message: `Payment status has been updated to: ${status}`,
      type: 'system',
    });

    await createNotification({
      userId: data.receiver.id,
      title: 'Payment Status Updated',
      message: `Payment status has been updated to: ${status}`,
      type: 'system',
    });

    return {
      success: true,
      payment: data,
      message: 'Payment status updated successfully',
    };
  } catch (error) {
    console.error('Update payment status error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// DISPUTE RESOLUTION
// ============================================

/**
 * Get all disputes with filters
 */
export const getAllDisputes = async (filters = {}) => {
  try {
    let query = supabase
      .from('disputes')
      .select(`
        *,
        raised_by:profiles!disputes_raised_by_fkey(
          id,
          full_name,
          business_name,
          email,
          phone
        ),
        against_user:profiles!disputes_against_user_id_fkey(
          id,
          full_name,
          business_name,
          email,
          phone
        ),
        booking:bookings(
          id,
          start_date,
          end_date,
          equipment(
            id,
            title
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.raisedBy) {
      query = query.eq('raised_by', filters.raisedBy);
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

/**
 * Update dispute status
 */
export const updateDisputeStatus = async (disputeId, status, adminId, notes = '') => {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .update({
        status,
        resolution_notes: notes,
        resolved_at: status === 'resolved' ? new Date().toISOString() : null,
        resolved_by: status === 'resolved' ? adminId : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', disputeId)
      .select(`
        *,
        raised_by:profiles!disputes_raised_by_fkey(id),
        against_user:profiles!disputes_against_user_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Create audit log
    await createAuditLog({
      userId: adminId,
      action: 'UPDATE',
      tableName: 'disputes',
      recordId: disputeId,
      newValues: { status, resolution_notes: notes },
    });

    // Notify both parties
    await createNotification({
      userId: data.raised_by.id,
      title: 'Dispute Status Updated',
      message: `Your dispute status has been updated to: ${status}`,
      type: 'system',
    });

    if (data.against_user?.id) {
      await createNotification({
        userId: data.against_user.id,
        title: 'Dispute Status Updated',
        message: `Dispute status has been updated to: ${status}`,
        type: 'system',
      });
    }

    return {
      success: true,
      dispute: data,
      message: 'Dispute status updated successfully',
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
 * Assign dispute resolver
 */
export const assignDisputeResolver = async (disputeId, resolverId) => {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .update({
        assigned_to: resolverId,
        status: 'in_progress',
        updated_at: new Date().toISOString(),
      })
      .eq('id', disputeId)
      .select(`
        *,
        raised_by:profiles!disputes_raised_by_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Create audit log
    await createAuditLog({
      userId: resolverId,
      action: 'UPDATE',
      tableName: 'disputes',
      recordId: disputeId,
      newValues: { assigned_to: resolverId, status: 'in_progress' },
    });

    // Notify resolver
    await createNotification({
      userId: resolverId,
      title: 'Dispute Assigned',
      message: 'A dispute has been assigned to you for resolution',
      type: 'system',
    });

    // Notify dispute raiser
    await createNotification({
      userId: data.raised_by.id,
      title: 'Dispute Assigned',
      message: 'Your dispute has been assigned to a resolver',
      type: 'system',
    });

    return {
      success: true,
      dispute: data,
      message: 'Dispute resolver assigned successfully',
    };
  } catch (error) {
    console.error('Assign dispute resolver error:', error);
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
  getAllContracts,
  updateContractStatus,
  getAllInsurancePolicies,
  getAllInsuranceClaims,
  updateClaimStatus,
  getAllMachineryRecords,
  getAllPayments,
  updatePaymentStatus,
  getAllDisputes,
  updateDisputeStatus,
  assignDisputeResolver,
  getDashboardStatistics,
  getRevenueStatistics,
  createAuditLog,
  getAuditLogs,
  sendSystemAnnouncement,
};
