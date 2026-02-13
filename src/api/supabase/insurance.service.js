import { supabase } from './client';

/**
 * Insurance Management Service
 * Handles insurance policies and claims
 */

// ============================================
// INSURANCE POLICY CRUD
// ============================================

/**
 * Get all insurance policies
 */
export const getInsurancePolicies = async (filters = {}) => {
  try {
    let query = supabase
      .from('insurance_policies')
      .select(`
        *,
        equipment:equipment_id (title, category, plate_number)
      `)
      .order('created_at', { ascending: false });

    if (filters.vendorId) {
      query = query.eq('vendor_id', filters.vendorId);
    }

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.equipmentId) {
      query = query.eq('equipment_id', filters.equipmentId);
    }

    const { data, error } = await query;
    if (error) throw error;

    return {
      success: true,
      policies: data || [],
    };
  } catch (error) {
    console.error('Get insurance policies error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get insurance policy by ID
 */
export const getInsurancePolicyById = async (policyId) => {
  try {
    const { data, error } = await supabase
      .from('insurance_policies')
      .select(`
        *,
        equipment:equipment_id (*),
        claims:insurance_claims(*)
      `)
      .eq('id', policyId)
      .single();

    if (error) throw error;

    return {
      success: true,
      policy: data,
    };
  } catch (error) {
    console.error('Get insurance policy error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Create insurance policy
 */
export const createInsurancePolicy = async (policyData) => {
  try {
    const { data, error } = await supabase
      .from('insurance_policies')
      .insert([policyData])
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      policy: data,
      message: 'Insurance policy created successfully',
    };
  } catch (error) {
    console.error('Create insurance policy error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update insurance policy
 */
export const updateInsurancePolicy = async (policyId, updates) => {
  try {
    const { data, error } = await supabase
      .from('insurance_policies')
      .update(updates)
      .eq('id', policyId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      policy: data,
      message: 'Insurance policy updated successfully',
    };
  } catch (error) {
    console.error('Update insurance policy error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// INSURANCE CLAIMS
// ============================================

/**
 * Get insurance claims
 */
export const getInsuranceClaims = async (filters = {}) => {
  try {
    let query = supabase
      .from('insurance_claims')
      .select(`
        *,
        policy:policy_id (
          policy_number,
          provider,
          equipment:equipment_id (title)
        )
      `)
      .order('created_at', { ascending: false });

    if (filters.policyId) {
      query = query.eq('policy_id', filters.policyId);
    }

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    if (error) throw error;

    return {
      success: true,
      claims: data || [],
    };
  } catch (error) {
    console.error('Get insurance claims error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Create insurance claim
 */
export const createInsuranceClaim = async (claimData) => {
  try {
    const { data, error } = await supabase
      .from('insurance_claims')
      .insert([claimData])
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      claim: data,
      message: 'Insurance claim submitted successfully',
    };
  } catch (error) {
    console.error('Create insurance claim error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update insurance claim status
 */
export const updateClaimStatus = async (claimId, status, notes = '') => {
  try {
    const updates = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === 'approved') {
      updates.approved_at = new Date().toISOString();
    } else if (status === 'rejected') {
      updates.rejected_at = new Date().toISOString();
      updates.rejection_reason = notes;
    } else if (status === 'settled') {
      updates.settled_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('insurance_claims')
      .update(updates)
      .eq('id', claimId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      claim: data,
      message: `Claim status updated to ${status}`,
    };
  } catch (error) {
    console.error('Update claim status error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get insurance statistics
 */
export const getInsuranceStatistics = async (vendorId = null) => {
  try {
    let policyQuery = supabase.from('insurance_policies').select('status, premium_amount');
    let claimQuery = supabase.from('insurance_claims').select('status, claim_amount');

    if (vendorId) {
      policyQuery = policyQuery.eq('vendor_id', vendorId);
      // For claims, we need to join through policies
      const { data: policies } = await policyQuery;
      const policyIds = policies?.map(p => p.id) || [];
      claimQuery = claimQuery.in('policy_id', policyIds);
    }

    const [policiesResult, claimsResult] = await Promise.all([
      policyQuery,
      claimQuery,
    ]);

    if (policiesResult.error) throw policiesResult.error;
    if (claimsResult.error) throw claimsResult.error;

    const policies = policiesResult.data || [];
    const claims = claimsResult.data || [];

    const stats = {
      totalPolicies: policies.length,
      activePolicies: policies.filter(p => p.status === 'active').length,
      expiredPolicies: policies.filter(p => p.status === 'expired').length,
      totalClaims: claims.length,
      pendingClaims: claims.filter(c => c.status === 'pending').length,
      approvedClaims: claims.filter(c => c.status === 'approved').length,
      totalPremiums: policies.reduce((sum, p) => sum + parseFloat(p.premium_amount || 0), 0),
      totalClaimAmount: claims.reduce((sum, c) => sum + parseFloat(c.claim_amount || 0), 0),
    };

    return {
      success: true,
      statistics: stats,
    };
  } catch (error) {
    console.error('Get insurance statistics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

export default {
  getInsurancePolicies,
  getInsurancePolicyById,
  createInsurancePolicy,
  updateInsurancePolicy,
  getInsuranceClaims,
  createInsuranceClaim,
  updateClaimStatus,
  getInsuranceStatistics,
};
